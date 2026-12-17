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
    def test_index_counts_match_level_files(self):
        with (LEVEL_DIR / "index.json").open(encoding="utf-8") as f:
            index = json.load(f)

        for item in index:
            with self.subTest(level=item["id"]):
                level = load_level(item["id"])
                self.assertEqual(item["n_listen"], len(level.get("listening", [])))
                self.assertEqual(item["n_fill"], len(level.get("fill", [])))
                self.assertEqual(item["n_vocab"], len(level.get("vocab", [])))

    def test_playable_refs_are_valid_and_fill_answers_match(self):
        with (LEVEL_DIR / "index.json").open(encoding="utf-8") as f:
            index = json.load(f)

        for item in index:
            level = load_level(item["id"])
            sentence_count = len(level.get("sentences", []))
            expected_ids = list(range(sentence_count))
            actual_ids = [s.get("id") for s in level.get("sentences", [])]
            with self.subTest(level=item["id"], check="sentence ids"):
                self.assertEqual(expected_ids, actual_ids)

            for mode in ("listening", "fill"):
                for ref in level.get(mode, []):
                    with self.subTest(level=item["id"], mode=mode, sid=ref.get("sid")):
                        self.assertIsInstance(ref.get("sid"), int)
                        self.assertGreaterEqual(ref["sid"], 0)
                        self.assertLess(ref["sid"], sentence_count)

            for card in level.get("vocab", []):
                sid = card.get("sid")
                if sid is None:
                    continue
                with self.subTest(level=item["id"], mode="vocab", word=card.get("word")):
                    self.assertIsInstance(sid, int)
                    self.assertGreaterEqual(sid, 0)
                    self.assertLess(sid, sentence_count)

            for ref in level.get("fill", []):
                sentence = level["sentences"][ref["sid"]]["en"]
                answer = ref["answer"]
                with self.subTest(level=item["id"], mode="fill", answer=answer):
                    self.assertRegex(sentence, re.compile(re.escape(answer), re.IGNORECASE))

    def test_recent_wsj_levels_do_not_mix_unrelated_stories(self):
        banned = {
            "wsj-10point-20261213": [
                "Vice President JD Vance",
                "G-20 summit",
                "Fed",
                "PepsiCo",
                "bitcoin",
                "Harvard",
            ],
            "wsj-10point-20261214": [
                "Group of 20 summit",
                "Spotswood",
                "oil prices",
            ],
            "wsj-marketsam-20261215": [
                "hyperscaler",
                "investment-grade",
                "stock futures",
                "AI-financing",
            ],
            "wsj-10point-20261216": [
                "hiring freeze",
                "American Express",
                "Centurion Card",
                "lofty status",
            ],
        }

        for level_id, fragments in banned.items():
            level = load_level(level_id)
            payload = json.dumps(
                {
                    "sentences": level.get("sentences", []),
                    "listening": level.get("listening", []),
                    "fill": level.get("fill", []),
                    "vocab": level.get("vocab", []),
                },
                ensure_ascii=False,
            )
            for fragment in fragments:
                with self.subTest(level=level_id, fragment=fragment):
                    self.assertNotIn(fragment.lower(), payload.lower())


if __name__ == "__main__":
    unittest.main()
