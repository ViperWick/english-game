import json
import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
LEVEL_DIR = ROOT / "levels"


def load_level(level_id):
    with (LEVEL_DIR / f"{level_id}.json").open(encoding="utf-8") as f:
        return json.load(f)


class LevelDataTest(unittest.TestCase):
    def test_index_counts_and_playable_refs_are_valid(self):
        with (LEVEL_DIR / "index.json").open(encoding="utf-8") as f:
            index = json.load(f)

        for entry in index:
            with self.subTest(level=entry["id"]):
                level = load_level(entry["id"])
                sentence_ids = {s["id"] for s in level.get("sentences", [])}

                self.assertEqual(entry["n_listen"], len(level.get("listening", [])))
                self.assertEqual(entry["n_fill"], len(level.get("fill", [])))
                self.assertEqual(entry["n_vocab"], len(level.get("vocab", [])))

                for item in level.get("listening", []):
                    self.assertIn(item["sid"], sentence_ids)
                for item in level.get("fill", []):
                    self.assertIn(item["sid"], sentence_ids)
                for item in level.get("vocab", []):
                    if item.get("sid") is not None:
                        self.assertIn(item["sid"], sentence_ids)

    def test_fill_answers_match_frontend_blank_regex(self):
        for path in sorted(LEVEL_DIR.glob("*.json")):
            if path.name == "index.json":
                continue
            level = json.loads(path.read_text(encoding="utf-8"))
            sentences = {s["id"]: s for s in level.get("sentences", [])}
            for item in level.get("fill", []):
                with self.subTest(level=level["id"], sid=item["sid"], answer=item["answer"]):
                    sentence = sentences[item["sid"]]["en"]
                    pattern = re.compile(r"\b" + re.escape(item["answer"]) + r"\b")
                    self.assertRegex(sentence, pattern)

    def test_recent_wsj_10point_levels_do_not_mix_other_stories(self):
        banned = {
            "wsj-10point-20261210": [
                "Nscale",
                "Huang",
                "fiscal 2028",
                "formula",
            ],
            "wsj-10point-20261211": [
                "sandals",
                "Birkenstock",
                "poultry",
                "slaughtered",
                "corral",
                "logistically",
            ],
            "wsj-10point-20261212": [
                "SpaceX",
                "OpenAI",
                "Pentagon",
                "Saudi Arabia",
                "stopgap",
                "Epic pass",
                "make-or-break winter",
            ],
            "wsj-10point-20261213": [
                "JD Vance",
                "Fed",
                "PepsiCo",
                "bitcoin",
                "Harvard",
                "Math 55",
                "backstop",
            ],
        }

        for level_id, fragments in banned.items():
            level = load_level(level_id)
            haystack = json.dumps(
                {
                    "sentences": level.get("sentences", []),
                    "listening": level.get("listening", []),
                    "fill": level.get("fill", []),
                    "vocab": level.get("vocab", []),
                },
                ensure_ascii=False,
            ).lower()
            for fragment in fragments:
                with self.subTest(level=level_id, fragment=fragment):
                    self.assertNotIn(fragment.lower(), haystack)


if __name__ == "__main__":
    unittest.main()
