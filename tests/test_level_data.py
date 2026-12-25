import json
import pathlib
import re
import unittest


ROOT = pathlib.Path(__file__).resolve().parents[1]
LEVELS = ROOT / "levels"


def load_level(level_id):
    with (LEVELS / f"{level_id}.json").open(encoding="utf-8") as fh:
        return json.load(fh)


def fill_answer_matches(sentence, answer):
    pattern = r"\b" + re.escape(answer) + r"\b"
    return re.search(pattern, sentence["en"]) is not None


class LevelDataTest(unittest.TestCase):
    def test_index_counts_match_level_files(self):
        index = json.loads((LEVELS / "index.json").read_text(encoding="utf-8"))
        for entry in index:
            with self.subTest(level=entry["id"]):
                level = load_level(entry["id"])
                self.assertEqual(entry["n_listen"], len(level.get("listening", [])))
                self.assertEqual(entry["n_fill"], len(level.get("fill", [])))
                self.assertEqual(entry["n_vocab"], len(level.get("vocab", [])))

    def test_static_level_pages_show_current_counts(self):
        index = json.loads((LEVELS / "index.json").read_text(encoding="utf-8"))
        for entry in index:
            page = ROOT / "l" / f"{entry['id']}.html"
            if not page.exists():
                continue
            text = page.read_text(encoding="utf-8")
            with self.subTest(level=entry["id"]):
                self.assertIn(f"{entry['n_listen']} 題聽力", text)
                self.assertIn(f"{entry['n_fill']} 題填空", text)
                self.assertIn(f"{entry['n_vocab']} 個單字", text)
                self.assertIn(f"🎧 <b>{entry['n_listen']}</b> 聽力", text)
                self.assertIn(f"✏️ <b>{entry['n_fill']}</b> 填空", text)
                self.assertIn(f"🃏 <b>{entry['n_vocab']}</b> 單字", text)

    def test_playable_references_resolve_and_fill_answers_match(self):
        for path in LEVELS.glob("*.json"):
            if path.name == "index.json":
                continue
            level = json.loads(path.read_text(encoding="utf-8"))
            sentence_by_id = {sentence["id"]: sentence for sentence in level.get("sentences", [])}
            with self.subTest(level=level["id"]):
                self.assertEqual(list(sentence_by_id), list(range(len(sentence_by_id))))
                for item in level.get("listening", []):
                    self.assertIn(item["sid"], sentence_by_id)
                for item in level.get("fill", []):
                    self.assertIn(item["sid"], sentence_by_id)
                    self.assertTrue(
                        fill_answer_matches(sentence_by_id[item["sid"]], item["answer"]),
                        f"{level['id']} fill answer {item['answer']!r} is not in its sentence",
                    )
                for item in level.get("vocab", []):
                    sid = item.get("sid")
                    if sid is not None:
                        self.assertIn(sid, sentence_by_id)

    def test_recent_wsj_levels_do_not_include_other_story_fragments(self):
        banned = {
            "wsj-10point-20261213": [
                "Vice President JD Vance",
                "PepsiCo",
                "Harvard",
                "bitcoin",
            ],
            "wsj-10point-20261214": [
                "Group of 20 summit",
                "Cyber thieves",
                "oil prices",
            ],
            "wsj-marketsam-20261215": [
                "AI “hyperscaler,”",
                "stock futures",
                "AI-financing fears",
            ],
            "wsj-10point-20261216": [
                "silent hiring freeze",
                "American Express",
                "Centurion Card",
                "lofty status",
            ],
            "wsj-wealthadviser-20261218": [
                "personal consumption expenditures",
                "core PCE",
                "raises rates",
                "Government spending",
            ],
            "wsj-10point-20261220": [
                "Criminals have used it to breach hundreds",
            ],
            "wsj-marketsam-20261221": [
                "Christmas itself",
            ],
            "wsj-marketsam-20261222": [
                "Anthropic’s market value",
                "U.S. chip export controls",
            ],
            "wsj-marketsam-20261223": [
                "chip export curbs",
                "The White House is pushing",
                "premarket comeback",
            ],
            "wsj-marketsam-20261224": [
                "chip export controls",
                "trade truce",
                "stock futures",
            ],
            "wsj-cyber-20261224": [
                "ServiceNow",
                "Singapore",
                "GM",
                "MoneyGram",
            ],
        }
        for level_id, fragments in banned.items():
            level_text = json.dumps(load_level(level_id), ensure_ascii=False)
            with self.subTest(level=level_id):
                for fragment in fragments:
                    self.assertNotIn(fragment, level_text)


if __name__ == "__main__":
    unittest.main()
