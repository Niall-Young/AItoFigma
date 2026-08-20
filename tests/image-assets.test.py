#!/usr/bin/env python3

import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
REMOVER = ROOT / "scripts" / "remove-solid-background.py"
VALIDATOR = ROOT / "scripts" / "validate-alpha.py"


class ImageAssetTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory(prefix="ai-to-figma-images-")
        self.root = Path(self.temp.name)

    def tearDown(self):
        self.temp.cleanup()

    def run_remover(self, source, output, key="auto"):
        result = subprocess.run(
            [sys.executable, str(REMOVER), "--input", str(source), "--out", str(output), "--key", key],
            check=True,
            capture_output=True,
            text=True,
        )
        return json.loads(result.stdout)

    def test_removes_white_background_without_overwriting_source(self):
        source = self.root / "white-source.png"
        output = self.root / "white-transparent.png"
        image = Image.new("RGB", (80, 80), "white")
        ImageDraw.Draw(image).rectangle((20, 20, 59, 59), fill=(210, 35, 45))
        image.save(source)
        original = source.read_bytes()

        report = self.run_remover(source, output, "white")
        self.assertEqual(source.read_bytes(), original)
        self.assertEqual(report["key"], "#ffffff")
        result = Image.open(output).convert("RGBA")
        self.assertEqual(result.getpixel((0, 0))[3], 0)
        self.assertEqual(result.getpixel((40, 40))[3], 255)

        preview_dir = self.root / "previews"
        subprocess.run(
            [sys.executable, str(VALIDATOR), "--input", str(output), "--preview-dir", str(preview_dir)],
            check=True,
        )
        self.assertTrue((preview_dir / "on-white.png").exists())
        self.assertTrue((preview_dir / "on-black.png").exists())
        self.assertTrue((preview_dir / "on-checkerboard.png").exists())

    def test_removes_green_background_while_preserving_white_subject(self):
        source = self.root / "green-source.png"
        output = self.root / "green-transparent.png"
        image = Image.new("RGB", (72, 72), (0, 255, 0))
        ImageDraw.Draw(image).ellipse((18, 18, 53, 53), fill=(248, 248, 248))
        image.save(source)
        self.run_remover(source, output, "green")
        result = Image.open(output).convert("RGBA")
        self.assertEqual(result.getpixel((0, 0))[3], 0)
        self.assertGreater(result.getpixel((36, 36))[3], 250)

    def test_removes_key_color_from_enclosed_subject_holes(self):
        source = self.root / "ring-source.png"
        output = self.root / "ring-transparent.png"
        image = Image.new("RGB", (80, 80), "white")
        draw = ImageDraw.Draw(image)
        draw.ellipse((12, 12, 67, 67), fill=(30, 90, 220))
        draw.ellipse((30, 30, 49, 49), fill="white")
        image.save(source)
        self.run_remover(source, output, "white")
        result = Image.open(output).convert("RGBA")
        self.assertEqual(result.getpixel((40, 40))[3], 0)
        self.assertEqual(result.getpixel((20, 40))[3], 255)

    def test_refuses_to_overwrite_input(self):
        source = self.root / "same.png"
        Image.new("RGB", (16, 16), "white").save(source)
        result = subprocess.run(
            [sys.executable, str(REMOVER), "--input", str(source), "--out", str(source)],
            capture_output=True,
            text=True,
        )
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("Refusing to overwrite", result.stderr)

    def test_alpha_validator_rejects_subject_touching_edge(self):
        source = self.root / "touching.png"
        image = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
        ImageDraw.Draw(image).rectangle((0, 8, 20, 23), fill=(40, 80, 200, 255))
        image.save(source)
        result = subprocess.run(
            [sys.executable, str(VALIDATOR), "--input", str(source), "--preview-dir", str(self.root / "touch-previews")],
            capture_output=True,
            text=True,
        )
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("Subject padding on left", result.stdout)


if __name__ == "__main__":
    unittest.main()
