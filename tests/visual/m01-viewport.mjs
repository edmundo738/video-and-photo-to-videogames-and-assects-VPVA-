import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';

const ROOT = resolve(import.meta.dirname, '../..');
const OUT_DIR = resolve(ROOT, 'reports/m01-screenshots');
mkdirSync(OUT_DIR, { recursive: true });

function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  return new Promise((resolvePromise, reject) => {
    const attempt = async () => {
      try {
        const res = await fetch(url);
        if (res.ok) {
          resolvePromise();
          return;
        }
      } catch {
        // retry
      }
      if (Date.now() - start > timeoutMs) {
        reject(new Error(`Timed out waiting for ${url}`));
        return;
      }
      setTimeout(attempt, 300);
    };
    attempt();
  });
}

function findBrowserExecutable() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  ];
  return candidates.find((p) => existsSync(p)) ?? null;
}

async function run() {
  const executablePath = findBrowserExecutable();
  if (!executablePath) {
    throw new Error('No local Chrome or Edge executable found for Playwright.');
  }

  const viteBin = resolve(ROOT, 'node_modules/vite/bin/vite.js');
  const editorDir = resolve(ROOT, 'apps/editor');
  const server = spawn(process.execPath, [viteBin, 'preview', '--port', '4173', '--strictPort'], {
    cwd: editorDir,
    stdio: 'pipe',
  });

  let browser;
  try {
    await waitForServer('http://localhost:4173/');

    browser = await chromium.launch({
      executablePath,
      headless: true,
      args: ['--enable-unsafe-webgpu', '--ignore-gpu-blocklist'],
    });

    const results = {
      timestamp: new Date().toISOString(),
      executablePath,
      runs: {},
      checks: {},
    };

    for (const mode of ['webgl2', 'auto']) {
      const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
      const page = await context.newPage();
      const consoleErrors = [];
      const pageErrors = [];
      const failedUrls = [];

      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          consoleErrors.push(msg.text());
        }
      });
      page.on('pageerror', (err) => {
        pageErrors.push(err.message);
      });
      page.on('response', (res) => {
        if (res.status() >= 400) {
          failedUrls.push(`${res.status()} ${res.url()}`);
        }
      });

      await page.goto(`http://localhost:4173/?backend=${mode}`, { waitUntil: 'networkidle' });
      await page.waitForSelector('[data-testid="vpva-viewport-canvas"]', { timeout: 15000 });
      await page.waitForTimeout(1400);

      const backendPill = await page.locator('[data-testid="vpva-backend-pill"]').textContent();
      const fpsReadout = await page.locator('[data-testid="vpva-fps-readout"]').textContent();
      const debugState = await page.evaluate(() => window.__VPVA_VIEWPORT__?.getDebugState() ?? null);

      const shotPath = resolve(OUT_DIR, `m01-${mode}-perspective.png`);
      await page.screenshot({ path: shotPath });

      const canvasStats = await page.evaluate(() => {
        const canvas = document.querySelector('[data-testid="vpva-viewport-canvas"]');
        if (!(canvas instanceof HTMLCanvasElement)) return null;
        const rect = canvas.getBoundingClientRect();
        return { width: rect.width, height: rect.height, attrWidth: canvas.width, attrHeight: canvas.height };
      });

      results.runs[mode] = {
        backendPill: backendPill?.trim(),
        fpsReadout: fpsReadout?.trim(),
        debugState,
        canvasStats,
        consoleErrors,
        pageErrors,
        failedUrls,
        screenshot: `reports/m01-screenshots/m01-${mode}-perspective.png`,
      };

      if (mode === 'webgl2') {
        await page.click('[data-testid="preset-top-plan"]');
        await page.waitForTimeout(450);
        const topState = await page.evaluate(() => window.__VPVA_VIEWPORT__?.getDebugState() ?? null);
        await page.screenshot({ path: resolve(OUT_DIR, 'm01-top-plan.png') });

        await page.click('[data-testid="preset-calibration-focus"]');
        await page.waitForTimeout(450);
        await page.screenshot({ path: resolve(OUT_DIR, 'm01-calibration-focus.png') });

        await page.click('[data-testid="layer-collision"]');
        await page.waitForTimeout(300);
        const layerState = await page.evaluate(() => window.__VPVA_VIEWPORT__?.getDebugState() ?? null);

        await page.getByRole('button', { name: /Dataset casa-01/i }).click();
        await page.waitForTimeout(600);
        await page.screenshot({ path: resolve(OUT_DIR, 'm01-dataset-inspector.png') });
        const statusText = await page.locator('.vpva-statusbar').textContent();

        results.checks = {
          topPlanCameraY: topState?.cameraPosition?.[1],
          collisionToggledOff: layerState?.layers?.collision === false,
          datasetLoadedInStatusbar: statusText?.includes('casa-01 (294 fotos, 10 vídeos)') ?? false,
        };
      }

      await context.close();
    }

    const reportJsonPath = resolve(ROOT, 'reports/m01-viewport-report.json');
    writeFileSync(reportJsonPath, JSON.stringify(results, null, 2));
    console.log(JSON.stringify(results, null, 2));

    for (const [mode, runInfo] of Object.entries(results.runs)) {
      if (runInfo.consoleErrors.length > 0 || runInfo.pageErrors.length > 0 || runInfo.failedUrls.length > 0) {
        throw new Error(`Errors detected in ${mode}: ${JSON.stringify(runInfo)}`);
      }
      if (!runInfo.canvasStats || runInfo.canvasStats.width < 300 || runInfo.canvasStats.height < 200) {
        throw new Error(`Invalid canvas dimensions in ${mode}: ${JSON.stringify(runInfo.canvasStats)}`);
      }
    }
    if (!results.checks.collisionToggledOff || !results.checks.datasetLoadedInStatusbar) {
      throw new Error(`Interactive UI checks failed: ${JSON.stringify(results.checks)}`);
    }
  } finally {
    if (browser) await browser.close();
    server.kill('SIGKILL');
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
