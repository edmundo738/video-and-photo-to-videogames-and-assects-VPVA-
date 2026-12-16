# VPVA — MASTER PROJECT CONTRACT
**Version 0.1 — Engineering, Reconstruction & Quality Assurance**

---

## 1. PROJECT IDENTITY

**VPVA (Video, Photo & Audio to Virtual Assets)** is a real-world digital reconstruction and interactive 3D production platform.

- **This is NOT a videogame project.**
- Its interactive 3D runtime is a technical testing environment used to validate the accuracy, usability, physics, and structural integrity of reconstructed environments.
- The platform must transform visual, acoustic, and spatial evidence into structured, editable, and interactive digital environments and assets.

---

## 2. PRIMARY OBJECTIVES

The platform must progressively support:

1. Multi-view photograph reconstruction.
2. Video frame extraction and reconstruction.
3. Camera pose estimation and spatial alignment.
4. Depth estimation and point-cloud generation.
5. Mesh reconstruction and texture generation.
6. Neural scene representations, including NeRF and Gaussian Splatting.
7. Semantic identification and organization of objects.
8. Real-world scale and spatial measurements.
9. Spatial audio analysis and source positioning when supported by sufficient evidence.
10. Interactive 3D environments.
11. Physics, collision, and object interaction.
12. Exportable assets and scene packages.

> **Never claim that a feature works merely because its visual representation looks convincing.**

---

## 3. ENGINEERING PRINCIPLES

Use a modular TypeScript architecture paired with asynchronous Python reconstruction workers.

### Proposed Stack
| Component | Proposed Technology | Responsibility |
| --- | --- | --- |
| Language | TypeScript | Core application & schemas |
| Interface | React + Vite | Editor panels & inspection tools |
| 3D Rendering | Three.js `WebGPURenderer` (with WebGL 2 fallback) | 3D world & camera rendering |
| Shaders | Three.js TSL | Cross-backend materials & effects |
| Physics | Rapier 3D | Collisions & fixed-step simulation |
| Photogrammetry | COLMAP | SfM camera poses & MVS dense clouds |
| Geometry | Open3D | Point-cloud processing & geometric metrics |
| Neural Reconstruction | Nerfstudio | NeRF & Gaussian Splatting experiments |
| Spatial Audio | Web Audio API | Spatialized audio & acoustic playback |
| Automated Testing | Playwright | Functional & visual regression screenshots |
| Desktop Packaging (later) | Tauri 2 | Desktop wrapper after solid web app |

### Architectural Rules
- Heavy reconstruction processes must **never** block the rendering loop or the application interface.
- Keep the application architecture independent of individual AI model providers.
- All external AI providers must be replaceable through clearly defined adapters.
- Support two hardware profiles from the start: lightweight local viewer/editor (e.g., Intel UHD 620 / 12 GB RAM) and heavy reconstruction worker (local GPU or remote).

---

## 4. SPATIAL DATA INTEGRITY

- Use **meters (`m`)** as the canonical world measurement unit.
- Define one coordinate convention and document all transformations.
- Every reconstructed object must preserve:
  - Position
  - Rotation
  - Scale
  - Geometry
  - Material information
  - Source references
  - Reconstruction method
  - Confidence and validation status
- Keep **visual representations** separate from **geometric collision representations**.
- Distinguish clearly between **directly observed** information, **estimated** information, and **generated** information.
- **Never present invented geometry as verified real-world geometry.**

---

## 5. DEVELOPMENT DISCIPLINE

Before modifying anything:
1. Inspect the complete repository.
2. Identify the existing architecture and dependencies.
3. Read documentation and relevant source files.
4. Run existing tests and record the baseline.
5. Identify existing defects and regressions.
6. Define the scope of the current mission.

Additional rules:
- Do not rewrite working systems unnecessarily.
- Do not replace an existing implementation with a simplified demonstration unless explicitly authorized.
- Work on **one mission and one well-defined system at a time**.

---

## 6. MANDATORY QUALITY ASSURANCE

Every mission must have:
- **A. Functional tests**
- **B. Geometric and numerical tests** where applicable
- **C. Visual regression tests**
- **D. Performance measurements**
- **E. Interaction and physics tests** where applicable
- **F. Independent quality review**

Rules for QA:
- Every visual test must preserve the reference image, rendering configuration, camera position, resolution, and comparison environment.
- For reconstruction tasks, compare the generated scene against the original photographic evidence using the estimated source camera poses whenever possible.
- Use independent reference images (`reference/`) that were **not** used in reconstruction.
- Visual similarity alone is **never** sufficient proof of geometric correctness.
- The quality reviewer must **not** have access to the implementation agent's reasoning or code when evaluating visual results.

---

## 7. AUTOMATIC CORRECTION POLICY

Every failed test is a **blocking defect**. When any mandatory criterion fails:
1. Identify the exact discrepancy.
2. Identify its source.
3. Correct the implementation.
4. Rebuild the affected system.
5. Rerun all relevant tests.
6. Repeat visual and geometric comparisons.
7. Verify that previously passing systems remain correct.

Strict prohibitions:
- Never reduce acceptance thresholds to accommodate a failed implementation.
- Never modify reference evidence to hide discrepancies.
- Never silently accept visual approximations.
- Use a maximum of **five automatic correction rounds** per mission. If the mission remains unsuccessful, mark it **`BLOCKED`** and provide evidence. Never report it as completed.

---

## 8. MISSION STATUS

Every mission must finish with one of these statuses:
- **`PASS`** — All mandatory criteria have passed.
- **`FAIL`** — One or more mandatory tests failed.
- **`REGRESSION`** — Previously working functionality was damaged.
- **`BLOCKED`** — A necessary input, dependency, or technical condition is unavailable.

**Only `PASS` allows progression to the next mission.**

---

## 9. REQUIRED DELIVERABLES

For every completed mission, provide:
1. Files changed.
2. Architectural decisions.
3. Implemented functionality.
4. Tests executed and exact test results.
5. Before-and-after screenshots.
6. Reference comparison and difference images.
7. Geometric measurements where applicable.
8. Performance report.
9. Known limitations.
10. Regression report.
11. Git commit reference.

> Never claim to have executed a test that was not actually executed.
> Never claim that an image, model, or environment is accurate without supporting measurements.

---

## 10. FINAL ACCEPTANCE

The project is not complete when the application merely opens. It is complete only when:
- The reconstruction pipeline produces verifiable spatial results,
- The generated environment can be inspected and interacted with,
- Its geometry and collision systems behave correctly, and
- The deliverables pass their independent verification criteria.
