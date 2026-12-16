# VPVA — Video, Photo & Audio to Virtual Assets

> **Real-world capture → Digital reconstruction → Interactive environment**

VPVA is a digital reconstruction laboratory and interactive 3D simulation platform built to transform real-world visual, acoustic, and spatial evidence (photos, videos, audio, and physical measurements) into structured, geometrically verified, interactive 3D environments and exportable assets (`.glb`).

**VPVA is not a videogame project.** Its interactive 3D runtime (Three.js WebGPU/TSL + Rapier 3D) serves as a technical validation environment to verify spatial accuracy, scale, collisions, structural integrity, and usability of reconstructed spaces.

---

## Core Distinction: Three Levels of Reconstruction

VPVA strictly separates three outcomes that can look identical in a single screenshot:

1. **Visual Reconstruction** — The rendered scene matches the source photographs in appearance (Gaussian Splatting / NeRF / textured meshes).
2. **Geometric Reconstruction** — Walls, doors, windows, distances, and depths are actually in their true real-world metric positions (`meters`).
3. **Interactive Reconstruction** — Objects carry semantic structure, materials, collision hulls, and physical properties that support real interaction and navigation.

Visual similarity alone is never accepted as proof of geometric correctness.

---

## System Architecture

```
VPVA EDITOR (React + TypeScript)
 ├── Media Pipeline        (Video, Photo, Audio & Metadata ingestion)
 ├── AI Pipeline           (Provider-agnostic inference, segmentation & recognition)
 ├── 3D Reconstruction     (Python workers: COLMAP SfM/MVS, Open3D, Nerfstudio)
 ├── Spatial Audio         (Web Audio API, confidence-scored acoustic analysis)
 └── WORLD / SCENE CORE    (Canonical meter coordinates, dual visual/collision model)
       ├── Three.js + WebGPU / TSL  (WebGL2 fallback)
       ├── Rapier 3D                (Fixed 1/60s physics & collision testing)
       └── Validation & Export      (Playwright visual diff, Open3D metrics, GLB)
```

### Hardware Profiles
- **Profile A — Viewer & Editor (Local / Lightweight):** Designed to run smoothly on integrated GPUs (e.g., Intel UHD 620 / 12 GB RAM) for inspecting reconstructed scenes, running physics walkthroughs, and exporting GLB packages.
- **Profile B — Heavy Reconstruction Worker:** Runs Python photogrammetry (`COLMAP`), point-cloud processing (`Open3D`), and neural reconstruction (`Nerfstudio`) asynchronously—locally on dedicated GPUs or on remote workers—without blocking the editor or rendering loop.

---

## Repository Structure

```
VPVA/
├── pedidos/                    # Master contract & sequential mission prompts (M00–M10)
├── docs/                       # Architecture, capture protocol, and 4-level QA specification
├── captures/
│   └── casa-01/                # First real-world capture dataset (294 curated photos, 10 MP4s)
├── apps/
│   └── editor/                 # VPVA Editor web application (Vite + React + TypeScript)
├── packages/
│   ├── core/                   # World / Scene Core, coordinate conventions, schemas
│   ├── renderer/               # Three.js WebGPURenderer + TSL + WebGL2 fallback
│   └── physics/                # Rapier 3D simulation & collision validation (1/60s)
├── services/
│   ├── reconstruction/         # Python workers (COLMAP, Open3D, Nerfstudio)
│   └── audio/                  # Acoustic event classification & spatial audio emitters
├── tests/
│   ├── fixtures/               # Synthetic & real-world test fixtures
│   └── visual/                 # Playwright visual regression & reference comparison
└── reports/                    # Curation logs, QA measurements, and audit reports
```

---

## First Real-World Dataset: `captures/casa-01`

Captured on **2026-12-16** across 6 connected indoor and outdoor residential zones (`1080x1920` portrait photos + walkthrough MP4 videos tracked via Git LFS):

