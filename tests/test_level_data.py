import json
import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def load_level(level_id):
    return json.loads((ROOT / "levels" / f"{level_id}.json").read_text())


class LevelDataTest(unittest.TestCase):
    def test_index_counts_refs_and_fill_answers(self):
        index = json.loads((ROOT / "levels" / "index.json").read_text())
        self.assertGreater(len(index), 0)

        for entry in index:
            with self.subTest(level=entry["id"]):
                level = load_level(entry["id"])
                self.assertEqual(entry["n_listen"], len(level.get("listening", [])))
                self.assertEqual(entry["n_fill"], len(level.get("fill", [])))
                self.assertEqual(entry["n_vocab"], len(level.get("vocab", [])))

                sentences = {s["id"]: s for s in level.get("sentences", [])}
                for item in level.get("listening", []):
                    self.assertIn(item["sid"], sentences)

                for item in level.get("fill", []):
                    self.assertIn(item["sid"], sentences)
                    sentence = sentences[item["sid"]]["en"]
                    answer = item["answer"]
                    self.assertRegex(sentence, re.compile(r"\b" + re.escape(answer) + r"\b"))

    def test_wsj_10point_20261227_stays_on_linked_story(self):
        level = load_level("wsj-10point-20261227")
        allowed_sids = {0, 1, 2, 3}
        banned_fragments = [
            "Private credit is expanding",
            "AI boosts some early-career workers",
            "chip stocks faded",
            "AI hyperscalers",
            "Commerce Department releases preliminary",
        ]

        self.assertEqual({s["id"] for s in level["sentences"]}, allowed_sids)
        self.assertTrue(level["url"].endswith("an-affordable-youth-sport-becomes-a-gold-rush-for-private-equity-4637a10b"))
        self.assertEqual([x["sid"] for x in level["listening"]], [0, 1, 2, 3])
        self.assertEqual({x["sid"] for x in level["fill"]}, allowed_sids)

        text = "\n".join(s["en"] for s in level["sentences"])
        for fragment in banned_fragments:
            self.assertNotIn(fragment, text)


if __name__ == "__main__":
    unittest.main()
