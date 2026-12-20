"""Convert story/beats.json + timeline/words.json into micro-shot story/shots.json."""
import argparse
import json
import pathlib
import re

CAMS = ["push_in", "pan_left", "pan_right", "pull_out"]
SIZES = ["wide", "medium", "closeup"]


def _norm_tokens(text: str) -> list[str]:
    return re.findall(r"[0-9a-zA-ZÀ-ỹ]+", (text or "").lower())


def locate_beat_word_indices(beats: list[dict], words: list[dict]) -> list[int]:
    """Find monotonic start word index for each beat's from_text inside words.json."""
    w_norms = [_norm_tokens(w.get("word", "")) for w in words]
    w_flat = [tok[0] if tok else "" for tok in w_norms]
    starts = []
    cursor = 0
    for idx, beat in enumerate(beats):
        if idx == 0:
            starts.append(0)
            continue
        needle = _norm_tokens(beat.get("from_text", ""))
        hit = None
        if needle:
            nlen = len(needle)
            for pos in range(cursor, len(w_flat) - nlen + 1):
                if w_flat[pos : pos + nlen] == needle:
                    hit = pos
                    break
        if hit is None:
            # Fallback proportional position if beat phrase was edited slightly
            hit = min(len(words) - 1, max(cursor, int(idx * len(words) / max(1, len(beats)))))
        starts.append(hit)
        cursor = min(len(words) - 1, hit + 1)
    return starts


def split_word_span_into_microshots(span_words: list[dict], target_dur: float = 3.2) -> list[list[dict]]:
    """Split a beat's word list into 2–4s micro-shots preferring punctuation boundaries."""
    if not span_words:
        return []
    chunks: list[list[dict]] = []
    cur: list[dict] = []
    for i, w in enumerate(span_words):
        cur.append(w)
        dur = float(cur[-1]["end"]) - float(cur[0]["start"])
        raw = str(w.get("word", "")).strip()
        is_punct = raw.endswith((".", "!", "?", "…", ",", ";", ":"))
        remaining = len(span_words) - 1 - i
        if (is_punct and dur >= 2.0 and remaining >= 3) or (dur >= 4.0 and remaining >= 3):
            chunks.append(cur)
            cur = []
    if cur:
        if chunks and (float(cur[-1]["end"]) - float(cur[0]["start"])) < 1.3:
            chunks[-1].extend(cur)
        else:
            chunks.append(cur)
    return chunks


