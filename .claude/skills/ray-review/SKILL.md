---
name: ray-review
description: "Produce high-retention, YPP-safe 16:9 long-form (10-20 min) and 9:16 Shorts 2D cinema videos for Ray Review and commercial 2D film creators: bespoke bean-head cast with 16 expressions and viseme lip-sync, 19 modern/historical acting moves, hybrid real-life documentary photos (Ken Burns cutaway + Host PiP, Polaroid, 50/50 split, blurred B-roll) with SOURCES.md license gating, above-head scroll nameplates, zero corner chapter tags, 8+ custom sets, word-synced beats, 6-worker JPEG rendering, and -14 LUFS mastering."
metadata:
  version: "2.1.0"
---

# Ray Review 2D Cinema Studio (`ray-review`)

Standalone 2D Cinema Animation Studio for **16:9 long-form (10–20 min)** and **9:16 Shorts** across 4 genre presets (`founder-portrait`, `social-commentary`, `movie-breakdown`, `history-drama`).

**Read before scripting or directing:**
- `references/cinema-grammar.md` — 16 expressions, 19 acting moves, Hybrid 2D + real-life photo modes, camera grammar.
- `references/retention-and-ypp.md` — 0–3s hook, 25–44 pacing, YPP anti-template rules, `SOURCES.md` license gate.
- `references/monetization-pack.md` — Title/thumbnail (`title.py`), SEO chapters (`story/chapters.json`), Shorts-to-Longform funnel.

## Non-Negotiable Production Rules
1. **High-Likeness Per-Script Cast (`scenes/cast.js` — STRICTLY FORBIDDEN to Reuse from Old Videos):** Every new video MUST design and create brand-new story characters tailored to that exact script (`registerCharacter(id, spec)` in `style: 'editorial_2d'` with researched `jawStyle`, `age`, `hstyle`, `glassesStyle`, `outfit`, or custom `drawHair`/`drawOutfit` hooks). Only the channel `HOST` (`Ray Review`) may recur; `lint_cinema.py` blocks any story character ID reused from an older video. Always approve a cast preview before full render.
2. **Real Acting Every Shot (`action-cinema.js`):** Never leave characters standing statically >6s. Map every action beat to one of the 10 modern cinema moves (`wash_dishes`, `present_keynote`, `sign_contract`, `type_laptop`, `debate`, `point_chart`, `handshake`, `walk_talk`, `sit_table`, `shock_freeze`) or 9 historical moves (`run`, `ride`, `duel`, `palm`, `strike`, `shoot`, `fall`, `melee`, `train`).
3. **Hybrid 2D + Multi-Photo Documentary Media (`media-cinema.js` + `fetch_media.py`):** Blend multiple verified Public Domain / CC0 / CC-BY / Wikimedia Commons photos harmoniously via `cutaway` (Ken Burns + optional 2D Host PiP), `polaroid`, `split_compare`, `blurred_broll`, or `collage` (multi-photo composition). Every photo MUST be logged in `assets/SOURCES.md` (`lint_cinema.py` blocks unverified media).
4. **Zero Recycled Backgrounds + Color Scripting & 3-Plane Diegetic Sets (`scenes/sets.js`):** Every new video MUST create **8+ original story-matched sets** (`registerSet()`) from scratch (no single set >30%), shifting time-of-day and dominant color palette across acts (Color Scripting every 10–15s) with **3-plane parallax** (far sky/architecture, midground diegetic props/boards instead of floating generic boxes, foreground atmosphere/vignette). `lint_cinema.py` blocks any set name reused from another video. Never draw corner chapter tags (`CHƯƠNG X`) on screen; keep chapters in `story/chapters.json` and the YouTube description only.
5. **100% Script ↔ Voice ↔ Cast ↔ Background Match & Motivated Transitions (Mandatory):** Stage facts as situational conflicts/comparisons with open curiosity bridges between acts. Every shot's spoken line, Vbee voice timing, character expression/pose/action, and 2D set / real-life photo MUST match literally 100%, paired with motivated transitions (`whip` + `mblur` on contrasts, `zoom` on mechanism dives, `dip` on time jumps, `flash` on punchlines/impacts; zero 3 identical shot sizes in a row).

6. **Real Timing + Beat-Authored Shots (lessons from `nvidia-jensen-drama-full` v3/v4, see `docs/nvidia-jensen-drama-20m/AUDIT.md`):** `transcribe.py` aligns with faster-whisper; never ship long-form from `--heuristic` (it drifted 6.8 s). Author `shots.json` via `story/beats.json` + `tools/beats_to_shots.py` (own set, ≤2 characters, action matching the verb, a caption for the line being spoken); never run `assign_shots.py` or rotate cast/set/media by index. Portrait `closeup` single-cast shots use stage `y=0.57` before camera `1.62x` zoom so heads/nameplates stay centered above captions. Charts and on-screen figures use only numbers the narration says (or carry a `source`). Allegations against named people must be voiced with the public counter-facts (denials, not charged). Use 2-pass `loudnorm` + BGM ducking in `mix_audio.py`, and approve the 12-shot `--sheet` before any full render.

## End-to-End Workflow (run inside `kit/`)
```bash
P=projects/<slug>
python3 tools/new_project.py --name <slug> --from-docs ../../../../../docs/<slug> --genre founder-portrait --aspect 16:9
python3 tools/fetch_media.py --project $P --url "<wikimedia_url>" --out photo.jpg --license "CC BY-SA" --author "<author>"
python3 tools/bible.py --project $P
python3 tools/transcribe.py --project $P
python3 tools/snap_words.py --project $P
python3 tools/assign_shots.py --project $P
python3 tools/voice_pacing.py --project $P
python3 tools/visemes.py --project $P
python3 tools/lint_cinema.py --project $P          # MUST exit 0
node render.mjs --project $P --sheet --scale 0.5 --chrome "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
node render.mjs --project $P --workers 6 --format jpeg --crf 19 --chrome "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
python3 tools/mix_audio.py --project $P
```
