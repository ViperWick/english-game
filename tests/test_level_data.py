import json
import pathlib
import re
import unittest


ROOT = pathlib.Path(__file__).resolve().parents[1]


def load_json(path):
    with open(ROOT / path, encoding="utf-8") as f:
        return json.load(f)


def item_sid(item):
    return item["sid"] if "sid" in item else item.get("sentence_id")


class LevelDataTest(unittest.TestCase):
    def test_index_counts_and_playable_refs_are_valid(self):
        index = load_json("levels/index.json")
        ids = [entry["id"] for entry in index]
        self.assertEqual(len(ids), len(set(ids)))

        for entry in index:
            with self.subTest(level=entry["id"]):
                level = load_json(f"levels/{entry['id']}.json")
                self.assertEqual(level["id"], entry["id"])
                self.assertEqual(entry["n_listen"], len(level.get("listening", [])))
                self.assertEqual(entry["n_fill"], len(level.get("fill", [])))
                self.assertEqual(entry["n_vocab"], len(level.get("vocab", [])))

                sentences = {s["id"]: s for s in level.get("sentences", [])}
                for item in level.get("listening", []):
                    self.assertIn(item_sid(item), sentences)

                for item in level.get("fill", []):
                    sid = item_sid(item)
                    self.assertIn(sid, sentences)
                    answer = re.escape(item["answer"])
                    self.assertRegex(sentences[sid]["en"], rf"\b{answer}\b")

                for vocab in level.get("vocab", []):
                    if vocab.get("sid") is not None:
                        self.assertIn(vocab["sid"], sentences)

    def test_pricing_level_does_not_mix_unrelated_news(self):
        level = load_json("levels/wsj-10point-20261226.json")
        self.assertEqual(len(level["sentences"]), 5)
        self.assertEqual(len(level["listening"]), 5)
        self.assertEqual(len(level["fill"]), 5)
        self.assertEqual(len(level["vocab"]), 8)

        text = " ".join(
            [level.get("title", ""), level.get("subtitle", "")]
            + [s["en"] for s in level["sentences"]]
            + [v["word"] for v in level["vocab"]]
        ).lower()
        banned_fragments = [
            "flight cancellations",
            "new mexico attorney general",
            "meta",
            "united",
            "lounge",
            "hackers",
            "malware",
            "gemini",
            "chatgpt",
            "venture-capital",
            "long journey ventures",
            "32-hour day",
        ]
        for fragment in banned_fragments:
            with self.subTest(fragment=fragment):
                self.assertNotIn(fragment, text)
