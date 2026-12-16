# Relatório da Missão M01 — Ambiente 3D e Laboratório de Renderização

**Estado da Missão:** `PASS`  
**Contrato:** [`pedidos/00-master.md`](../pedidos/00-master.md) · [`pedidos/02-viewport.md`](../pedidos/02-viewport.md)

---

## 1. Ficheiros Criados / Alterados
- [`packages/renderer/`](../packages/renderer/README.md): `VpvaViewport.ts`, `sceneBuilder.ts`, `types.ts`, `index.ts`, `package.json`, `tsconfig.json`.
- [`apps/editor/`](../apps/editor/README.md): `App.tsx`, `main.tsx`, `styles.css`, `data/defaultScene.ts`, `vite.config.ts`, `index.html`, `package.json`, `tsconfig.json`.
- [`tests/visual/m01-viewport.mjs`](../tests/visual/m01-viewport.mjs): suite Playwright automatizada para WebGPU e WebGL 2.

## 2. Decisões Arquitecturais
1. **`WebGPURenderer` com Fallback Explícito para WebGL 2:** `VpvaViewport` tenta inicializar `three/webgpu` (`WebGPURenderer`) em modo `auto` quando `navigator.gpu` existe e alterna automaticamente para `forceWebGL: true` (WebGL 2) caso WebGPU falhe ou seja explicitamente forçado.
2. **Shader TSL Portável:** O pavimento métrico `1m x 1m` usa `MeshStandardNodeMaterial` e nós TSL (`positionWorld`, `floor`, `mod`, `mix`) que compilam tanto para WGSL (WebGPU) como para GLSL (WebGL 2).
3. **Separação Visual vs Colisão no Scene Graph:** `VPVA_VisualGroup` e `VPVA_CollisionGroup` são construídos e alternáveis de forma independente a partir do mesmo `SceneDocument` validado pelo `@vpva/core`.
4. **Leitura Local do Dataset `casa-01`:** O servidor Vite serve `/captures/*` directamente da raiz local do repositório para inspecção sem duplicar 1.1 GB de ficheiros para `public/`.

## 3. Testes Executados e Resultados Exactos
| Verificação | Comando | Resultado |
| --- | --- | --- |
| Typecheck monorepo | `npm run typecheck` | **PASS** (0 erros) |
| Testes unitários `@vpva/core` | `npm test` | **PASS** (`5 passed / 5`) |
| Build produção Vite | `npm run build` | **PASS** (`dist/` gerado) |
| Playwright WebGL 2 (`?backend=webgl2`) | `npm run test:visual` | **PASS** (`60 FPS`, `16.7 ms`, `0` console/page/HTTP errors) |
| Playwright WebGPU (`?backend=auto`) | `npm run test:visual` | **PASS** (`60 FPS`, `16.7 ms`, `0` console/page/HTTP errors) |
| Comparação quantitativa WebGL 2 vs WebGPU | Python/PIL diff | `mean_abs_diff = 0.531 / 255`, `pct_pixels_diff > 5 = 4.975%` |

## 4. Evidências Visuais (Nível 1)
- WebGL 2 Perspectiva: [`m01-screenshots/m01-webgl2-perspective.png`](m01-screenshots/m01-webgl2-perspective.png)
- WebGPU Perspectiva: [`m01-screenshots/m01-auto-perspective.png`](m01-screenshots/m01-auto-perspective.png)
- Mapa de Diferenças WebGL 2 vs WebGPU (×8): [`m01-screenshots/m01-webgl2-vs-webgpu-diff.png`](m01-screenshots/m01-webgl2-vs-webgpu-diff.png)
- Planta / Cubo 1m / Dataset Inspector: `m01-top-plan.png`, `m01-calibration-focus.png`, `m01-dataset-inspector.png`

## 5. Relatório de Desempenho (Intel UHD 620 / 12 GB RAM, Chrome Headless 1280×720)
- **WebGL 2:** `60 FPS`, `16.7 ms/frame`, `188` draw calls, `75` triângulos.
- **WebGPU:** `60 FPS`, `16.7 ms/frame`, `154` draw calls, `75` triângulos.

## 6. Limitações Conhecidas e Regressão
- A cena inicial contém apenas os objectos sintéticos de calibração (`generated`) e âncoras provisórias de zona (`estimated`, confiança `25%`), até à ingestão de poses e geometria real nas missões M02–M04.
- Sem regressões em `@vpva/core` ou `validate_dataset.py`.
