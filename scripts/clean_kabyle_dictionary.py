#!/usr/bin/env python3
"""Stage 2: clean src/data/kabyle/candidates.json (KabLex extract) into game dictionaries.

Never modifies candidates.json. Writes:
  src/data/kabyle/valid-words.json     accepted guesses (every candidate that passes the filters)
  src/data/kabyle/word-metadata.json   one record per accepted word (verificationLevel 1 only)
  scripts/out/daily-review-queue.json  words worth showing to a fluent reviewer (NOT answers)
  scripts/out/cleaning-report.json     what was kept / rejected and why

daily-words.json is never written here: daily answers need human review (level 3).
Run:  python scripts/clean_kabyle_dictionary.py [--dry-run] [--word-key K --pos-key K --gloss-key K]
"""
import argparse, json, re, sys, unicodedata
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "src" / "data" / "kabyle"
# a-z plus: c-caron, d-dot, epsilon-latin (E), g-caron, h-dot, r-dot, s-dot, t-dot, z-dot, gamma-latin (G)
ALPHABET = set("abc\u010dd\u1e0de\u025bfg\u01e7h\u1e25ijklmnopqr\u1e5bs\u1e63t\u1e6duvwxyz\u1e93\u0263")
WORD_KEYS = ("word", "lemma", "form", "headword", "entry", "lexeme", "kabyle", "lex", "text", "name")
POS_KEYS = ("pos", "category", "grammaticalCategory", "partOfSpeech", "part_of_speech", "gram", "type")
GLOSS_KEYS = ("gloss", "glosses", "meaning", "meanings", "definition", "translation", "translations", "sense", "senses", "fr", "en")
SOURCE_KEYS = ("source", "sources")
VARIANT_KEYS = ("variants", "variant", "alternatives", "alt", "orthographicVariants")


def norm(s):
    s = unicodedata.normalize("NFC", str(s)).strip().lower()
    s = s.replace("\u03b5", "\u025b").replace("\u03b3", "\u0263")  # Greek look-alikes -> Latin letters
    return unicodedata.normalize("NFC", s)


def as_list(v):
    if v is None or v == "":
        return []
    if isinstance(v, (list, tuple)):
        out = []
        for x in v:
            out.extend(as_list(x))
        return out
    if isinstance(v, dict):
        return as_list(list(v.values()))
    return [str(v).strip()]


def pos_class(pos):
    p = " ".join(pos).lower()
    if re.search(r"proper|\bnp\b|nprop|toponym|anthroponym|\bname\b", p): return "proper"
    if re.search(r"abbr|acron", p): return "abbreviation"
    if re.search(r"pref|suff|affix|infix", p): return "affix"
    if re.search(r"prep|conj|pron|partic|interj|deter|\bprt\b|\bpart\b", p): return "function"
    if re.search(r"adv", p): return "adverb"
    if re.search(r"adj", p): return "adjective"
    if re.search(r"\bv\b|verb", p): return "verb"
    if re.search(r"\bn\b|\bnm\b|\bnf\b|noun|nom", p): return "noun"
    return "unknown"


def entries(data):
    if isinstance(data, dict):
        for k in ("entries", "words", "candidates", "data", "items"):
            if isinstance(data.get(k), (list, dict)):
                return entries(data[k])
        return [(k, v) for k, v in data.items()]  # word -> info
    return [(None, x) for x in data]


