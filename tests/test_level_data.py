import json
import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def load_json(path):
    return json.loads((ROOT / path).read_text())


class LevelDataTest(unittest.TestCase):
    def test_index_counts_match_level_files(self):
        for item in load_json("levels/index.json"):
            level_path = ROOT / "levels" / f"{item['id']}.json"
            self.assertTrue(level_path.exists(), item["id"])
            level = json.loads(level_path.read_text())
            self.assertEqual(item["n_listen"], len(level.get("listening", [])), item["id"])
            self.assertEqual(item["n_fill"], len(level.get("fill", [])), item["id"])
            self.assertEqual(item["n_vocab"], len(level.get("vocab", [])), item["id"])

    def test_playable_refs_are_valid_and_fill_answers_match(self):
        for level_path in (ROOT / "levels").glob("*.json"):
            if level_path.name == "index.json":
                continue
            level = json.loads(level_path.read_text())
            sentences = level.get("sentences", [])
            for expected, sentence in enumerate(sentences):
                self.assertEqual(expected, sentence.get("id"), level["id"])

            for entry in level.get("listening", []):
                self.assertIsInstance(entry.get("sid"), int, level["id"])
                self.assertGreaterEqual(entry["sid"], 0, level["id"])
                self.assertLess(entry["sid"], len(sentences), level["id"])

            for entry in level.get("fill", []):
                self.assertIsInstance(entry.get("sid"), int, level["id"])
                self.assertGreaterEqual(entry["sid"], 0, level["id"])
                self.assertLess(entry["sid"], len(sentences), level["id"])
                answer = re.escape(entry["answer"])
                self.assertRegex(sentences[entry["sid"]]["en"], rf"\b{answer}\b", level["id"])

            for vocab in level.get("vocab", []):
                sid = vocab.get("sid")
                if sid is not None:
                    self.assertIsInstance(sid, int, level["id"])
                    self.assertGreaterEqual(sid, 0, level["id"])
                    self.assertLess(sid, len(sentences), level["id"])

    def test_20261229_10point_level_matches_ai_theme(self):
        level = load_json("levels/wsj-10point-20261229.json")
        searchable = " ".join(
            [level.get("title", ""), level.get("subtitle", "")]
            + [s["en"] for s in level["sentences"]]
            + [v["word"] for v in level["vocab"]]
        ).lower()
        for banned in [
            "cuba",
            "alzheimer",
            "private equity",
            "investment firms",
            "encrypted messaging",
            "organized crime",
            "illicit gig economy",
            "telegram",
            "signal",
        ]:
            self.assertNotIn(banned, searchable)


if __name__ == "__main__":
    unittest.main()
