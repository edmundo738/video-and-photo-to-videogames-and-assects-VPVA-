# VPVA 4-Level Quality Assurance & Evaluation

A mission passes only when **all applicable levels** pass objectively.

## Level 1 — Visual Comparison (Mandatory)
- Capture automated Playwright screenshots from fixed, deterministic camera poses, resolution, and lighting.
- Store for each checkpoint:
  - Original reference photograph (`reference/`)
  - Rendered output from the reconstructed scene
  - Side-by-side / overlay composite
  - Pixel difference map
  - Quantitative similarity metrics (PSNR / SSIM / pixel diff %)

## Level 2 — Geometric Comparison (Mandatory for Reconstruction)
- Compare reconstructed point clouds and surfaces against physical ground-truth measurements (`measurements.json`) and reference geometry.
- Compute point-cloud distances and **Chamfer Distance** using Open3D.
- Verify real-world metric scale (`meters`) across doors, walls, floor plans, and heights.

## Level 3 — Interactive Physics Simulation (Mandatory for Runtime/Physics)
- Fixed timestep: `1/60s`, canonical units in **meters**, Rapier 3D engine.
- Verify that a simulated human capsule:
  - Walks cleanly across floors and doorways,
  - Is reliably blocked by walls and closed doors,
  - Collides accurately with furniture/obstacles without tunneling or floating.

## Level 4 — Independent Blind Audit (Mandatory)
- An independent visual/QA critic evaluates reference evidence against rendered outputs **without access** to the implementation agent's code or reasoning.
- Every defect is logged with concrete location and severity.

## Automatic Correction Policy
- Up to **5 correction cycles** per mission.
- Thresholds and reference images must **never** be relaxed or altered to force a `PASS`.
- If a mission fails after 5 cycles, status becomes **`BLOCKED`** with full diagnostic evidence.
