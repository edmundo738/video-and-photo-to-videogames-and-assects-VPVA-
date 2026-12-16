# Missão M01 — Ambiente 3D e Laboratório de Renderização

**Contrato aplicável:** [`00-master.md`](00-master.md) | **Pré-requisito:** M00 (`PASS`)

## Objectivo
Construir a aplicação web inicial (`apps/editor/`) com viewport 3D funcional baseada em `packages/renderer/` (Three.js `WebGPURenderer` com fallback explícito para WebGL 2 e suporte TSL), escala em metros (`1 unidade = 1 m`) e controlos de inspecção.

## Critérios de Conclusão
1. Aplicação inicia sem erros de consola e apresenta grelha métrica + controlos de câmara.
2. Backends WebGPU e WebGL 2 testados e reportados explicitamente.
3. Capturas Playwright baseline (Nível 1) e relatório de desempenho para hardware leve (Intel UHD 620 / 12 GB RAM).
