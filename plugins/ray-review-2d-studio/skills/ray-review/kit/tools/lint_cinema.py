"""Hard pre-render QA gate for Ray Review 2D Cinema Studio (acting, YPP set diversity, numbers, media licenses, safe areas)."""
import argparse
import collections
import json
import pathlib
import re
import sys

ALLOWED_LICENSES = {
    "Public Domain", "Public domain", "CC0",
    "CC BY", "CC BY 2.0", "CC BY 3.0", "CC BY 4.0",
    "CC BY-SA", "CC BY-SA 2.0", "CC BY-SA 3.0", "CC BY-SA 4.0",
    "User Owned",
}
# Keep in sync with CAM_ALIASES in engine/camera-cinema.js
CAM_MODES = {"push", "push_in", "pull", "pull_out", "pan", "pan_left", "pan_right", "punch", "punch_in", "shake"}
MAX_CLONES = 8        # same staging (cast + action + photo) allowed at most this many times per video
MAX_LABEL_REPEAT = 6  # same media caption / overlay title at most this many times


def visual_signature(sh: dict) -> str:
    """Everything the viewer sees except words and timing."""
    return json.dumps({k: v for k, v in sh.items() if k not in ("id", "start", "end", "text")}, sort_keys=True, ensure_ascii=False)


def staging_signature(sh: dict) -> str:
    """Who is on screen, doing what, over which photo. Rotating set/size/cam does not make a new shot."""
    return json.dumps([sorted(c.get("id", "") for c in sh.get("cast") or []), sh.get("do"), (sh.get("media") or {}).get("src")], sort_keys=True, ensure_ascii=False)


ACTION_VERBS = ("rửa bát", "tranh cãi", "chạy", "đánh", "thuyết trình", "ký hợp đồng", "gõ máy", "bắt tay")

VN_NUMBER_HINTS = {
    "1": ("một", "1"),
    "1000": ("nghìn", "ngàn", "1.000", "1,000", "1000"),
    "100": ("trăm", "100"),
    "30": ("ba mươi", "30"),
    "1993": ("một chín chín ba", "1993"),
}


def parse_sources_md(sources_path: pathlib.Path) -> dict[str, str]:
    mapping: dict[str, str] = {}
    if not sources_path.exists():
        return mapping
    for line in sources_path.read_text(encoding="utf-8").splitlines():
        if not line.strip().startswith("|"):
            continue
        cols = [c.strip().strip("`") for c in line.strip().strip("|").split("|")]
        if len(cols) >= 2 and cols[0] != "File" and not cols[0].startswith("---"):
            mapping[cols[0]] = cols[1]
    return mapping


def number_grounded_in_script(val_str: str, script_low: str) -> bool:
    clean = re.sub(r"[^0-9]", "", str(val_str))
    if not clean:
        return True
    if str(val_str).lower() in script_low or clean in script_low:
        return True
    for hint in VN_NUMBER_HINTS.get(clean, ()):
        if hint in script_low:
            return True
    return False


def extract_registered_ids(js_path: pathlib.Path, fn_name: str) -> set[str]:
    if not js_path.exists():
        return set()
    txt = js_path.read_text(encoding="utf-8")
    return set(re.findall(rf"{fn_name}\(\s*['\"]([^'\"]+)['\"]", txt))


