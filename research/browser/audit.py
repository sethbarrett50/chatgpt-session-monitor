"""Assert the research extension has only its declared capabilities."""
import json
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parent

class ManifestAudit(unittest.TestCase):
    def test_manifest(self):
        manifest = json.loads((ROOT / "manifest.json").read_text())
        self.assertEqual(set(manifest), {
            "manifest_version", "name", "version", "permissions",
            "background", "content_scripts",
        })
        self.assertEqual(manifest["manifest_version"], 3)
        self.assertEqual(manifest["permissions"], ["storage"])
        self.assertEqual(manifest["background"], {"service_worker": "worker.js"})
        self.assertEqual(manifest["content_scripts"], [{
            "matches": ["https://chatgpt.com/*"],
            "js": ["content.js"],
            "all_frames": False,
        }])
        for file in ("worker.js", "content.js"):
            self.assertTrue((ROOT / file).is_file())

if __name__ == "__main__":
    unittest.main()
