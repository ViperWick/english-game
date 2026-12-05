import json
import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def load_level(level_id):
    with (ROOT / "levels" / f"{level_id}.json").open(encoding="utf-8") as fh:
        return json.load(fh)


class LevelDataTest(unittest.TestCase):
    def test_buffett_level_stays_on_topic(self):
        level = load_level("wsj-whatsnews-20261201")

        self.assertEqual(len(level["sentences"]), 3)
        self.assertEqual([item["sid"] for item in level["listening"]], [0, 1, 2])
        self.assertEqual(len(level["fill"]), 3)
        self.assertEqual(len(level["vocab"]), 3)

        text = " ".join(sentence["en"] for sentence in level["sentences"])
        self.assertRegex(text, r"\b(Berkshire|investors?|stocks?|fortune)\b")
        self.assertNotRegex(
            text,
            r"\b(Jensen|Huang|Google|class-action|electric vehicles?|smuggled|Senate)\b",
        )

        sentence_count = len(level["sentences"])
        for item in level["listening"]:
            self.assertLess(item["sid"], sentence_count)

        for item in level["fill"]:
            self.assertLess(item["sid"], sentence_count)
            sentence = level["sentences"][item["sid"]]["en"]
            pattern = r"\b" + re.escape(item["answer"]) + r"\b"
            self.assertRegex(sentence, pattern)

        for item in level["vocab"]:
            self.assertLess(item["sid"], sentence_count)


if __name__ == "__main__":
    unittest.main()
