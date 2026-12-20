# Dual-Gate Audit Rubric (150 Points)

Every script must pass **10 Mandatory Checks** before scoring, then reach **≥ 80/100 on Quality & Real Value** AND **≥ 38/50 on Viral Growth Potential** with **zero Blockers**.

---

## Part 1 — 10 Mandatory Checks (Run Before Scoring)

1. **Value Contract Check:** Can the viewer's concrete takeaway be stated in 1 sentence? If vague → **Blocker**.
2. **Number & Fact Consistency:** List every number (time, age, %, count, year). Any internal contradiction or unverified stat without `{{VERIFY}}` → **Blocker**.
3. **Continuity & World Rules:** Once a rule or physical state is established, is it respected throughout? Unexplained break → **Major/Blocker**.
4. **Setup–Payoff (Chekhov):** Every major object/clue in the climax/ending must be planted earlier; every prominent setup must pay off.
5. **Agency (for narrative/story scripts):** Does the protagonist make the decisive choice at the climax using what they learned? External rescue/deus ex machina → **Blocker**.
6. **Show, Don't Tell:** Flag any VO line that merely describes what is already visible on screen or lectures emotions ("tôi rất buồn", "bài học rút ra là...").
7. **Timing & TTS Pace:** Vietnamese natural narration ≈ `2.4–2.9 words/sec` (`~150–170 wpm`); English ≈ `145–160 wpm`. Check Shorts stay `≤ 45–55s` (never speed up audio to cram extra lines).
8. **Humanize Check:** Zero AI tells (excessive em-dashes, "không chỉ... mà còn...", "trong thế giới ngày nay...", "hãy cùng khám phá..."). Must sound natural when read aloud.
9. **Packaging Honesty Test:** Does the first 30s (or first 3s for Shorts) directly fulfill the Title + Thumbnail promise? Bait-and-switch → **Blocker**.
10. **Share & Next-Video Test:** Who will a viewer send this to, with what 1-line message? And what concrete reason makes them watch the next video on the channel?

---

## Part 2 — Quality & Real Value Score (100 Points)

| Category | Max | Key Criteria |
|---|---:|---|
| **A. 3-Layer Hook (0–3s / 0–15s)** | 15 | Mute-legible visual anomaly, ≤ 6-word on-screen text, ≤ 14-word spoken hook, zero throat-clearing, opens unclosable loop |
| **B. Real Viewer Value** | 20 | Delivers concrete takeaway / verified insight / protective warning / genuine emotional catharsis — leaves viewer better off |
| **C. Structure & Retention Beats** | 15 | Clear escalation, re-hook at midpoint (Shorts) or every 20–45s (Long-form), earned low point before climax |
| **D. Logic, Facts & Continuity** | 15 | Zero contradictions, zero unverified claims, airtight Chekhov setups and world rules (Blocker authority) |
| **E. Twist / Insight Payoff** | 10 | Genuine perspective shift or earned resolution that deepens the core value (never "it was all a dream") |
| **F. Spoken Voice & Humanize** | 10 | Natural cadence, distinct character/host voice, 1–2 quotable lines, zero AI clichés or textbook lecturing |
| **G. Visual & Audio Craft** | 10 | Every beat has concrete `[ON SCREEN]` action + `[SFX]` cue; production-ready for target 2D/Remotion studio |
| **H. Close & Single CTA** | 5 | Clean emotional/value landing, single story-integrated ask (≤ 10s), zero CTA in opening 30s |

---

## Part 3 — Viral Growth Potential Score (50 Points)

| Category | Max | Key Criteria |
|---|---:|---|
| **K1. Packaging & CTR Pull** | 15 | 1-sentence pitch < 15 words sparks instant curiosity; Title (≤ 40 mobile / ≤ 60 desktop) + Thumbnail have 0 word overlap (`title.py` pass) |
| **K2. Shareability & Comment Catalyst** | 15 | Clear "send to a friend/family" trigger + natural debate/story prompt that invites real comments |
| **K3. Rewatch & Binge Funnel** | 10 | Planted clues or dense insights reward rewatching; clean bridge to Related Video / series next episode |
| **K4. Anti-Template & YPP Safety** | 10 | Fresh angle vs. previous channel uploads; 100% original, advertiser-friendly, zero policy risk |

---

## Audit Output Format (When Auditing a Draft)

1. **Verdict:** `PASS` (`≥ 80/100` & `≥ 38/50` & `0 Blocker`) or `REVISE`
2. **Scorecard Table:** Quality (`X/100`) + Viral Growth (`Y/50`)
3. **Top 3 Fixes (Concrete Rewrites):** Quote the exact weak line → Explain why it leaks retention or value → Provide the exact replacement line.
4. **Lint Summary:** Output from `scripts/script_lint.py` + `title.py`.
