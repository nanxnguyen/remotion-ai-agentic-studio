---
name: viral-value-script
description: >-
  Use when writing, pitching, rewriting, or auditing a YouTube Shorts (30-60s)
  or long-form (6-35 min) video script that must combine high retention and
  shareability with genuine viewer value — including Vietnamese or English
  requests to "viết kịch bản viral", "viết kịch bản mang lại giá trị", "lên ý
  tưởng kịch bản triệu view", "sửa kịch bản cho cuốn hơn", or "viết kịch bản
  kèm Shorts phễu" across all studio channels.
metadata:
  version: "1.1.0"
---

# Viral & Value Scriptwriting (v1)

Write original scripts that earn the click, hold attention beat by beat, and leave the viewer measurably richer (smarter, safer, calmer, or equipped with a concrete takeaway) — never empty clickbait, never AI fluff, never YPP-risky.

This skill unifies the proven tools already installed in this workspace:
- **Hook scoring & title/thumb lint:** `plugins/youtube-agent-skill/skills/yt-script/hookscore.py` and `.claude/skills/yt-package/title.py`
- **Deterministic script linter:** `scripts/script_lint.py` (in this skill folder)
- **Channel & value architecture:** [references/viral-value-framework.md](references/viral-value-framework.md)
- **150-point Dual-Gate Audit:** [references/dual-audit-rubric.md](references/dual-audit-rubric.md)

## Non-Negotiable Principles

1. **Value Contract before Hook.** Before writing line 1, state in one sentence what the viewer *gets to keep* after watching (a protective rule, a mental model, a surprising verified fact, or an emotional release). If there is no real takeaway, do not write the script yet.
2. **Channel & Anti-Template Lock.** Always confirm the target channel (`HEM_CHUYEN_LA`, `TINY_REX`, `TECH_CA_CHON`, `OLISE_MAN`, `CU_LA_CHINH_MINH`, `A_XIN_KE_CHUYEN`, or custom) before drafting. Never reuse the same hook archetype, structure, or opening visual from the previous script on that channel.
3. **No Fake Metrics, No Fabricated Facts.** Never guarantee virality or views, and never invent statistics, quotes, or sources. Mark unverified numbers as `{{VERIFY: ...}}` and ask the user or verify first.
4. **YPP & Advertiser-Friendly by Design.** Zero gore, zero self-harm/dangerous instructions, zero reused/repetitious templates, zero misleading medical/financial guarantees, zero bait-and-switch between title/thumbnail and the first 30 seconds.

## 7-Step Workflow

### Step 1 — Intake & Channel Lock
Confirm (ask only what is missing):
- **Target channel** (maps tone, voice, language, pacing, and downstream studio skill in [references/viral-value-framework.md](references/viral-value-framework.md))
- **Format & duration:** Short (`30–55s`), Mid-form (`6–12 min`), or Long-form (`15–35 min`)
- **Core topic or raw material** (and whether a 3-Short funnel from a long-form script is needed)

Read `docs/youtube-voice-profile.md` (or `~/.claude/youtube/voice.md`) if present so wording matches the channel's real voice.

### Step 2 — Value Contract & 3-Angle Pitch (Skip if user already locked exact angle)
Propose **3 distinct angles** using different value pillars (Practical Takeaway / Insight Shift / Protective Warning / Emotional Catharsis). For each angle, provide:
- **1-sentence pitch (< 15 words)** — must spark curiosity on a cold read
- **Viewer Value:** exact takeaway or share reason ("người xem sẽ gửi video này cho ai, kèm câu gì?")
- **Draft Title + Thumbnail Text** (zero word overlap)

Recommend 1 angle and state why in 1 sentence.

### Step 3 — 3-Layer Hook Engineering & Quantitative Scoring
Draft **5 hook candidates** across at least **3 different archetypes** (Anomaly/Rule Break, Costly Mistake, Counter-Intuitive Truth, High-Stakes Micro-Story, Live Proof). Each candidate must specify all 3 layers for seconds `0–3`:
- **Visual (mute-legible):** what moves or surprises on frame 1
- **On-Screen Text (≤ 6 words):** adds tension, never repeats the spoken line verbatim
- **Spoken Line (≤ 14 words):** zero throat-clearing (no "Xin chào", "Hôm nay mình sẽ", "Bạn có biết không")

