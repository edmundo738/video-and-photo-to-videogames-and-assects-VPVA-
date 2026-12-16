"""Unit tests for VPVA M02 media ingestion pipeline."""

from __future__ import annotations

import json
import unittest
from pathlib import Path

from ingest_media import extract_photo_metadata, probe_video_metadata


class TestIngestMedia(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.repo_root = Path(__file__).resolve().parents[2]
        cls.dataset_dir = cls.repo_root / "captures" / "casa-01"
        cls.manifest = json.loads((cls.dataset_dir / "manifest.json").read_text(encoding="utf-8"))

    def test_extract_photo_metadata_reads_exif_subifd(self) -> None:
        sample = self.dataset_dir / "01-quintal-jardim-e-laje" / "photos" / "IMG_20261216_155837.jpg"
        meta = extract_photo_metadata(sample)
        self.assertEqual(meta["width"], 1080)
        self.assertEqual(meta["height"], 1920)
        self.assertGreater(meta["laplacian_var"], 50.0)
        self.assertEqual(meta["exif"]["model"], "itel A6611L")
        self.assertIsNotNone(meta["exif"]["focal_length_mm"])
        self.assertAlmostEqual(meta["exif"]["focal_length_mm"], 4.222, places=2)

    def test_probe_video_metadata_reads_mp4_stream(self) -> None:
        vid = self.dataset_dir / "01-quintal-jardim-e-laje" / "videos" / "VID_20261216_155855.mp4"
        vmeta = probe_video_metadata(vid, sample_frames=4)
        self.assertGreater(vmeta["width"], 0)
        self.assertGreater(vmeta["height"], 0)
        self.assertGreater(vmeta["fps"], 10.0)
        self.assertGreater(vmeta["duration_sec"], 30.0)
        self.assertIsNotNone(vmeta["sampled_laplacian_median"])


if __name__ == "__main__":
    unittest.main()
