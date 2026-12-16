"""VPVA dataset & reconstruction worker environment validator (Mission M00)."""

from __future__ import annotations

import importlib.util
import json
import os
import platform
import shutil
import sys
from pathlib import Path


def check_module(name: str) -> dict:
    spec = importlib.util.find_spec(name)
    if spec is None:
        return {"available": False, "version": None}
    try:
        mod = __import__(name)
        return {"available": True, "version": getattr(mod, "__version__", "unknown")}
    except Exception as exc:  # pragma: no cover
        return {"available": False, "version": None, "error": str(exc)}


def audit_environment(repo_root: Path) -> dict:
    disk = shutil.disk_usage(repo_root)
    return {
        "python_version": platform.python_version(),
        "platform": platform.platform(),
        "free_disk_gb": round(disk.free / (1024**3), 2),
        "tools": {
            "colmap_cli": shutil.which("colmap"),
            "ffmpeg_cli": shutil.which("ffmpeg"),
        },
        "python_packages": {
            "numpy": check_module("numpy"),
            "cv2": check_module("cv2"),
            "scipy": check_module("scipy"),
            "PIL": check_module("PIL"),
            "open3d": check_module("open3d"),
        },
    }


def validate_manifest(dataset_dir: Path) -> dict:
    manifest_path = dataset_dir / "manifest.json"
    if not manifest_path.exists():
        raise FileNotFoundError(f"Manifest not found: {manifest_path}")

    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    errors: list[str] = []
    verified_photos = 0
    verified_refs = 0
    verified_videos = 0

    for zone_id, zone in manifest.get("zones", {}).items():
        zone_dir = dataset_dir / zone_id
        if not zone_dir.is_dir():
            errors.append(f"Missing zone directory: {zone_id}")
            continue

        if not (zone_dir / "measurements.json").is_file():
            errors.append(f"Missing measurements.json in {zone_id}")

        recon_names = set()
        for entry in zone.get("reconstruction_photos", []):
            p = zone_dir / entry["file"]
            if not p.is_file():
                errors.append(f"Missing reconstruction photo: {zone_id}/{entry['file']}")
            else:
                verified_photos += 1
                recon_names.add(p.name)

        for entry in zone.get("reference_photos", []):
            p = zone_dir / entry["file"]
            if not p.is_file():
                errors.append(f"Missing reference photo: {zone_id}/{entry['file']}")
            elif p.name in recon_names:
                errors.append(f"Reference photo overlaps reconstruction set: {zone_id}/{p.name}")
            else:
                verified_refs += 1

        for entry in zone.get("videos", []):
            p = zone_dir / entry["file"]
            if not p.is_file():
                errors.append(f"Missing video: {zone_id}/{entry['file']}")
            else:
                verified_videos += 1

    return {
        "dataset_id": manifest.get("dataset_id"),
        "valid": len(errors) == 0,
        "errors": errors,
        "verified_counts": {
            "reconstruction_photos": verified_photos,
            "reference_photos": verified_refs,
            "videos": verified_videos,
        },
    }


def main() -> int:
    repo_root = Path(__file__).resolve().parents[2]
    dataset_dir = repo_root / "captures" / "casa-01"
    report = {
        "environment": audit_environment(repo_root),
        "dataset": validate_manifest(dataset_dir),
    }
    print(json.dumps(report, indent=2))
    return 0 if report["dataset"]["valid"] else 1


if __name__ == "__main__":
    sys.exit(main())
