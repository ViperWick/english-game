import json
import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def load_json(path):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))


class LevelDataTest(unittest.TestCase):
    def test_vance_level_stays_on_vance_story(self):
        level = load_json("levels/wsj-10point-20261212.json")
        index = load_json("levels/index.json")
        entry = next(item for item in index if item["id"] == level["id"])

        self.assertEqual(entry["n_listen"], len(level["listening"]))
        self.assertEqual(entry["n_fill"], len(level["fill"]))
        self.assertEqual(entry["n_vocab"], len(level["vocab"]))
        self.assertEqual((entry["n_listen"], entry["n_fill"], entry["n_vocab"]), (3, 3, 6))

        sentence_by_id = {sentence["id"]: sentence["en"] for sentence in level["sentences"]}
        self.assertEqual(set(sentence_by_id), {0, 1, 2})

        for item in level["listening"]:
            self.assertIn(item["sid"], sentence_by_id)
        for item in level["fill"]:
            sentence = sentence_by_id[item["sid"]]
            self.assertRegex(sentence, re.compile(rf"\b{re.escape(item['answer'])}\b", re.I))
        for item in level["vocab"]:
            self.assertIn(item["sid"], sentence_by_id)

        text = json.dumps(level, ensure_ascii=False)
        banned_fragments = [
            "SpaceX-Tesla",
            "OpenAI",
            "Hegseth",
            "Saudi Arabia",
            "stopgap spending",
            "Epic pass",
        ]
        for fragment in banned_fragments:
            self.assertNotIn(fragment, text)

        landing = (ROOT / "l" / "wsj-10point-20261212.html").read_text(encoding="utf-8")
        self.assertIn("3 題聽力、3 題填空、6 個單字", landing)
        self.assertIn("<b>3</b> 聽力", landing)
        self.assertIn("<b>3</b> 填空", landing)
        self.assertIn("<b>6</b> 單字", landing)


if __name__ == "__main__":
    unittest.main()