Score candidates using `plugins/youtube-agent-skill/skills/yt-script/hookscore.py` when available, and check the winning Title + Thumbnail pairing with:
```bash
python3 .claude/skills/yt-package/title.py --title "<title>" --thumb "<thumb text>"
```
Present the **top 2 hooks** with their scores and pick the winner.

### Step 4 — Beat Architecture (Situational Drama, Contrast & Open Curiosity Bridges)
Map the full beat skeleton before prose — **NEVER write dry Wikipedia/encyclopedia summaries**:
- **Situational Conflict & Direct Comparison Rule (Mandatory):** Turn every abstract fact or statistic into a **stageable dramatic clash or side-by-side comparison** (e.g., giant balance-scale showdown, checkpoint confrontation between two social classes, 2-branch strategy board comparison, #1 victory podium twist vs midnight purge, or cross-country comparison court). Verify primary facts/census numbers via multi-source `search_web` before drafting.
- **Open Curiosity Bridges at Every Scene Boundary:** Never close a thought completely at the end of a scene and restart cold in the next. End every act/scene with an unresolved contradiction, sharp question, or physical match-on-action lead-in that pulls the viewer across the transition to maximize retention toward full completion.
- **Shorts (30–55s):** `0–3s` 3-Layer Hook → `3–12s` Context/Stakes Clash → `12–25s` Direct Comparison / Twist + Re-hook → `25–38s` Value Payoff (explicit, concrete) → `38–45s` Earned Close / Self-Relevant Comment Trigger CTA. Visual change every `1.5–3s`.
- **Long-form (6–35 min) & 60–75s Trailers:** `0–15s` Promise Confirmation + Balance-Scale / Anomaly Open Loop → `0:15–1:00` Situational Setup + Stakes → 3+ Escalating Situational Acts (new contradiction, comparison, or stakes flip every `15–35s`, plus micro-payoffs) → Lowest Point / False Climax → Earned Twist / Core Insight → Concrete Personal Takeaway → Story-Integrated Comment Question CTA.

### Step 5 — Write Full Script + Production Notes + TTS Narration
Write two synchronized outputs:
1. **`script.md`** — Beat-by-beat script with inline tags `[HOOK] [STAKES] [RE-HOOK] [ESCALATE] [VALUE] [TWIST] [PAYOFF] [CTA]`, timestamps, and `[ON SCREEN: ...]` + `[SFX: ...]` notes under every beat (show, don't tell — never narrate what the visual already proves).
2. **`narration.txt`** — Pure spoken text ready for Vbee/voiceover:
   - One natural spoken sentence per line
   - Zero stage directions, zero brackets, zero timestamps, zero markdown symbols
   - Spell out ambiguous numbers/abbreviations in Vietnamese when needed for TTS clarity (e.g., `0h55` → `không giờ năm mươi lăm` or clean spoken form)
   - Run a **Humanize pass**: strip AI tells (em-dash spam, "không chỉ... mà còn...", "hãy cùng khám phá", lecturing tone, robotic symmetry).

### Step 6 — Dual-Gate Audit & Automated Lint
1. Run `script_lint.py` on `narration.txt`:
   ```bash
   python3 plugins/viral-value-script/skills/viral-value-script/scripts/script_lint.py \
     --file <path/to/narration.txt> \
     --format <short|longform> \
     --lang <vi|en>
   ```
2. Score against [references/dual-audit-rubric.md](references/dual-audit-rubric.md):
   - **Quality & Real Value (100 pts)** — minimum **80/100**, zero Blockers
   - **Viral Growth Potential (50 pts)** — minimum **38/50**
3. Fix every Blocker, Major issue, and lint failure before handing the script to the user.

### Step 7 — Deliver Complete Script Pack (+ Optional Shorts Funnel)
Hand back:
1. **Packaging:** Winning Title + Thumbnail Text (`title.py` verified) + 1-line Thumbnail Visual Concept
2. **Top 2 Hooks** (with 3 layers + score)
3. **Value Contract & Share Trigger** (who shares it & why)
4. **Full Script (`script.md`)** + **TTS-ready `narration.txt`** + `script_lint.py` summary (word count, exact runtime estimate, 0 blockers)
5. **Shorts Funnel (for Long-form):** 3 self-contained `≤ 45s` Short cuts extracted verbatim from the long script (no twist spoilers) designed to drive Related Video watch hours.

End with: **Duyệt bản này để chuyển sang dựng voice/video, hay muốn chỉnh nhịp/góc nào?**
