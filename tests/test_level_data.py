import json
import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
LEVEL_DIR = ROOT / "levels"


def load_level(level_id):
    with (LEVEL_DIR / f"{level_id}.json").open(encoding="utf-8") as fh:
        return json.load(fh)


class LevelDataTest(unittest.TestCase):
    def test_index_counts_match_level_files(self):
        with (LEVEL_DIR / "index.json").open(encoding="utf-8") as fh:
            index = json.load(fh)

        for entry in index:
            with self.subTest(level=entry["id"]):
                level = load_level(entry["id"])
                self.assertEqual(entry["n_listen"], len(level.get("listening", [])))
                self.assertEqual(entry["n_fill"], len(level.get("fill", [])))
                self.assertEqual(entry["n_vocab"], len(level.get("vocab", [])))

    def test_playable_refs_and_fill_answers_are_valid(self):
        for path in sorted(LEVEL_DIR.glob("*.json")):
            if path.name == "index.json":
                continue
            level = json.loads(path.read_text(encoding="utf-8"))
            sentences = {s["id"]: s for s in level.get("sentences", [])}
            with self.subTest(level=level["id"]):
                for item in level.get("listening", []):
                    self.assertIn(item["sid"], sentences)

                for item in level.get("fill", []):
                    self.assertIn(item["sid"], sentences)
                    sentence = sentences[item["sid"]]["en"]
                    answer = re.escape(item["answer"])
                    self.assertRegex(sentence, rf"\b{answer}\b")

                for item in level.get("vocab", []):
                    sid = item.get("sid")
                    if sid is not None:
                        self.assertIn(sid, sentences)

    def test_new_wsj_levels_do_not_mix_other_news_items(self):
        cases = {
            "wsj-10point-20261213": [
                "Vice President JD Vance",
                "James Mackintosh",
                "PepsiCo",
                "bitcoin",
                "Math 55",
            ],
            "wsj-10point-20261214": [
                "Group of 20",
                "Cyber thieves",
                "Spotswood",
                "oil prices",
                "skyward",
            ],
        }

        for level_id, banned in cases.items():
            level = load_level(level_id)
            text = json.dumps(level, ensure_ascii=False)
            with self.subTest(level=level_id):
                for fragment in banned:
                    self.assertNotIn(fragment, text)


if __name__ == "__main__":
    unittest.main()
