#!/usr/bin/env python3
"""Check the Kabyle dictionary files for consistency, optionally build daily-words.json.

Verification levels:  1 = found in KabLex   2 = cross-checked (Anelmad, Amawal)   3 = reviewed by a fluent speaker.
A reviewer records level 3 by editing word-metadata.json (verificationLevel: 3, dailyEligible: true,
plus reviewedBy / reviewedOn). --build-daily then copies ONLY those words into daily-words.json.
"""
import argparse, json, sys, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "src" / "data" / "kabyle"
ALPHABET = set("abc\u010dd\u1e0de\u025bfg\u01e7h\u1e25ijklmnopqr\u1e5bs\u1e63t\u1e6duvwxyz\u1e93\u0263")

load = lambda n: json.loads((DATA / n).read_text(encoding="utf-8"))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--build-daily", action="store_true")
    a = ap.parse_args()
    valid, daily, meta = load("valid-words.json"), load("daily-words.json"), load("word-metadata.json")
    errors, warnings = [], []
    vset = set(valid)
    if len(vset) != len(valid): errors.append("valid-words.json contains duplicates")
    for w in valid:
        if w != unicodedata.normalize("NFC", w) or w != w.lower(): errors.append(f"{w!r}: not NFC/lowercase")
        if len(w) != 5 or any(c not in ALPHABET for c in w): errors.append(f"{w!r}: not exactly five Kabyle letters")
    mmap = {}
    for m in meta:
        if m["word"] in mmap: errors.append(f"{m['word']!r}: duplicate metadata")
        mmap[m["word"]] = m
        if m["word"] not in vset: errors.append(f"{m['word']!r}: metadata without valid word")
        if m.get("dailyEligible") and m.get("verificationLevel", 0) < 3:
            errors.append(f"{m['word']!r}: dailyEligible but verificationLevel < 3")
        for w in daily:
            if w not in vset:
                errors.append(f"daily {w!r}: not in valid-words.json")
    if len(set(daily)) != len(daily): errors.append("daily-words.json contains duplicates")

    if a.build_daily and not errors:
        add = sorted(w for w in vset if w not in daily)
        out = daily + add

        (DATA / "daily-words.json").write_text(
            json.dumps(out, ensure_ascii=False, indent=1) + "\n",
            encoding="utf-8"
        )

        print(f"daily-words.json: {len(daily)} kept, {len(add)} appended")
        daily = out

    levels = {n: sum(1 for m in meta if m.get("verificationLevel") == n) for n in (1, 2, 3)}
    print(f"valid={len(valid)} daily={len(daily)} metadata={len(meta)} levels={levels}")
    for w in warnings: print("WARN ", w)
    for e in errors: print("ERROR", e)
    if not daily: print("NOTE  daily-words.json is empty: the game will show its development warning until words are reviewed.")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