| Zone | Environment | Recon Photos | Reference Photos | Videos | Video Duration |
| --- | --- | ---: | ---: | ---: | ---: |
| [`01-quintal-jardim-e-laje`](captures/casa-01/01-quintal-jardim-e-laje/README.md) | outdoor | 10 | 2 | 1 | 42.2s |
| [`02-entrada-e-sala-estar-piso-branco`](captures/casa-01/02-entrada-e-sala-estar-piso-branco/README.md) | indoor | 29 | 3 | 1 | 52.9s |
| [`03-quarto-e-wc-azulejos-geometricos`](captures/casa-01/03-quarto-e-wc-azulejos-geometricos/README.md) | indoor | 73 | 6 | 1 | 88.7s |
| [`04-quintal-portao-e-area-obras`](captures/casa-01/04-quintal-portao-e-area-obras/README.md) | outdoor | 66 | 6 | 3 | 157.8s |
| [`05-salao-principal-e-escada`](captures/casa-01/05-salao-principal-e-escada/README.md) | indoor | 62 | 6 | 3 | 155.1s |
| [`06-quintal-fachada-grades-e-bananeira`](captures/casa-01/06-quintal-fachada-grades-e-bananeira/README.md) | outdoor | 28 | 3 | 1 | 52.3s |

- **Curated:** 294 sharp, intelligible photos kept out of 373 raw captures (79 motion-blurred, dark, or featureless shots discarded and documented in [reports/capture-curation-report.md](reports/capture-curation-report.md)).
- **Independent Reference Set:** 26 crisp photos held out in `reference/` folders strictly for Nível 1 visual comparison and Nível 4 blind quality audits.
- **Videos:** 10 walkthrough `.mp4` clips (942.67 MiB total) managed with **Git LFS** (`.gitattributes`).

---

## Mission Roadmap (M00 – M10)

| Mission | Prompt | Primary Deliverable |
| --- | --- | --- |
| **M00** | [`pedidos/01-auditoria.md`](pedidos/01-auditoria.md) | Audit, architecture, workspace foundation & QA baseline |
| **M01** | [`pedidos/02-viewport.md`](pedidos/02-viewport.md) | Working 3D laboratory & WebGPU/WebGL2 viewport |
| **M02** | [`pedidos/03-ingestion.md`](pedidos/03-ingestion.md) | Video, photo, audio & metadata ingestion pipeline |
| **M03** | [`pedidos/04-photogrammetry.md`](pedidos/04-photogrammetry.md) | SfM reconstruction & camera pose estimation (COLMAP) |
| **M04** | [`pedidos/05-reconstruction.md`](pedidos/05-reconstruction.md) | Depth maps, point clouds & meshes (MVS + Open3D) |
| **M05** | [`pedidos/05-reconstruction.md`](pedidos/05-reconstruction.md) | Neural representations (NeRF / Gaussian Splatting) & materials |
| **M06** | [`pedidos/06-scene-core.md`](pedidos/06-scene-core.md) | Scene Core, semantic entities & spatial hierarchy |
| **M07** | [`pedidos/07-physics.md`](pedidos/07-physics.md) | Rapier 3D physics, collisions & first-person walkthrough |
| **M08** | [`pedidos/08-audio.md`](pedidos/08-audio.md) | Spatial audio analysis & emitter placement |
| **M09** | [`pedidos/09-export.md`](pedidos/09-export.md) | GLB asset & scene package export |
| **M10** | [`pedidos/10-regression.md`](pedidos/10-regression.md) | Full regression suite & independent final audit |

---

## Cloning with Media (Git LFS)

Because `.mp4` capture videos exceed GitHub's 100 MiB standard file limit, install [Git LFS](https://git-lfs.com/) before cloning or pulling video assets:

```bash
git lfs install
git clone https://github.com/edmundo738/video-and-photo-to-videogames-and-assects-VPVA-.git
```

All engineering work must comply with [`pedidos/00-master.md`](pedidos/00-master.md).
