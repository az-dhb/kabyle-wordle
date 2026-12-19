
from datasets import load_dataset
import json
import unicodedata

print("Loading KabLex...")

dataset = load_dataset(
    "agbalu/KabLex",
    "lexicon",
    split="train"
)

words = {}

for entry in dataset:
    form = entry.get("form", "")

    # Handle alternative spellings
    for word in form.replace(";", "/").split("/"):
        word = unicodedata.normalize(
            "NFC", word.strip().lower()
        )

        # Only individual alphabetic words
        if len(word) != 5:
            continue

        if not word.isalpha():
            continue

        words[word] = {
            "word": word,
            "source": entry.get("source", ""),
            "glosses": entry.get("glosses", []),
            "verified": False
        }

result = list(words.values())

with open(
    "src/data/kabyle/candidates.json",
    "w",
    encoding="utf-8"
) as file:
    json.dump(result, file, ensure_ascii=False, indent=2)

print("Extraction completed!")
print("Five-letter candidates:", len(result))
