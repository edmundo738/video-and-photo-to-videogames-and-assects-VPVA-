# Real-World Capture Protocol

Based on COLMAP SfM/MVS best practices and VPVA quality assurance requirements.

## 1. Acquisition Rules
1. **Walk slowly** during video recording to minimize motion blur and rolling-shutter distortion.
2. **Capture walls at multiple heights** (eye level, waist level, upward/downward angles) with **60–80% overlap** between consecutive photos.
3. **Ensure at least 3 distinct viewpoints** for every key structural feature or object.
4. **Cover transitions thoroughly** (doorways, thresholds, corridors) so indoor rooms and outdoor yards can be aligned into one connected coordinate frame.
5. **Measure physical ground-truth distances** in meters (`door width`, `wall length`, `tile dimension`, `ceiling height`) and store them in each zone's `measurements.json`.
6. **Hold out independent validation photos (`reference/`)** that are never supplied to reconstruction workers.

## 2. Automated Quality Curation
Before feeding frames into SfM:
- Reject motion-blurred frames (low spatial gradient energy).
- Reject underexposed / noise-only frames (`mean luminance < 40`).
- Reject featureless close-up frames (`luminance std < 18`).
- Log every discarded frame in `reports/capture-curation-report.md`.

## 3. Licensing & Aerial Data Policy
- Do **not** build pipelines that scrape or reconstruct 3D geometry from Google Maps satellite/Street View imagery (prohibited by Google Maps Terms of Service).
- Aerial context must use only user-captured imagery, openly licensed geospatial datasets (e.g., OpenStreetMap / permitted LiDAR), or explicitly licensed aerial orthophotos.