def lint_project(project_dir: pathlib.Path, projects_root: pathlib.Path | None = None) -> list[str]:
    errors: list[str] = []
    cfg = json.loads((project_dir / "config.json").read_text(encoding="utf-8"))
    shots = json.loads((project_dir / "story" / "shots.json").read_text(encoding="utf-8"))
    script_low = (project_dir / "input" / "script.txt").read_text(encoding="utf-8").lower()
    sources = parse_sources_md(project_dir / "assets" / "SOURCES.md")

    if not shots:
        return ["story/shots.json is empty"]

    total_dur = max(float(s.get("end", 0)) for s in shots)
    set_counts = collections.Counter(s.get("set", "unknown") for s in shots)

    # 1. YPP set diversity check
    if len(shots) >= 4:
        for sname, cnt in set_counts.items():
            share = cnt / len(shots)
            if share > 0.30 + 1e-6:
                errors.append(f"YPP set-reuse: set '{sname}' holds {share*100:.1f}% of shots (max 30%)")
    if total_dur >= 180.0 and len(set_counts) < 8:
        errors.append(f"YPP set-count: long-form video ({total_dur:.0f}s) uses only {len(set_counts)} unique sets (min 8)")

    # 1b. Anti-template: cloned shots, repeated labels (YPP repetitious-content risk)
    sigs = collections.Counter(staging_signature(sh) for sh in shots)
    for sig, cnt in sigs.items():
        if cnt > MAX_CLONES:
            first = next(sh.get("id") for sh in shots if staging_signature(sh) == sig)
            errors.append(f"YPP clone: {cnt} shots reuse the staging of {first} (max {MAX_CLONES})")
    for a, b in zip(shots, shots[1:]):
        if visual_signature(a) == visual_signature(b):
            errors.append(f"{b.get('id')}: clone of previous shot {a.get('id')} (back-to-back identical visual)")
    labels = collections.Counter()
    # 0b. Intra-video cast trait uniqueness (hstyle + outfit + jawStyle + glasses + beard + build)
    cast_file = project_dir / "scenes" / "cast.js"
    if cast_file.exists():
        cast_src = cast_file.read_text(encoding="utf-8")
        char_blocks = re.findall(r"registerCharacter\(\s*['\"]([A-Za-z0-9_]+)['\"]\s*,\s*\{(.*?)\}\s*\)", cast_src, flags=re.DOTALL)
        seen_sigs = {}
        for cid, body in char_blocks:
            if not body.strip():
                continue
            def _pick(field, default=""):
                m = re.search(rf"\b{field}\s*:\s*(['\"])(.*?)\1", body)
                if m:
                    return m.group(2)
                mb = re.search(rf"\b{field}\s*:\s*(true|false)", body)
                return mb.group(1) if mb else default
            sig = (
                _pick("hstyle", "neatBlack"),
                _pick("outfit", "creator_smart_casual"),
                _pick("jawStyle", "oval"),
                _pick("glasses", "false"),
                _pick("beard", "none"),
                _pick("build", "medium"),
            )
            if sig in seen_sigs:
                errors.append(f"Cast duplicate traits: '{cid}' shares identical (hstyle, outfit, jawStyle, glasses, beard, build) with '{seen_sigs[sig]}'")
            else:
                seen_sigs[sig] = cid

    for sh in shots:
        if (sh.get("media") or {}).get("caption"):
            labels[sh["media"]["caption"]] += 1
        for ov in sh.get("overlays") or []:
            if ov.get("title"):
                labels[ov["title"]] += 1
    for lab, cnt in labels.items():
        if cnt > MAX_LABEL_REPEAT:
            errors.append(f"YPP label-repeat: '{lab}' shown {cnt}x (max {MAX_LABEL_REPEAT}) — write a label for the line being spoken")

    static_streak = 0.0
    captions_on = cfg.get("captions", True)

    # 0b. Intra-video cast trait uniqueness (hstyle + outfit + jawStyle + glasses + beard + build)
    cast_file = project_dir / "scenes" / "cast.js"
    if cast_file.exists():
        cast_src = cast_file.read_text(encoding="utf-8")
        char_blocks = re.findall(r"registerCharacter\(\s*['\"]([A-Za-z0-9_]+)['\"]\s*,\s*\{(.*?)\}\s*\)", cast_src, flags=re.DOTALL)
        seen_sigs = {}
        for cid, body in char_blocks:
            if not body.strip():
                continue
            def _pick(field, default=""):
                m = re.search(rf"\b{field}\s*:\s*(['\"])(.*?)\1", body)
                if m:
                    return m.group(2)
                mb = re.search(rf"\b{field}\s*:\s*(true|false)", body)
                return mb.group(1) if mb else default
            sig = (
                _pick("hstyle", "neatBlack"),
                _pick("outfit", "creator_smart_casual"),
                _pick("jawStyle", "oval"),
                _pick("glasses", "false"),
                _pick("beard", "none"),
                _pick("build", "medium"),
            )
            if sig in seen_sigs:
                errors.append(f"Cast duplicate traits: '{cid}' shares identical (hstyle, outfit, jawStyle, glasses, beard, build) with '{seen_sigs[sig]}'")
            else:
                seen_sigs[sig] = cid

    for sh in shots:
        sid = sh.get("id", "?")
        dur = float(sh.get("end", 0)) - float(sh.get("start", 0))
        do_spec = sh.get("do") or {}
        do_type = do_spec.get("type")
        has_motion = bool((do_type and do_type != "none") or sh.get("beats") or sh.get("cam"))

        if sh.get("cam") and sh["cam"] not in CAM_MODES:
            errors.append(f"{sid}: unknown cam '{sh['cam']}' (allowed: {', '.join(sorted(CAM_MODES))})")
            has_motion = bool((do_type and do_type != "none") or sh.get("beats"))

        # 2. Static streak gate (> 6.0s)
        if not has_motion:
            static_streak += max(0.0, dur)
            if static_streak > 6.0:
                errors.append(f"{sid}: static streak {static_streak:.1f}s > 6.0s without action, beat, or camera motion")
        else:
            static_streak = 0.0

        # 3. Unmapped action verb gate
        text_low = str(sh.get("text", "")).lower()
        for verb in ACTION_VERBS:
            if verb in text_low:
                if not do_type:
                    errors.append(f"{sid}: action verb '{verb}' has no 'do' action (or explicit {{\"type\":\"none\",\"why\":\"...\"}})")
                elif do_type == "none" and not do_spec.get("why"):
                    errors.append(f"{sid}: do.type='none' requires 'why' explanation")

        # 4. Zero invented numbers in overlays
        for ov in sh.get("overlays") or []:
            if ov.get("type") == "stat" and ov.get("value") is not None:
                if not number_grounded_in_script(str(ov["value"]), script_low):
                    errors.append(f"{sid}: invented stat number '{ov['value']}' not found in input/script.txt")
            if ov.get("type") == "chart":
                fake = [pt for pt in ov.get("points") or [] if not number_grounded_in_script(str(pt), script_low)]
                if fake and not ov.get("source"):
                    errors.append(f"{sid}: chart '{ov.get('title')}' points {fake} not in script and no 'source' — invented data")

        # 5. Real-life media license check
        media = sh.get("media")
        if media and media.get("src"):
            src = media["src"]
            lic = sources.get(src)
            if not lic:
                errors.append(f"{sid}: media '{src}' missing from assets/SOURCES.md")
            elif lic not in ALLOWED_LICENSES:
                errors.append(f"{sid}: media '{src}' has disallowed license '{lic}'")

        # 6. Caption safe-area collision check
        if captions_on:
            for c in sh.get("cast") or []:
                cy = float(c.get("y", 0.67))
                if cy > 0.85:
                    errors.append(f"{sid}: cast '{c.get('id')}' y={cy} collides with bottom caption safe area (max 0.85)")

    # 7. Cross-video uniqueness check (strictly forbid reusing sets or non-HOST characters from older videos)
    scan_root = projects_root or (project_dir.parent if project_dir.parent.name == "projects" else None)
    if scan_root and scan_root.is_dir():
        cur_sets = extract_registered_ids(project_dir / "scenes" / "sets.js", "registerSet")
        cur_cast = extract_registered_ids(project_dir / "scenes" / "cast.js", "registerCharacter") - {"HOST"}
        for sib in sorted(scan_root.iterdir()):
            if not sib.is_dir() or sib.resolve() == project_dir.resolve():
                continue
            old_sets = extract_registered_ids(sib / "scenes" / "sets.js", "registerSet")
            old_cast = extract_registered_ids(sib / "scenes" / "cast.js", "registerCharacter") - {"HOST"}
            for sname in sorted(cur_sets & old_sets):
                errors.append(f"Cross-video reuse: set '{sname}' was already used in '{sib.name}' — create an original set for this video")
            for cid in sorted(cur_cast & old_cast):
                errors.append(f"Cross-video reuse: character '{cid}' was already used in '{sib.name}' — create an original character for this video")

    return errors


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", required=True)
    args = ap.parse_args()
    errs = lint_project(pathlib.Path(args.project))
    if errs:
        print("LINT_CINEMA FAILED:")
        for e in errs:
            print(f"  - {e}")
        sys.exit(1)
    print("LINT_CINEMA PASS: 0 errors")


if __name__ == "__main__":
    main()