def pick(d, keys, override=None):
    for k in ([override] if override else []) + list(keys):
        if k in d and d[k] not in (None, "", []):
            return d[k]
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--input", default=str(DATA / "candidates.json"))
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--word-key"); ap.add_argument("--pos-key"); ap.add_argument("--gloss-key")
    a = ap.parse_args()

    src = Path(a.input)
    if not src.exists():
        sys.exit(f"Missing {src}")
    data = json.loads(src.read_text(encoding="utf-8"))
    rows = entries(data)
    keycount = Counter()
    for _, v in rows:
        if isinstance(v, dict): keycount.update(v.keys())
    print(f"Loaded {len(rows)} raw entries. Fields seen: {dict(keycount) or '(plain strings)'}")

    rejected, merged = Counter(), {}
    for key, item in rows:
        if isinstance(item, dict):
            raw = key if key is not None else pick(item, WORD_KEYS, a.word_key)
            info = item
        else:
            raw, info = (key if key is not None else item), {}
        if raw is None or str(raw).strip() == "":
            rejected["empty_or_no_word_field"] += 1; continue
        raw = str(raw).strip()
        w = norm(raw)
        if re.search(r"\s", w): rejected["contains_space"] += 1; continue
        if any(unicodedata.combining(c) for c in w): rejected["unrecognised_combining_mark"] += 1; continue
        if any(c not in ALPHABET for c in w): rejected["invalid_character_or_punctuation"] += 1; continue
        if len(w) != 5: rejected["not_five_letters"] += 1; continue
        m = merged.setdefault(w, {"pos": set(), "gloss": [], "source": set(), "variants": set(), "capitalized": False, "count": 0})
        m["count"] += 1
        m["capitalized"] |= raw[:1].isupper()
        m["pos"].update(as_list(pick(info, POS_KEYS, a.pos_key)))
        for g in as_list(pick(info, GLOSS_KEYS, a.gloss_key)):
            if g not in m["gloss"]: m["gloss"].append(g)
        m["source"].update(as_list(pick(info, SOURCE_KEYS)) or ["KabLex"])
        m["variants"].update(norm(v) for v in as_list(pick(info, VARIANT_KEYS)))
    if rows and not merged and rejected["empty_or_no_word_field"] == len(rows):
        sys.exit("No word field found. Re-run with --word-key <field name>.")

    # Heuristic only: words that differ just by diacritics may be spelling variants (or unrelated words).
    folds = defaultdict(list)
    for w in merged:
        folds["".join(c for c in unicodedata.normalize("NFD", w) if not unicodedata.combining(c))].append(w)

    words = sorted(merged)
    meta, queue = [], []
    for w in words:
        m = merged[w]
        cls = pos_class(sorted(m["pos"]))
        similar = sorted(x for x in folds["".join(c for c in unicodedata.normalize("NFD", w) if not unicodedata.combining(c))] if x != w)
        flags = [f for f, on in (("capitalized_in_source", m["capitalized"]), ("duplicate_entries_merged", m["count"] > 1)) if on]
        meta.append({
            "word": w, "meaning": "; ".join(m["gloss"]) or None, "meaningStatus": "unverified",
            "language": "Kabyle", "orthography": "Latin", "source": sorted(m["source"]),
            "pos": sorted(m["pos"]), "posClass": cls,
            "sourceVariants": sorted(m["variants"]), "similarSpellings": similar, "flags": flags,
            "verificationLevel": 1, "dailyEligible": False,
        })
        if cls in ("noun", "verb", "adjective") and m["gloss"] and not m["capitalized"] and not similar:
            queue.append({"word": w, "pos": cls, "meaning": meta[-1]["meaning"], "source": meta[-1]["source"]})

    report = {"rawEntries": len(rows), "accepted": len(words), "rejected": dict(rejected),
              "byPosClass": dict(Counter(x["posClass"] for x in meta)), "reviewQueue": len(queue)}
    print(json.dumps(report, indent=2, ensure_ascii=False))
    if a.dry_run:
        return
    (ROOT / "scripts" / "out").mkdir(exist_ok=True)
    dump = lambda p, o: p.write_text(json.dumps(o, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    dump(DATA / "valid-words.json", words)
    dump(DATA / "word-metadata.json", meta)
    dump(ROOT / "scripts" / "out" / "daily-review-queue.json", queue)
    dump(ROOT / "scripts" / "out" / "cleaning-report.json", report)
    print("Wrote valid-words.json, word-metadata.json and scripts/out/*. daily-words.json was NOT touched.")


if __name__ == "__main__":
    main()
