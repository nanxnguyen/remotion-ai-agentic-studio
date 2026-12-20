#!/usr/bin/env python3
"""Deterministic linter for viral-value-script (timing, hook, AI tells, TTS & YPP flags)."""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

THROAT_CLEARING = [
    r"xin\s+chào\s+các\s+bạn",
    r"chào\s+mừng\s+(các\s+bạn|mọi\s+người)",
    r"hôm\s+nay\s+(mình|tôi|chúng\s+ta)\s+sẽ",
    r"trong\s+video\s+(hôm\s+nay|này)",
    r"đừng\s+quên\s+(like|đăng\s+ký|subscribe)",
    r"trước\s+khi\s+bắt\s+đầu",
    r"welcome\s+back\s+to\s+(my|our)\s+channel",
    r"hey\s+guys",
    r"in\s+today'?s\s+video",
    r"before\s+we\s+get\s+started",
]

AI_TELLS = [
    r"không\s+chỉ\b.{1,40}\bmà\s+còn\b",
    r"hãy\s+cùng\s+(khám\s+phá|tìm\s+hiểu|đi\s+sâu)",
    r"trong\s+thế\s+giới\s+(ngày\s+nay|hiện\s+đại)",
    r"tóm\s+lại\s+rằng",
    r"bài\s+học\s+rút\s+ra\s+là",
    r"\bdelve\s+into\b",
    r"\bin\s+today'?s\s+fast[- ]paced\b",
    r"\bgame[- ]changer\b",
    r"\bit'?s\s+not\s+just\b.{1,40}\bit'?s\b",
]

YPP_RED_FLAGS = [
    r"\btự\s+tử\b",
    r"\bcách\s+tự\s+hại\b",
    r"\bchém\s+giết\s+đẫm\s+máu\b",
    r"\bmáu\s+me\s+be\s+bét\b",
    r"\bcam\s+kết\s+(triệu\s+view|làm\s+giàu|chữa\s+khỏi\s+100%)\b",
    r"\bguaranteed\s+(million\s+views|cure|profit)\b",
    r"\bhow\s+to\s+kill\s+yourself\b",
]

STAGE_LEAK_RE = re.compile(r"(\[[^\]]+\]|^\s*#{1,6}\s+|\*\*[^*]+\*\*)")
NUMBER_TOKEN_RE = re.compile(r"\b\d+[.,]?\d*\b")


def tokenize(text: str) -> list[str]:
    return re.findall(r"[^\W_]+", text, flags=re.UNICODE)


def lint_script(text: str, fmt: str, lang: str) -> dict:
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    words = tokenize(text)
    word_count = len(words)
    # Vietnamese natural spoken pace ~2.65 words/sec; English ~2.55 words/sec
    wps = 2.65 if lang == "vi" else 2.55
    est_seconds = round(word_count / wps, 1)

    first_line = lines[0] if lines else ""
    first_line_words = len(tokenize(first_line))
    opening_window = " ".join(lines[:3]).lower()

    blockers: list[str] = []
    warnings: list[str] = []

    if word_count == 0:
        blockers.append("Empty script text.")

    # Format duration checks
    if fmt == "short":
        if est_seconds > 58:
            blockers.append(f"Short estimated duration {est_seconds}s exceeds 58s ceiling (target <= 45-55s).")
        elif est_seconds > 48:
            warnings.append(f"Short estimated duration {est_seconds}s is close to 45s target; consider tightening.")
        elif est_seconds < 18:
            warnings.append(f"Short estimated duration {est_seconds}s is very short (< 18s).")
    else:
        if est_seconds < 120:
            warnings.append(f"Longform estimated duration {est_seconds}s (< 2 min).")

    # Hook checks
    if first_line_words > 18:
        warnings.append(f"Opening line has {first_line_words} words (target <= 14 words for 0-3s punch).")
    for pat in THROAT_CLEARING:
        if re.search(pat, opening_window, flags=re.IGNORECASE):
            blockers.append(f"Throat-clearing / intro filler detected in opening lines (pattern: '{pat}').")

    # AI tells
    full_lower = text.lower()
    ai_hits = []
    for pat in AI_TELLS:
        if re.search(pat, full_lower, flags=re.IGNORECASE):
            ai_hits.append(pat)
    if ai_hits:
        warnings.append(f"AI-cliché phrasing detected ({len(ai_hits)} pattern(s)): {', '.join(ai_hits[:3])}")

    em_dash_count = text.count("—")
    if em_dash_count >= 6:
        warnings.append(f"Heavy em-dash usage ({em_dash_count} '—'); run humanize pass for natural speech.")

    # YPP safety scan
    for pat in YPP_RED_FLAGS:
        if re.search(pat, full_lower, flags=re.IGNORECASE):
            blockers.append(f"YPP / Advertiser-Friendly red flag matched: '{pat}'.")

    # Stage direction / markdown leaks in narration.txt
    stage_lines = [i + 1 for i, ln in enumerate(lines) if STAGE_LEAK_RE.search(ln)]
    if stage_lines:
        warnings.append(f"Stage/markdown markers found on {len(stage_lines)} line(s) (e.g. L{stage_lines[:5]}). Strip before Vbee TTS.")

    # Digits check (Vietnamese TTS clarity)
    if lang == "vi":
        num_tokens = NUMBER_TOKEN_RE.findall(text)
        if len(num_tokens) > 8:
            warnings.append(f"Found {len(num_tokens)} numeric tokens (e.g. {num_tokens[:5]}); consider spelling out critical numbers for Vbee TTS.")

    status = "PASS" if not blockers else "FAIL"
    return {
        "status": status,
        "format": fmt,
        "lang": lang,
        "lines": len(lines),
        "words": word_count,
        "est_seconds": est_seconds,
        "est_mmss": f"{int(est_seconds // 60):02d}:{int(est_seconds % 60):02d}",
        "first_line_words": first_line_words,
        "blockers": blockers,
        "warnings": warnings,
    }


def main() -> int:
    ap = argparse.ArgumentParser(description="Lint a narration/script file for viral-value-script v1.")
    ap.add_argument("--file", required=True, help="Path to narration.txt or script text file")
    ap.add_argument("--format", choices=["short", "longform"], default="short")
    ap.add_argument("--lang", choices=["vi", "en"], default="vi")
    ap.add_argument("--json", action="store_true", dest="as_json", help="Print JSON output")
    args = ap.parse_args()

    p = Path(args.file)
    if not p.exists():
        print(f"ERROR: file not found: {p}", file=sys.stderr)
        return 2

    res = lint_script(p.read_text(encoding="utf-8"), args.format, args.lang)
    if args.as_json:
        print(json.dumps(res, ensure_ascii=False, indent=2))
    else:
        print(f"[{res['status']}] {p.name} ({res['format']}/{res['lang']}) — {res['words']} words, ~{res['est_seconds']}s ({res['est_mmss']}), opening={res['first_line_words']}w")
        for b in res["blockers"]:
            print(f"  BLOCKER: {b}")
        for w in res["warnings"]:
            print(f"  WARN:    {w}")
        if not res["blockers"] and not res["warnings"]:
            print("  Clean! 0 blockers, 0 warnings.")
    return 0 if res["status"] == "PASS" else 1


if __name__ == "__main__":
    raise SystemExit(main())
