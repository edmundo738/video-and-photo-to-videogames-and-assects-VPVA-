"""VPVA Mission M02 — Non-blocking media ingestion, EXIF extraction, blur scoring, and video metadata indexer."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

import cv2
import numpy as np
from PIL import ExifTags, Image

EXIF_TAG_NAMES = {v: k for k, v in ExifTags.TAGS.items()}


def _to_float(val: Any) -> float | None:
    try:
        return round(float(val), 4)
    except Exception:
        return None


def extract_photo_metadata(photo_path: Path) -> dict[str, Any]:
    """Extracts resolution, EXIF camera/focal metadata, and OpenCV Laplacian sharpness."""
    with Image.open(photo_path) as img:
        width, height = img.size
        exif_raw = img.getexif()
        exif_sub = exif_raw.get_ifd(0x8769)
        make = exif_raw.get(EXIF_TAG_NAMES.get("Make", 271))
        model = exif_raw.get(EXIF_TAG_NAMES.get("Model", 272))
        focal = _to_float(exif_sub.get(EXIF_TAG_NAMES.get("FocalLength", 37386)) or exif_raw.get(EXIF_TAG_NAMES.get("FocalLength", 37386)))
        focal_35mm = exif_sub.get(EXIF_TAG_NAMES.get("FocalLengthIn35mmFilm", 41989)) or exif_raw.get(EXIF_TAG_NAMES.get("FocalLengthIn35mmFilm", 41989))
        iso = exif_sub.get(EXIF_TAG_NAMES.get("ISOSpeedRatings", 34855)) or exif_raw.get(EXIF_TAG_NAMES.get("ISOSpeedRatings", 34855))
        f_number = _to_float(exif_sub.get(EXIF_TAG_NAMES.get("FNumber", 33437)))
        exposure = _to_float(exif_sub.get(EXIF_TAG_NAMES.get("ExposureTime", 33434)))
        orientation = exif_raw.get(EXIF_TAG_NAMES.get("Orientation", 274))
        dt_orig = exif_sub.get(EXIF_TAG_NAMES.get("DateTimeOriginal", 36867)) or exif_raw.get(EXIF_TAG_NAMES.get("DateTime", 306))

    gray = cv2.imread(str(photo_path), cv2.IMREAD_GRAYSCALE)
    if gray is None:
        raise ValueError(f"Failed to decode image via OpenCV: {photo_path}")

    small = cv2.resize(gray, (270, 480), interpolation=cv2.INTER_AREA)
    lap_var = float(cv2.Laplacian(small, cv2.CV_64F).var())
    mean_luma = float(small.mean())
    std_luma = float(small.std())

    return {
        "width": int(width),
        "height": int(height),
        "laplacian_var": round(lap_var, 2),
        "mean_luma": round(mean_luma, 1),
        "std_luma": round(std_luma, 2),
        "exif": {
            "make": str(make).strip() if make else None,
            "model": str(model).strip() if model else None,
            "focal_length_mm": focal,
            "focal_length_35mm": int(focal_35mm) if focal_35mm else None,
            "f_number": f_number,
            "exposure_time_s": exposure,
            "iso": int(iso) if isinstance(iso, int) else None,
            "orientation": int(orientation) if orientation else None,
            "datetime_original": str(dt_orig) if dt_orig else None,
        },
    }


def probe_video_metadata(video_path: Path, sample_frames: int = 8) -> dict[str, Any]:
    """Reads video dimensions, FPS, frame count, and samples sharpness across evenly spaced frames."""
    cap = cv2.VideoCapture(str(video_path))
    if not cap.isOpened():
        raise ValueError(f"Failed to open video: {video_path}")

    try:
        fps = float(cap.get(cv2.CAP_PROP_FPS) or 0.0)
        frame_count = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
        width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH) or 0)
        height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT) or 0)
        duration_sec = round(frame_count / fps, 2) if fps > 0 and frame_count > 0 else None

        sharpness_samples: list[float] = []
        if frame_count > 0 and sample_frames > 0:
            indices = np.linspace(0, max(0, frame_count - 1), num=min(sample_frames, frame_count), dtype=int)
            for idx in indices:
                cap.set(cv2.CAP_PROP_POS_FRAMES, int(idx))
                ok, frame = cap.read()
                if not ok or frame is None:
                    continue
                gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
                small = cv2.resize(gray, (270, 480), interpolation=cv2.INTER_AREA)
                sharpness_samples.append(round(float(cv2.Laplacian(small, cv2.CV_64F).var()), 2))

        return {
            "width": width,
            "height": height,
            "fps": round(fps, 3),
            "frame_count": frame_count,
            "duration_sec": duration_sec,
            "sampled_laplacian_median": round(float(np.median(sharpness_samples)), 2) if sharpness_samples else None,
            "sampled_laplacian_min": min(sharpness_samples) if sharpness_samples else None,
            "sampled_laplacian_max": max(sharpness_samples) if sharpness_samples else None,
        }
    finally:
        cap.release()


def ingest_dataset(dataset_dir: Path, extract_keyframes_dir: Path | None = None, keyframe_interval_sec: float = 2.0) -> dict[str, Any]:
    """Indexes photos, reference images, videos, EXIF, and measurements.json for all zones."""
    manifest_path = dataset_dir / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))

    summary: dict[str, Any] = {
        "schemaVersion": "0.1.0",
        "dataset_id": manifest["dataset_id"],
        "capture_date": manifest["capture_date"],
        "unit": manifest["unit"],
        "totals": {
            "zones": len(manifest["zones"]),
            "reconstruction_photos": 0,
            "reference_photos": 0,
            "videos": 0,
            "measurements_defined": 0,
            "measurements_pending": 0,
        },
        "zones": {},
    }

    for zone_id, zone_data in manifest["zones"].items():
        zone_dir = dataset_dir / zone_id
        meas_path = zone_dir / "measurements.json"
        meas_doc = json.loads(meas_path.read_text(encoding="utf-8")) if meas_path.is_file() else {"measurements": []}
        meas_list = meas_doc.get("measurements", [])
        defined_cnt = sum(1 for m in meas_list if m.get("value") is not None)
        pending_cnt = len(meas_list) - defined_cnt

        recon_entries = []
        for item in zone_data.get("reconstruction_photos", []):
            p = zone_dir / item["file"]
            meta = extract_photo_metadata(p)
            recon_entries.append({"file": item["file"], "bytes": item["bytes"], **meta})

        ref_entries = []
        for item in zone_data.get("reference_photos", []):
            p = zone_dir / item["file"]
            meta = extract_photo_metadata(p)
            ref_entries.append({"file": item["file"], "bytes": item["bytes"], **meta})

        vid_entries = []
        for item in zone_data.get("videos", []):
            vp = zone_dir / item["file"]
            vmeta = probe_video_metadata(vp)
            extracted_count = 0
            if extract_keyframes_dir is not None and vmeta["fps"] > 0:
                out_zone_kf = extract_keyframes_dir / zone_id / vp.stem
                out_zone_kf.mkdir(parents=True, exist_ok=True)
                cap = cv2.VideoCapture(str(vp))
                step = max(1, int(round(vmeta["fps"] * keyframe_interval_sec)))
                idx = 0
                while True:
                    ok, frame = cap.read()
                    if not ok:
                        break
                    if idx % step == 0:
                        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
                        small = cv2.resize(gray, (270, 480), interpolation=cv2.INTER_AREA)
                        lap = float(cv2.Laplacian(small, cv2.CV_64F).var())
                        if lap >= 20.0:
                            out_file = out_zone_kf / f"kf_{idx:06d}.jpg"
                            cv2.imwrite(str(out_file), frame, [int(cv2.IMWRITE_JPEG_QUALITY), 90])
                            extracted_count += 1
                    idx += 1
                cap.release()
            vid_entries.append({"file": item["file"], "bytes": item["bytes"], "extracted_keyframes": extracted_count, **vmeta})

        camera_models = sorted({e["exif"]["model"] for e in recon_entries if e["exif"]["model"]})
        focals = sorted({e["exif"]["focal_length_mm"] for e in recon_entries if e["exif"]["focal_length_mm"]})
        lap_values = [e["laplacian_var"] for e in recon_entries]

        summary["totals"]["reconstruction_photos"] += len(recon_entries)
        summary["totals"]["reference_photos"] += len(ref_entries)
        summary["totals"]["videos"] += len(vid_entries)
        summary["totals"]["measurements_defined"] += defined_cnt
        summary["totals"]["measurements_pending"] += pending_cnt

        summary["zones"][zone_id] = {
            "title": zone_data["title"],
            "environment": zone_data["environment"],
            "camera_models": camera_models,
            "focal_lengths_mm": focals,
            "sharpness_laplacian": {
                "min": min(lap_values) if lap_values else None,
                "median": round(float(np.median(lap_values)), 2) if lap_values else None,
                "max": max(lap_values) if lap_values else None,
            },
            "measurements": {
                "status": meas_doc.get("status", "pending_physical_measurement"),
                "defined": defined_cnt,
                "pending": pending_cnt,
                "items": meas_list,
            },
            "reconstruction_photos": recon_entries,
            "reference_photos": ref_entries,
            "videos": vid_entries,
        }

    return summary


def main() -> int:
    parser = argparse.ArgumentParser(description="VPVA M02 media ingestion & EXIF/video analyzer")
    parser.add_argument("--dataset", default="captures/casa-01", help="Path to dataset directory")
    parser.add_argument("--out", default="captures/casa-01/ingestion-summary.json", help="Output JSON summary path")
    parser.add_argument("--extract-keyframes", default=None, help="Optional directory to write crisp video keyframes")
    parser.add_argument("--interval-sec", type=float, default=2.0, help="Keyframe sampling interval in seconds")
    args = parser.parse_args()

    repo_root = Path(__file__).resolve().parents[2]
    dataset_dir = (repo_root / args.dataset).resolve()
    out_path = (repo_root / args.out).resolve()
    kf_dir = (repo_root / args.extract_keyframes).resolve() if args.extract_keyframes else None

    result = ingest_dataset(dataset_dir, extract_keyframes_dir=kf_dir, keyframe_interval_sec=args.interval_sec)
    out_path.write_text(json.dumps(result, indent=2, ensure_ascii=False), encoding="utf-8")
    print(json.dumps({"written": str(out_path), "totals": result["totals"]}, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
