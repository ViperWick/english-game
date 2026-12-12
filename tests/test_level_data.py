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

        seen = set()
        for item in index:
            level_id = item["id"]
            self.assertNotIn(level_id, seen)
            seen.add(level_id)
            level = load_level(level_id)
            self.assertEqual(item["n_listen"], len(level.get("listening", [])), level_id)
            self.assertEqual(item["n_fill"], len(level.get("fill", [])), level_id)
            self.assertEqual(item["n_vocab"], len(level.get("vocab", [])), level_id)

    def test_playable_references_resolve_and_fill_answers_match(self):
        for path in sorted(LEVEL_DIR.glob("*.json")):
            if path.name == "index.json":
                continue
            with path.open(encoding="utf-8") as f:
                level = json.load(f)

            sentences = level.get("sentences", [])
            ids = {s["id"] for s in sentences}
            self.assertEqual(ids, set(range(len(sentences))), level["id"])

            for item in level.get("listening", []):
                self.assertIn(item["sid"], ids, level["id"])

            for item in level.get("fill", []):
                self.assertIn(item["sid"], ids, level["id"])
                sentence = sentences[item["sid"]]["en"]
                pattern = r"\b" + re.escape(item["answer"]) + r"\b"
                self.assertRegex(sentence, pattern, f"{level['id']}:{item['answer']}")

            for item in level.get("vocab", []):
                if item.get("sid") is not None:
                    self.assertIn(item["sid"], ids, level["id"])

    def test_mixed_news_fragments_removed_from_curated_levels(self):
        banned = {
            "wsj-whatsnews-20261201": [
                "jensen huang",
                "google",
                "electric vehicles",
            ],
            "wsj-10point-20261203": [
                "nvidia",
                "encryption",
                "law firm",
            ],
            "wsj-marketsam-20261203": [
                "bitcoin",
                "cryptography",
                "brokers",
            ],
            "wsj-10point-20261204": [
                "openai",
                "ai hacking",
            ],
            "wsj-10point-20261205": [
                "nvidia",
                "nasdaq",
                "financial-reporting",
            ],
            "wsj-10point-20261206": [
                "cryptographic",
                "scholarship",
                "retirees",
            ],
            "wsj-marketsam-20261204": [
                "jobs number",
                "stock futures",
            ],
            "wsj-marketspm-20261204": [
                "jensen huang",
                "nvidia",
                "bitcoin",
                "berkshire",
                "federal reserve",
            ],
            "wsj-marketsam-20261207": [
                "bitcoin",
                "federal reserve",
            ],
            "wsj-marketsam-20261208": [
                "elon musk",
                "jensen huang",
            ],
            "wsj-marketsam-20261209": [
                "fed will raise rates",
                "athleisure retailer",
            ],
            "wsj-10point-20261209": [
                "accenture",
                "forfeits",
            ],
            "wsj-10point-20261210": [
                "nscale",
                "huang",
                "formula",
            ],
            "wsj-10point-20261211": [
                "sandals",
                "discount",
                "corral",
                "slaughtered",
            ],
        }

        for level_id, terms in banned.items():
            level = load_level(level_id)
            text = " ".join(s["en"] for s in level["sentences"]).casefold()
            for term in terms:
                self.assertNotIn(term, text, f"{level_id} still contains {term!r}")


if __name__ == "__main__":
    unittest.main()
