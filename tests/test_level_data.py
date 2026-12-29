import json
import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def load_json(path):
    return json.loads(path.read_text())


def load_level(level_id):
    return load_json(ROOT / "levels" / f"{level_id}.json")


class LevelDataTest(unittest.TestCase):
    def test_index_counts_refs_and_fill_answers(self):
        index = load_json(ROOT / "levels" / "index.json")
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

                for item in level.get("vocab", []):
                    sid = item.get("sid")
                    if sid is not None:
                        self.assertIn(sid, sentences)

    def test_recent_wsj_10point_levels_stay_on_linked_story(self):
        checks = {
            "wsj-10point-20261227": {
                "allowed_sids": {0, 1, 2, 3},
                "url_tail": "an-affordable-youth-sport-becomes-a-gold-rush-for-private-equity-4637a10b",
                "banned_fragments": [
                    "Private credit is expanding",
                    "AI boosts some early-career workers",
                    "chip stocks faded",
                    "AI hyperscalers",
                    "Commerce Department releases preliminary",
                ],
            },
            "wsj-10point-20261228": {
                "allowed_sids": {0, 1},
                "url_tail": "trumps-military-attack-on-cuba-e0fd3336",
                "banned_fragments": [
                    "healthcare costs are dragging down",
                    "health insurance bills",
                    "chip exports",
                    "semiconductor industry",
                    "Streetwise column",
                    "global political rupture",
                    "Global Trade Alert",
                ],
            },
        }

        for level_id, check in checks.items():
            with self.subTest(level=level_id):
                level = load_level(level_id)
                allowed_sids = check["allowed_sids"]
                self.assertEqual({s["id"] for s in level["sentences"]}, allowed_sids)
                self.assertTrue(level["url"].endswith(check["url_tail"]))
                self.assertEqual({x["sid"] for x in level["listening"]}, allowed_sids)
                self.assertEqual({x["sid"] for x in level["fill"]}, allowed_sids)
                self.assertTrue({v["sid"] for v in level["vocab"] if v.get("sid") is not None}.issubset(allowed_sids))

                text = "\n".join(s["en"] for s in level["sentences"])
                for fragment in check["banned_fragments"]:
                    self.assertNotIn(fragment, text)


if __name__ == "__main__":
    unittest.main()
