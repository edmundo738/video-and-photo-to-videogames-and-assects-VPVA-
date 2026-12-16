# Relatório da Missão M02 — Importação de Média e Metadados

**Estado da Missão:** `PASS`  
**Contrato:** [`pedidos/00-master.md`](../pedidos/00-master.md) · [`pedidos/03-ingestion.md`](../pedidos/03-ingestion.md)

---

## 1. Ficheiros Criados / Alterados
- [`services/reconstruction/ingest_media.py`](../services/reconstruction/ingest_media.py) — pipeline assíncrono/CLI em Python para leitura de EXIF (incluindo SubIFD `0x8769`), cálculo de nitidez Laplaciana (OpenCV), sondagem de streams MP4 (`fps`, resolução, duração e nitidez amostral), extracção opcional de keyframes nítidos e consolidação das medições reais (`measurements.json`).
- [`services/reconstruction/test_ingest_media.py`](../services/reconstruction/test_ingest_media.py) — testes unitários Python para leitura EXIF SubIFD e análise de streams `.mp4`.
- [`captures/casa-01/ingestion-summary.json`](../captures/casa-01/ingestion-summary.json) — índice completo gerado para as 6 zonas (`268` fotos de reconstrução, `26` fotos de referência QA, `10` vídeos MP4, `18` medições pendentes).
- [`packages/core/src/schema.ts`](../packages/core/src/schema.ts) e [`packages/core/test/ingestion.test.ts`](../packages/core/test/ingestion.test.ts) — tipos e teste unitário de integridade de `ingestion-summary.json`.
- [`apps/editor/src/App.tsx`](../apps/editor/src/App.tsx) — inspector M02 no separador `Dataset casa-01` exibindo modelo de câmara (`itel A6611L`), distância focal (`4.222 mm`), mediana Laplaciana, resolução/FPS/duração de vídeos, estado de medições físicas e alternância separada entre amostras `Reconstrução` e `Referência QA`.

## 2. Testes Executados e Resultados Exactos
| Verificação | Comando | Resultado |
| --- | --- | --- |
| Typecheck monorepo | `npm run typecheck` | **PASS** (0 erros) |
| Testes unitários `@vpva/core` | `npm test` | **PASS** (`6 passed / 6`) |
| Testes unitários Python M02 | `npm run test:py` | **PASS** (`2 passed / 2`) |
| Build produção Vite | `npm run build` | **PASS** (`dist/` gerado) |
| Regressão visual Playwright (WebGL 2 & WebGPU) | `npm run test:visual` | **PASS** (`0` console/page/HTTP errors) |

## 3. Evidência Visual M02 (Sem Regressão sobre M01)
- Inspector Dataset M02: [`m01-screenshots/m01-dataset-inspector.png`](m01-screenshots/m01-dataset-inspector.png)

## 4. Limitações Conhecidas & Pré-requisitos para M03
- **Medições físicas reais pendentes:** `0 / 18` medições preenchidas nos `measurements.json` de `casa-01` (necessárias para calibração métrica em M03/M04).
- **COLMAP / Open3D:** `colmap` CLI não está instalado localmente e `C:` tem ~`3.9 GB` livres; para executar M03 (SfM) localmente será necessário instalar COLMAP (ou configurar um worker remoto GPU).
