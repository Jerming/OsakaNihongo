#!/usr/bin/env python3
"""Check unique keys, references and review highlights, emit an offline data file."""
import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def load(key):
    return json.loads((ROOT / "content" / (key + ".json")).read_text(encoding="utf-8"))


RUBY = re.compile(r"\{([一-鿿々〇〆0-9０-９]+)\|([ぁ-ゖー]+)\}")


def annotations(lines, originals):
    """Match on the complete source text so an edit never shifts a reading to another line."""
    by_text = {}
    for marked in lines:
        base = RUBY.sub(r"\1", marked)
        assert base != marked and base in originals, marked
        assert not re.search(r"[{}|]", base), marked
        assert by_text.setdefault(base, marked) == marked, base
    return by_text


def bundle():
    items = []
    ids = set()
    for prefix, book in zip("bmak", ["basics", "middle", "advanced", "business"]):
        cards = load(book)
        for card in cards:
            k = card["id"]
            assert re.fullmatch(prefix + r"\d{3}(?:plus|-\d{2})?", k) and k not in ids, k
            ids.add(k)
            assert card["title"].strip() and card["zh"].strip() and card["lines"], k
            assert all(len(change) == 3 and all(isinstance(t, str) and t for t in change)
                       for change in card["fixes"]), k
            assert all(url.startswith("https://") for url in card.get("sources", [])), k
            for text in card["lines"]:
                clean = re.sub(r"【[^【】]+】", "", text)
                assert text.strip() and not re.search(r"【|】|</?\w+\b[^>]*>|&nbsp;", clean), (k, text)
            assert any("【" in line for line in card["lines"]), k
        items.extend(cards)
        print(book, len(cards), "notes,", sum(len(card["fixes"]) for card in cards), "edits")
    # All the original numbered entries and their insertions must remain reachable.
    for code, n in [("m", 177), ("a", 139)]:
        assert {f"{code}{i:03}" for i in range(1, n+1)} <= ids
    assert {f"m{i:03}plus" for i in (23, 42, 49, 167)} <= ids
    comparisons = load("comparisons")
    assert all(q["topic"] and isinstance(q["middle"], list) and isinstance(q["advanced"], list)
               for q in comparisons)
    links = load("links")
    assert len(comparisons) == len(links) == 42
    for group, link in zip(comparisons, links):
        assert group["topic"] == link["topic"]
        for level in ("middle", "advanced"):
            assert len(group[level]) == len(link[level])
            assert all(set(entry) <= ids for entry in link[level])
        group["links"] = link
    readings = load("furigana")
    labels = {n["title"] for n in items}
    for group in comparisons:
        labels.update([group["topic"], *group["middle"], *group["advanced"]])
    headings = annotations(readings.pop("headings"), labels)
    assert not set(readings) - ids
    for n in items:
        versions = annotations(readings.get(n["id"], []), n["lines"])
        n["lines"] = [versions.get(line, line) for line in n["lines"]]
    print(len(items), "notes,", len(comparisons), "comparisons,",
          sum(len(n["fixes"]) for n in items), "edits,",
          sum("【" in t for n in items for t in n["lines"]), "highlighted lines")
    return "window.NOTEBOOK=" + json.dumps(dict(items=items, comparisons=comparisons, headings=headings),
                                             ensure_ascii=False, separators=(",", ":")).replace("</", r"<\/") + ";\n"


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    result = bundle()
    target = ROOT / "web/data.js"
    if args.check:
        assert target.read_text(encoding="utf-8") == result, "rebuild web/data.js"
    else:
        target.write_text(result, encoding="utf-8")
