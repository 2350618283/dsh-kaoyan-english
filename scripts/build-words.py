"""Build the compact, tiered 考研英语 vocabulary used by the plugin.

Usage:
    python scripts/build-words.py [path/to/ecdict.csv] [path/to/data/words.json]

Source: ECDICT (https://github.com/skywind3000/ECDICT), MIT License.
Only words tagged 考研 / 高考 / 中考 are considered. The output keeps a
learner-facing subset of Chinese senses and sorts words into three tiers.
"""
from __future__ import annotations

import csv
import json
import re
import sys
from collections import Counter
from pathlib import Path

CSV_PATH = Path(sys.argv[1] if len(sys.argv) > 1 else ".cache/ecdict.csv")
OUT_PATH = Path(sys.argv[2] if len(sys.argv) > 2 else "data/words.json")
SENSE_OVERRIDES_PATH = Path(__file__).with_name("sense-overrides.json")
SENSE_OVERRIDES = json.loads(SENSE_OVERRIDES_PATH.read_text(encoding="utf-8")) if SENSE_OVERRIDES_PATH.exists() else {}
TIER_ORDER = {"foundation": 0, "core": 1, "extended": 2}
TIERS = ("foundation", "core", "extended")

csv.field_size_limit(10_000_000)


def to_freq(row: dict[str, str]) -> int | None:
    try:
        n = int(row.get("frq") or 0)
    except ValueError:
        return None
    return n if n > 0 else None


def clean_meanings(raw: str) -> list[str]:
    text = (raw or "").replace("\\r\\n", "\n").replace("\\n", "\n")
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    lines = [re.sub(r"\s+", " ", line).strip() for line in text.split("\n")]
    lines = [line for line in lines if line]
    general = [line for line in lines if not line.startswith("[")]
    if general:
        lines = general
    cleaned: list[str] = []
    for line in lines:
        line = re.sub(r"^\[[^\]]+\]\s*", "", line).strip()
        if line and line not in cleaned:
            cleaned.append(line)
    return cleaned[:3]


def include_row(tags: set[str], freq: int | None) -> bool:
    f = freq if freq is not None else 10**9
    if "ky" in tags:
        return True
    if "gk" in tags and f <= 1600:
        return True
    if "zk" in tags and f <= 2500:
        return True
    return False


def tier_of(tags: set[str], freq: int | None) -> str:
    f = freq if freq is not None else 10**9
    if f <= 1500 or ("zk" in tags and f <= 2500):
        return "foundation"
    if "ky" in tags and f <= 4500:
        return "core"
    return "extended"


def main() -> None:
    rows: dict[str, dict] = {}
    skipped = Counter()
    with CSV_PATH.open(encoding="utf-8", newline="") as f:
        for row in csv.DictReader(f):
            word = (row.get("word") or "").strip()
            low = word.lower()
            tags = set((row.get("tag") or "").split())
            if not word or not re.fullmatch(r"[A-Za-z][A-Za-z'-]+", word):
                skipped["shape"] += 1
                continue
            freq = to_freq(row)
            if not include_row(tags, freq):
                skipped["tag-freq"] += 1
                continue
            meanings = clean_meanings(row.get("translation", ""))
            # Hand-curated exam-first senses for high-frequency function and
            # polysemous words whose ECDICT lines are ordered poorly or miss a
            # modal/auxiliary sense entirely.
            if low in SENSE_OVERRIDES:
                meanings = list(SENSE_OVERRIDES[low])
            if not meanings:
                skipped["no-meaning"] += 1
                continue
            if len(meanings) == 1 and "人名" in meanings[0]:
                skipped["person-name"] += 1
                continue
            tier = tier_of(tags, freq)
            keep_tags = [t for t in ("ky", "gk", "zk", "cet4", "cet6", "toefl", "ielts", "gre") if t in tags]
            prev = rows.get(low)
            if prev is not None:
                # Prefer the 考研-tagged, better populated entry for a duplicate spelling.
                score = ("ky" in tags, len(meanings), tier == "foundation")
                prev_score = ("ky" in prev["tags"], len(prev["meanings"]), prev["tier"] == "foundation")
                if score <= prev_score:
                    skipped["duplicate"] += 1
                    continue
            rows[low] = {
                "word": low,
                "phonetic": re.sub(r"\s+", " ", (row.get("phonetic") or "").strip()),
                "meanings": meanings,
                "tier": tier,
                "freq": freq,
                "tags": keep_tags,
                "forms": (row.get("exchange") or "").strip(),
            }

    words = sorted(
        rows.values(),
        key=lambda w: (TIER_ORDER[w["tier"]], w["freq"] if w["freq"] is not None else 10**9, w["word"]),
    )
    counts = Counter(w["tier"] for w in words)
    payload = {
        "meta": {
            "schema": 1,
            "source": "ECDICT",
            "sourceUrl": "https://github.com/skywind3000/ECDICT",
            "license": "MIT",
            "scope": "words tagged 考研(ky), plus high-frequency 高考/中考 foundation words",
            "senseOverrides": len([w for w in words if w["word"] in SENSE_OVERRIDES]),
            "total": len(words),
            "tiers": {t: counts.get(t, 0) for t in TIERS},
            "tierOrder": list(TIERS),
        },
        "words": words,
    }
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    with OUT_PATH.open("w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, separators=(",", ":"))
    print("included:", len(words), "tiers:", dict(counts))
    print("skipped:", dict(skipped))
    print("wrote", OUT_PATH, OUT_PATH.stat().st_size, "bytes")
    for tier in TIERS:
        sample = [w["word"] for w in words if w["tier"] == tier][:8]
        print(tier, sample)


if __name__ == "__main__":
    main()
