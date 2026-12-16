# Relatório Baseline — Missão M00 (Auditoria e Fundação Técnica)

**Estado da Missão:** `PASS`  
**Contrato:** [`pedidos/00-master.md`](../pedidos/00-master.md) · [`pedidos/01-auditoria.md`](../pedidos/01-auditoria.md)

---

## 1. Auditoria de Hardware e Sistema
- **SO:** Windows 11 (`Windows-11-10.0.26300-SP0`)
- **GPU:** `Intel(R) UHD Graphics 620` (1 GB VRAM dedicada)
- **Memória RAM:** `11.89 GB`
- **Espaço livre em disco (`C:`):** `3.90 GB` após `npm install` (alerta operacional: evitar downloads pesados redundantes em `C:`, reutilizar browsers locais e separar workers pesados).
- **Browsers locais disponíveis para Playwright:** Google Chrome e Microsoft Edge instalados localmente.

## 2. Auditoria de Ferramentas e Dependências
- **Node.js / npm:** `v24.21.0` / `11.19.0`
- **TypeScript / Vitest:** `5.8.2` / `3.2.7`
- **Python activo (`3.15.0`):** `numpy 2.5.4`, `opencv-python 5.0.0`, `scipy 1.18.1`, `PIL 13.0.0` disponíveis; `open3d` indisponível em Python 3.15 (Python `3.12` está instalado no sistema para ambiente virtual dedicado em M04, se necessário).
- **Binários externos ausentes neste momento:** `colmap` (`null`) e `ffmpeg` (`null`) — necessários apenas nas missões M02–M04 (OpenCV já permite extracção de fotogramas enquanto `ffmpeg` não for instalado).

## 3. O Que Foi Implementado na M00
- [`tsconfig.base.json`](../tsconfig.base.json) e [`package.json`](../package.json) configurados para monorepo TypeScript estrito (`strict: true`).
- [`packages/core/`](../packages/core/README.md):
  - [`coordinates.ts`](../packages/core/src/coordinates.ts) — convenção canónica (`1 unidade = 1 metro`, right-handed `+Y` up, `+X` right, `-Z` forward) e conversões explícitas `colmapToWorld` / `worldToColmap`.
  - [`schema.ts`](../packages/core/src/schema.ts) — `SceneDocument`, `ReconstructedEntity`, `VisualRepresentation` separada de `CollisionRepresentation`, proveniência (`observed` | `estimated` | `generated`), `CaptureManifest`.
  - [`validation.ts`](../packages/core/src/validation.ts) — validação estrutural e de integridade referencial.
  - [`test/core.test.ts`](../packages/core/test/core.test.ts) — testes unitários incluindo validação do manifesto real `captures/casa-01/manifest.json`.
- [`services/reconstruction/validate_dataset.py`](../services/reconstruction/validate_dataset.py) — auditor de ambiente Python e integridade física dos ficheiros de `captures/casa-01/`.

## 4. Testes Executados e Resultados Exactos
| Verificação | Comando | Resultado |
| --- | --- | --- |
| Typecheck `@vpva/core` | `npm run typecheck` | **PASS** (0 erros) |
| Testes unitários `@vpva/core` | `npm test` | **PASS** (`5 passed / 5`) |
| Auditoria dataset `casa-01` | `npm run validate:dataset` | **PASS** (`268` fotos recon, `26` ref, `10` vídeos, `0` erros) |

## 5. Limitações Conhecidas
- Espaço livre reduzido em `C:` (`3.90 GB`).
- `colmap` e `open3d` ainda não instalados localmente (bloqueio apenas a partir de M03/M04, não bloqueia M00 nem M01).
