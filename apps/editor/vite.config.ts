import { createReadStream, existsSync, statSync } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const THIS_DIR = dirname(fileURLToPath(import.meta.url));
const CAPTURES_ROOT = resolve(THIS_DIR, '../../captures');

const MIME_TYPES: Record<string, string> = {
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.md': 'text/markdown; charset=utf-8',
};

function serveCapturesPlugin(): Plugin {
  const middleware = (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    if (!req.url || !req.url.startsWith('/captures/')) {
      next();
      return;
    }
    const rel = decodeURIComponent(req.url.slice('/captures/'.length).split('?')[0] ?? '');
    const target = resolve(CAPTURES_ROOT, rel);
    if (!target.startsWith(CAPTURES_ROOT) || !existsSync(target) || !statSync(target).isFile()) {
      res.statusCode = 404;
      res.end('Not found');
      return;
    }
    const mime = MIME_TYPES[extname(target).toLowerCase()] ?? 'application/octet-stream';
    res.setHeader('Content-Type', mime);
    createReadStream(target).pipe(res);
  };

  return {
    name: 'vpva-serve-captures',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}

export default defineConfig({
  plugins: [react(), serveCapturesPlugin()],
  resolve: {
    alias: {
      '@vpva/core': resolve(THIS_DIR, '../../packages/core/src/index.ts'),
      '@vpva/renderer': resolve(THIS_DIR, '../../packages/renderer/src/index.ts'),
    },
  },
  server: {
    port: 4173,
    strictPort: true,
  },
  preview: {
    port: 4173,
    strictPort: true,
  },
});
