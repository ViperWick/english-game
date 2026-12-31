import json
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


class LevelMetadataTest(unittest.TestCase):
    def test_wsj_10point_20261229_metadata_matches_playable_content(self):
        level_id = "wsj-10point-20261229"
        level = json.loads((ROOT / "levels" / f"{level_id}.json").read_text())
        index = json.loads((ROOT / "levels" / "index.json").read_text())
        index_item = next(item for item in index if item["id"] == level_id)
        landing = (ROOT / "l" / f"{level_id}.html").read_text()

        playable_text = " ".join(sentence["en"] for sentence in level["sentences"])
        metadata = " ".join(
            str(value or "")
            for value in (level["title"], level["title_zh"], level["subtitle"], level["url"])
        )

        # Regression: this level's playable sentences do not contain the old Cuba lead story.
        for stale_term in ("Cuba", "Trump", "Phase One", "川普", "攻擊古巴", "黃金重挫"):
            self.assertNotIn(stale_term, metadata)
            self.assertNotIn(stale_term, landing)

        for expected_term in ("Alzheimer", "Ohio State", "organized crime", "math"):
            self.assertIn(expected_term, playable_text)

        self.assertEqual(index_item["title"], level["title"])
        self.assertEqual(index_item["subtitle"], level["subtitle"])
        self.assertEqual(index_item["domain"], level["domain"])
        self.assertEqual(index_item["url"], level["url"])
        self.assertIn(level["title"], landing)
        self.assertIn(level["subtitle"], landing)


if __name__ == "__main__":
    unittest.main()
