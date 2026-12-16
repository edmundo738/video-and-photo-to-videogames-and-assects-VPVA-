# VPVA System Architecture

## 1. Architectural Philosophy
VPVA decouples **real-time interactive inspection** (TypeScript / WebGPU / Rapier 3D) from **heavy asynchronous spatial reconstruction** (Python / COLMAP / Open3D / Nerfstudio).

### Key Architectural Invariants
1. **Dual Scene Representation:** Every reconstructed space maintains:
   - **Visual Representation** (Gaussian splats, NeRF renders, or high-detail textured meshes) for photorealistic inspection.
   - **Geometric / Collision Representation** (metric watertight meshes, simplified convex hulls, planar wall/floor primitives) for measurements, Rapier 3D physics, and CAD/GLB export.
2. **Canonical Units & Coordinates:**
   - **Unit:** `1.0` unit = `1.0 meter` (`m`).
   - **Coordinate System:** Right-handed, `+Y` Up, `+X` Right, `-Z` Forward (matching Three.js and glTF 2.0). All COLMAP / Open3D transformations into canonical world space must be explicitly logged with transformation matrices.
3. **Evidence Provenance:** Every entity tracks `source_refs`, `reconstruction_method`, `confidence` (`0..1`), and `evidence_type` (`observed` | `estimated` | `generated`).
4. **Provider-Agnostic AI Adapters:** All vision/segmentation/audio ML inference runs behind replaceable adapter interfaces.

## 2. Layered Module Map

| Layer | Directory | Technology | Responsibility |
| --- | --- | --- | --- |
| Editor UI | `apps/editor/` | Vite + React + TypeScript | Project library, zone inspector, measurement overlays, toolbars |
| World Core | `packages/core/` | TypeScript | Scene graph schema, meter transforms, provenance metadata, validation |
| 3D Renderer | `packages/renderer/` | Three.js `WebGPURenderer` + TSL (WebGL2 fallback) | Viewport rendering, camera matching, split/diff overlays |
| Physics | `packages/physics/` | Rapier 3D | Fixed `1/60s` simulation, collision hulls, first-person walkthrough tester |
| Reconstruction | `services/reconstruction/` | Python, COLMAP, Open3D, Nerfstudio | Frame extraction, SfM, MVS, meshing, splat training, Chamfer metrics |
| Spatial Audio | `services/audio/` | Python + Web Audio API | Acoustic event detection (with confidence), spatialized emitters |
| QA & Visual Tests | `tests/visual/`, `tests/fixtures/` | Playwright, Open3D | Visual diff screenshots, geometric accuracy tests, regression suite |

## 3. Hardware Profiles

| Profile | Target Hardware | Permitted Workload |
| --- | --- | --- |
| **Viewer / Editor Profile** | Intel UHD 620, 12 GB RAM, WebGL2/WebGPU browser | Viewport rendering, decimated collision & preview meshes, Rapier physics, GLB export, reference screenshot comparison |
| **Heavy Worker Profile** | Dedicated CUDA GPU / Workstation / Remote Runner | COLMAP exhaustive/sequential matching, dense MVS depth fusion, Nerfstudio Gaussian Splatting training |
