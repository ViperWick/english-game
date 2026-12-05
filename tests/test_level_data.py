import json
import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def load_level(level_id):
    with (ROOT / "levels" / f"{level_id}.json").open(encoding="utf-8") as fh:
        return json.load(fh)


def assert_playable_refs(testcase, level):
    sentence_count = len(level["sentences"])
    for item in level["listening"]:
        testcase.assertLess(item["sid"], sentence_count)

    for item in level["fill"]:
        testcase.assertLess(item["sid"], sentence_count)
        sentence = level["sentences"][item["sid"]]["en"]
        pattern = r"\b" + re.escape(item["answer"]) + r"\b"
        testcase.assertRegex(sentence, pattern)

    for item in level["vocab"]:
        if item.get("sid") is not None:
            testcase.assertLess(item["sid"], sentence_count)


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

        assert_playable_refs(self, level)

    def test_budget_level_stays_on_topic(self):
        level = load_level("wsj-marketsam-20261203")

        self.assertEqual(len(level["sentences"]), 7)
        self.assertEqual(len(level["listening"]), 6)
        self.assertEqual(len(level["fill"]), 7)
        self.assertEqual(len(level["vocab"]), 17)

        text = " ".join(sentence["en"] for sentence in level["sentences"])
        self.assertRegex(text, r"\b(fiscal|birthrates?|retiree|Budget Office|immigration)\b")
        self.assertNotRegex(
            text,
            r"\b(bitcoin|cryptography|ledgers?|hacking|brokers?|token|stock market)\b",
        )

        assert_playable_refs(self, level)


if __name__ == "__main__":
    unittest.main()
