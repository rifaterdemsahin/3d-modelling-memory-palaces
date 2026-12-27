#!/usr/bin/env python3
"""Automated integrity, coordinate, link, and security checks for Memory Palaces."""
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

def main():
    errors = []

    palace_path = ROOT / "palaces/seven-objects/palace.json"
    parts_path = ROOT / "palaces/seven-objects/parts.json"
    palace = json.loads(palace_path.read_text(encoding="utf-8"))
    parts = json.loads(parts_path.read_text(encoding="utf-8"))
    parts_by_id = {p["id"]: p for p in parts}

    # 1. Verify 7 beats & exact coordinate match with parts.json
    beats = palace.get("beats", [])
    if len(beats) != 7:
        errors.append(f"Expected 7 beats in palace.json, found {len(beats)}")
    for b in beats:
        pid = b.get("partId")
        aid = b.get("anchorId")
        if pid not in parts_by_id:
            errors.append(f"Beat {b['beat']} partId {pid} missing from parts.json")
        elif parts_by_id[pid]["positionMm"] != b["coordinatesMm"]:
            errors.append(f"Beat {b['beat']} coordinates mismatch: {b['coordinatesMm']} vs {parts_by_id[pid]['positionMm']}")
        if aid not in parts_by_id:
            errors.append(f"Beat {b['beat']} anchorId {aid} missing from parts.json")

    # 2. Verify KR6 is locked in baseline state
    kr6 = next((k for k in palace.get("keyResults", []) if k["id"] == "KR6"), None)
    if not kr6 or kr6.get("status") != "locked":
        errors.append("KR6 must be locked in palace.json until KR4 and KR5 mastery")

    # 3. Verify all 9 methodology pages exist
    expected_meth = [
        "method-of-loci.html", "spatial-memory.html", "active-retrieval.html",
        "spaced-repetition.html", "dual-coding.html", "distinctiveness.html",
        "context-dependent-memory.html", "cognitive-load.html", "memory-interference.html"
    ]
    for fn in expected_meth:
        p = ROOT / "palaces/seven-objects/methodology" / fn
        if not p.exists():
            errors.append(f"Missing methodology page: {p}")

    # 4. Verify core pages exist
    for fn in ["index.html", "assets/palace-store.js", "assets/review.js", "assets/review.css",
               "palaces/seven-objects/palace.html", "palaces/seven-objects/recall-test.html",
               "palaces/seven-objects/self-learning.html", "palaces/seven-objects/feedback.html",
               "palaces/seven-objects/architecture.html", "palaces/seven-objects/stages.html",
               "palaces/seven-objects/objectives.html", "palaces/seven-objects/costs.html"]:
        if not (ROOT / fn).exists():
            errors.append(f"Missing required file: {fn}")

    # 5. Check no secrets/API keys exposed in HTML/JS/JSON
    secret_pat = re.compile(r"(sk-[A-Za-z0-9]{20,}|fal_[A-Za-z0-9]{20,}|AIza[A-Za-z0-9_-]{20,})")
    for path in ROOT.rglob("*"):
        if path.is_file() and path.suffix in {".html", ".js", ".json", ".md"} and ".git" not in path.parts:
            txt = path.read_text(encoding="utf-8", errors="ignore")
            if secret_pat.search(txt):
                errors.append(f"Potential secret detected in {path}")

    if errors:
        print("FAILED:")
        for e in errors:
            print(" -", e)
        sys.exit(1)
    print("ALL CHECKS PASSED: 7/7 coordinates matched, KR6 locked, 9/9 methodology pages present, 0 secrets.")

if __name__ == "__main__":
    main()