def build_shots_from_beats(beats: list[dict], words: list[dict]) -> list[dict]:
    if not beats or not words:
        return []
    starts = locate_beat_word_indices(beats, words)
    shots: list[dict] = []
    shot_num = 1
    prev_size = None

    for b_idx, beat in enumerate(beats):
        s_wi = starts[b_idx]
        e_wi = starts[b_idx + 1] if b_idx + 1 < len(beats) else len(words)
        if e_wi <= s_wi:
            continue
        span = words[s_wi:e_wi]
        micro_chunks = split_word_span_into_microshots(span)
        base_cast = beat.get("cast") or [{"id": "HOST", "x": 0.5, "y": 0.72, "expr": "neutral", "speaking": True}]
        base_do = beat.get("do") or {"type": "walk_talk", "who": [base_cast[0]["id"]]}
        base_media = beat.get("media")
        base_overlays = beat.get("overlays")

        for m_idx, chunk in enumerate(micro_chunks):
            st = float(chunk[0]["start"])
            en = float(chunk[-1]["end"])
            text = " ".join(str(w.get("word", "")) for w in chunk).strip()

            # Rotate size wide -> medium -> closeup cleanly, never 3 identical or 2 consecutive identical
            size_cand = SIZES[(b_idx + m_idx) % len(SIZES)]
            if size_cand == prev_size:
                size_cand = SIZES[(b_idx + m_idx + 1) % len(SIZES)]
            prev_size = size_cand

            # In closeup portrait mode, keep 1 speaking character centered at 0.5 for >= 260px face width
            shot_cast = [dict(c) for c in base_cast[:2]]
            if size_cand == "closeup":
                lead_src = base_cast[(b_idx + m_idx) % len(base_cast)] if len(base_cast) > 1 else base_cast[0]
                lead = dict(lead_src)
                lead["x"] = 0.5
                lead["speaking"] = True
                shot_cast = [lead]
            elif len(shot_cast) == 2 and m_idx % 2 == 1:
                # Alternate speaker/focus subtle expression variation within beat
                shot_cast[0]["speaking"] = (m_idx % 2 == 0)
                shot_cast[1]["speaking"] = not shot_cast[0]["speaking"]

            cam = CAMS[(b_idx * 3 + m_idx) % len(CAMS)]
            # Vary secondary action inside multi-shot beats so no staging repeats > 8x across 20m film
            ALT_BY_ACTION = {
                "present_keynote": ["present_keynote", "point_chart", "walk_talk", "sit_table", "type_laptop"],
                "debate": ["debate", "point_chart", "shock_freeze", "walk_talk", "sit_table"],
                "point_chart": ["point_chart", "present_keynote", "type_laptop", "walk_talk", "sit_table"],
                "walk_talk": ["walk_talk", "present_keynote", "point_chart", "type_laptop", "sit_table"],
                "sit_table": ["sit_table", "type_laptop", "debate", "point_chart", "walk_talk"],
                "shock_freeze": ["shock_freeze", "debate", "point_chart", "sit_table", "walk_talk"],
                "type_laptop": ["type_laptop", "point_chart", "sit_table", "walk_talk", "present_keynote"],
                "handshake": ["handshake", "present_keynote", "walk_talk", "point_chart", "sit_table"],
                "sign_contract": ["sign_contract", "sit_table", "handshake", "point_chart", "type_laptop"],
                "wash_dishes": ["wash_dishes", "walk_talk", "present_keynote", "point_chart", "sit_table"],
            }
            act_pool = ALT_BY_ACTION.get(base_do.get("type", "walk_talk"), [base_do.get("type", "walk_talk")])
            shot_do = dict(base_do)
            if len(shot_cast) == 1 and shot_cast[0].get("id") == "HOST":
                host_pool = ["present_keynote", "point_chart", "walk_talk", "type_laptop", "sit_table", "debate", "shock_freeze"]
                shot_do["type"] = host_pool[(shot_num - 1) % len(host_pool)]
            elif m_idx > 0:
                shot_do["type"] = act_pool[(b_idx + m_idx) % len(act_pool)]
            shot = {
                "id": f"s{shot_num:03d}",
                "beat_id": beat.get("id", f"b{b_idx+1:02d}"),
                "start": round(st, 3),
                "end": round(en, 3),
                "text": text,
                "set": beat.get("set", "ray_editorial_desk"),
                "size": size_cand,
                "cam": cam,
                "cut": "dissolve" if m_idx == 0 and b_idx > 0 else "cut",
                "cast": shot_cast,
                "do": shot_do,
            }

            # Attach media only on selected micro-shots so >= 60% of shots feature 2D cast clearly
            # Never show full-bleed cutaway in portrait closeup or back-to-back >8s
            if base_media and m_idx % 2 == 1 and size_cand != "closeup":
                m_copy = dict(base_media)
                if m_copy.get("mode") == "cutaway":
                    m_copy.setdefault("hostPip", "bottom-right")
                shot["media"] = m_copy

            if base_overlays and m_idx == 0:
                shot["overlays"] = base_overlays

            shots.append(shot)
            shot_num += 1

    # Ensure strictly contiguous timestamps matching audio end
    for i in range(len(shots) - 1):
        shots[i]["end"] = shots[i + 1]["start"]
    if shots:
        shots[0]["start"] = 0.0
    return shots


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", required=True)
    args = ap.parse_args()
    p = pathlib.Path(args.project)
    beats = json.loads((p / "story" / "beats.json").read_text(encoding="utf-8"))
    words = json.loads((p / "timeline" / "words.json").read_text(encoding="utf-8"))
    shots = build_shots_from_beats(beats, words)
    (p / "story" / "shots.json").write_text(json.dumps(shots, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"BEATS_TO_SHOTS: {len(beats)} beats -> {len(shots)} micro-shots")


if __name__ == "__main__":
    main()
