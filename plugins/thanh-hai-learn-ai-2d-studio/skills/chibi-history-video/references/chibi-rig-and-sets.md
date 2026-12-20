# Chibi Rig, Reusable Sets & Long-Form Render Guide

Technical specification for producing 2D minimalist historical storytelling videos (*Tờ Bờ* / *Văn Vở* / *OverSimplified* style) inside `thanhhai-2d-studio`.

---

## 1. Pawn-Body Chibi Rig (`drawChibiPawn`)

Characters use a **3-layer stacked silhouette**—no articulated arms or legs—so every historical figure can be defined purely via config:

| Layer | Geometry & Style | Config Options |
|---|---|---|
| **Base / Robe** | Rounded trapezoid / bell-shaped torso (`width ~ 72–96 px`, `height ~ 105–130 px` at `scale = 1`), thick `#1e1e24` outline (`3.5 px`). Optional flared cape behind torso. | `robeColor`, `trimColor`, `armorPlates` (`bool`), `capeColor`, `emblem` (`'scroll' \| 'dragon' \| 'circle'`) |
| **Head & Hair/Crown** | Rounded circle/oval (`r ~ 34–40 px`), flat skin fill (`#f6d5b8`), hair/helm/crown drawn behind + on top. | `hair` (`'topknot' \| 'ponytail' \| 'bun' \| 'helm' \| 'crown' \| 'imperialCrown' \| 'headscarf' \| 'bambooHat' \| 'mohawk'`), `hairColor`, `helmPlumeColor` |
| **Face** | Minimalist high-contrast features: dot/oval eyes, angled eyebrows, optional mustache/goatee, optional story traits (`doublePupil`). | `expr` (`'neutral' \| 'angry' \| 'smirk' \| 'scared' \| 'shocked' \| 'sleep' \| 'dead'`), `beard` (`'none' \| 'goatee' \| 'full' \| 'long'`), `look` (`-1 \| 0 \| 1`), `doublePupil` (`bool`) |
| **Floating Prop** | Drawn at `(x + facing * 52, y - 55 + bob)` with independent rotation/swing. | `prop` (`'sword' \| 'spear' \| 'guandao' \| 'fan' \| 'scroll' \| 'tea' \| 'gavel' \| 'handPoint' \| 'shield' \| 'meat' \| 'soupBowl' \| 'flute' \| 'cauldron' \| null`) |

### Motion Rules (Deterministic)
- **Speaking bounce:** `dy = -Math.abs(Math.sin(t * 10)) * 5` when `talking === true`.
- **Idle breathing / floating prop:** `propDy = Math.sin(t * 2.8 + seed) * 4`, `propRot = Math.sin(t * 2.1 + seed) * 0.06`.
- **Sword/Fan slash:** Interpolate `propRot` from `-0.4` to `+0.9` over `0.18 s` with overshoot.
- **Horizontal slide / march:** Ease position with `easeOutCubic`; add a tiny tilt (`rot = vx * 0.0004`) so characters lean into movement.

---

## 2. Ancient-Scroll Nameplate (`drawNameplate`)

Place centered at `(x, headTopY - 38)`:
- **Box:** Warm parchment fill (`#e8d595` or `#f3e4b0`), `#1e1e24` border (`2.5 px`), small corner fretwork squares (`6×6 px`) at all four corners to evoke traditional East Asian scroll plaques.
- **Typography:** Bold sans/serif (`Nunito 800` or `Noto Serif`, `#1e1e24` text or `#fff` with `#1e1e24` stroke), `18–22 px` at 1080p.
- **Rule:** Fade/pop in over `0.2 s` when a character first appears or when multiple generals share a scene; hide or dim in rapid action cuts once the viewer knows who is who.

---

## 3. Cloned Soldier Formations (`drawSoldierCrowd`)

To depict armies (e.g. 80 vạn quân Tào at Xích Bích) at zero extra art cost:
1. Define 1–2 compact soldier variants (`blackArmor + redPlume + spear`, `blueRobe + bambooHat`).
2. Render back-to-front rows with perspective scaling (`scale = 0.35` in far background → `0.85` near foreground) and slight horizontal jitter seeded deterministically from `(row, col)`.
3. Animate collective march using a single phase offset per soldier (`Math.sin(t * 7 + col * 0.9) * 3`).

---

## 4. Reusable 2D Sets & Paper-Grain Overlay

Build 6–10 flat-shaded 2D vector sets with `3.5 px` `#2a2a32` outlines:
- **Grassland / Hills:** Layered rolling green hills + puffy outlined white clouds on a sky-blue or amber gradient.
- **Riverbank / Naval:** Split diagonal shoreline (`land` + `water`) with horizontal white ripple dashes.
- **Palace / Throne Hall:** Trapezoid perspective room, red top drapery, large wall crest/dragon banner, central dais table.
- **Bedchamber / War Tent:** Warm earth walls, wooden bed/table, hanging tent flaps or scroll map.
- **Tactical Map:** Parchment tabletop with animated dashed arrow paths (`strokeDashoffset` driven by `t`), territory color blobs, and miniature pawn tokens.

**Paper-Grain Overlay:** Tile a pre-generated deterministic `256×256` monochrome noise pattern across the canvas at `globalAlpha = 0.04–0.06` (`multiply` or `overlay`) so flat vector fills look rich and tactile rather than sterile.

---

## 5. Chunked Rendering for 25–55 Minute Long-Form Videos

Rendering 36,000–90,000+ frames in a single headless Chromium pass risks memory bloat. Split long episodes into **chapter chunks** (~2–4 min each):

```bash
# Render chapter chunks
node render.mjs --project projects/<slug> --from shot_001 --to shot_045 --out build/chunks/ch01.mp4
node render.mjs --project projects/<slug> --from shot_046 --to shot_095 --out build/chunks/ch02.mp4

# Concatenate losslessly with FFmpeg
printf "file '%s'\n" build/chunks/ch*.mp4 > build/chunks.txt
ffmpeg -y -f concat -safe 0 -i build/chunks.txt -c copy build/video_raw.mp4
```

Then mix the full-length voiceover + BGM + SFX track (`python3 audio/mix.py --project projects/<slug>`) and mux into the final `build/video-final.mp4`.

---

## 6. Set Catalog (engine v0.6) — pick by what the line says

| Set | Use when the line is about | Options (`shot.params`) |
|---|---|---|
| `warTent` | meeting, council, plan, advice, memorial (họp, bàn kế, mưu, khuyên, Xuất Sư Biểu, Tam cố) | `faction` |
| `siege` | attacking/holding a city or pass, flooding, empty-fort (công/vây/phá thành, qua ải, mở toang cổng) | `faction`, `fire`, `gateOpen`, `crowd` |
| `navalFleet` | river war, boats (Xích Bích, thủy quân) | `chained` (liên hoàn), `straw` (thuyền cỏ + arrows), `fire`, `faction` |
| `peachGarden` | oath, brotherhood (vườn đào, kết nghĩa) | — |
| `bridge` | Trường Bản bridge stand, pursuit across a river | `crowd` |
| `mountainPass` | Nhai Đình, Âm Bình, Kỳ Sơn, Nam chinh, march through mountains | `crowd`, `night` |
| `starNight` | death, omen, falling star, wooden statue (Ngũ Trượng Nguyên, qua đời) | — |
| `market` | commoners, selling sandals, recruitment notice (chợ, cáo thị) | `notice` |
| `court` | emperors, enthronement, abdication, eunuchs, chancellor | `fire` (panic) |
| `tacticalMap` | troop movement, territory, "chia ba", year jumps | `arrows: [[from, to, faction]]`, `places`, `focus`, `label` ("NĂM 208"), `era` (`warlords`/`three`) |
| `battlefield` / `forestCamp` / `riverbank` / `cityGate` / `snowWall` / `palace` / `bedchamber` / `teaTable` | classic sets; `teaTable` = narrator "soi" segment, `bedchamber` = feigned illness | `fire`, `crowd`, `gateOpen` |
| `banquet` | drinking, feasts (thanh mai chử tửu, rượu nóng) | — |
| `cottage` | Ngọa Long thatched hut, Tam cố thảo lư | `snow` |
| `windAltar` | Thất Tinh altar, praying for the east wind | — |
| `flood` | Phàn Thành flood, thủy yểm thất quân | — |
| `cavalry` | horse charges, pursuit, flanking raids (Xích Thố, kỵ binh) | `faction`, `fire` |
| `study` | memorials, reading strategy, Xuất Sư Biểu | — |
| `emptyFort` | Không thành kế: open gate, zither on the tower | — |
| `hills` | generic fallback only — lint fails above 10% | — |

Overlays (screen space): `drawChapterTag(g, label)`, `drawChapterOpen(g, label, t)`, `drawImpact(g, x, y, t)`.
Action layers callable from any shot: `drawFlames(g,x,y,w,h,t)`, `drawSmoke(g,x,y,t)`, `drawArrowRain(g,t,{x0,x1,y0,y1,count,dir})`.
Map places known to `tacticalMap`: Lạc Dương, Trường An, Hứa Xương, Quan Độ, Hà Bắc, Kinh Châu, Xích Bích, Giang Đông, Kiến Nghiệp, Thành Đô, Hán Trung, Kỳ Sơn, Ngũ Trượng Nguyên, Nhai Đình, Di Lăng, Bạch Đế, Phàn Thành, Mạch Thành, Âm Bình, Từ Châu, Trường Bản, Tây Lương (`MAP_PLACES`).

**Retention rule of thumb:** a viewer should see a *new place or a new action* at least every ~10 s, and every location change opens on a `wide` shot before medium/close reactions.

---

## 7. v2.0 High-Retention Cinema Upgrade: Color Scripting, 3-Plane Parallax, Diegetic Objects & Acting Poses

### 7.1 Color Scripting (Visual Reset Every 10–12 Seconds)
Viewers tune out when consecutive scenes share one dark purple-brown backdrop. Assign each act/scene its own **time-of-day + dominant palette + spatial geometry**:
1. **Indigo-Steel Moonlit Strategy Night (`#080E21` → `#233152`):** Full moon, layered indigo ridges, golden spotlight on bronze lever balance scale + silk banners.
2. **Crisp Daylight Stone & Crimson Contrast (`#94A3B8` / `#475569` vs `#7F1D1D`):** Drifting white clouds, grey-brick fortress battlements + waving dynasty flag, noble crimson carpet left vs cold shadow + spiked wooden barricade + red `drawStamp` right.
3. **Warm Amber Scholar Tea Room (`#23140D` → `#5A3522`):** Circular moon-bamboo window, bamboo scroll shelves, steaming foreground Yixing teapot, 2-wing carved wooden folding screen with legs and brass hinges.
4. **Blazing Golden Sunset Imperial Court (`#7C2D12` → `#FDE047`):** Giant setting sun, distant curved palace eaves silhouettes, diagonal god-rays, 3-step golden dais, bowing `drawSoldierCrowd`.
5. **Jade-Celadon Daylight Library (`#CBE2DC` → `#6B9080`):** Ink-wash misty mountains, rolled bamboo blinds, vermilion-and-gold carved ranking podium.
6. **Blood-Red Firelight Purge Night (`#07080D` → `#691010`):** Bare dead-tree silhouettes against `drawFlames` + `drawSmoke`, lightning flash, carved wooden ancestral tablets split by sword slashes + `drawImpact`.

### 7.2 3-Plane Parallax & Diegetic Graphics (Zero Floating Modern UI Boxes)
Every custom set in `scenes/sets.js` MUST draw three distinct depth planes (100% deterministic functions of `t`):
- **Plane 1 (Far Background):** Multi-layer mountains, sun/moon, drifting clouds (`x + t * speed`), distant roof silhouettes.
- **Plane 2 (Midground Architecture & Diegetic Information Props):** Never float plain modern `roundRect` cards in mid-air. Mount every number, glyph, and diagram on an **in-world ancient object**: silk war banners with wooden crossbars & swaying tassels, 2-wing wooden folding screens standing on legs, vertical hanging silk scrolls with wooden rollers, carved stone gate lintels, or wooden ancestral tablets on pedestals.
- **Plane 3 (Foreground & Atmosphere):** Rolling ground mist (`y ≈ 750..810`), diagonal god-rays, floating embers/dust motes, far-left/right foreground corner props (steaming tea table, bronze court gong) + soft radial vignette (`drawCinematicVignette` in `templates/main.bean.js`).
- **Safe-Zone Contract:** Keep top `badge` (`y < 140`), character `Nameplate`s (`y ≈ 500..780`, including vertical jump headroom when `params.do` runs!), and bottom karaoke captions (`y > 885`) 100% free of overlap. Omit `badge` on `closeup` shots.

### 7.3 Expressive Acting Poses (`pose`) & Stage Callouts (`params.bubble`)
Alongside `params.do` (`drawActLimbs` from `/engine/chibi-action.js`), implement named acting poses in `drawCodeChar2D`:
- `pose: 'present'` — slight forward lean, waving wooden pointer stick aimed at the strategy board/chart.
- `pose: 'gavelSlam'` — raised gavel slamming down sharply with `drawImpact` sparks.
- `pose: 'decree'` — puffed chest, both hands raising a glowing golden imperial edict/seal.
- `pose: 'cower'` — hunched shoulders, high-frequency horizontal shiver (`Math.sin(t * 38) * 2.2`), animated falling sweat drop, clutching a cracked wooden tablet.
Pair key exchanges with 2–4 word stage speech bubbles (`params.bubble: { x, y, text }`) and end with `params.cta` (`drawCtaButton`).

### 7.4 Motivated Transitions (`engine/player.js`) & Micro-Shot Editing
Target **1.5–2.2 s/shot** (`~30–38` shots per minute) with zero 3 identical `size`s in a row (`wide` → `medium` → `closeup`):
- `whip` (`{ "type": "whip", "dur": 0.24, "dir": 1 | -1 }` + `"mblur": 3`): A ↔ B contrasts ("Bên này... Bên kia...") and match-on-action pointer swings.
- `zoom` (`{ "type": "zoom", "dur": 0.28 }`): diving into mechanisms or secret rules.
- `dip` (`{ "type": "dip", "dur": 0.26 }`): century jumps or sudden dynastic collapse.
- `flash` (`{ "type": "flash", "dur": 0.16 }` + `punch: true` + `hit` SFX): punchlines, gavel slams, seal grants, blade slashes.

---

## 8. Master Production Prompt Blueprint (4-Role End-to-End Standard)

Apply this exact 4-role execution contract on every historical/explainer episode or demo:
1. **Research & Fact-Check (`search_web`):** Verify real census/historical numbers, socio-political mechanisms, and era-accurate crowns/robes before scripting.
2. **Situational Viral Script (`input/script.txt`):** Structure as 5+ dramatic clash/comparison skits (balance-scale shock → checkpoint confrontation → 2-branch strategy comparison → podium twist vs midnight purge → Sino-Vietnamese comparison court + comment-trigger CTA) with open curiosity bridges at every scene boundary.
3. **Bespoke Cast + Acting (`scenes/cast-2d-code.js`):** Era-accurate bean-head cast, 2 floating hands + props, 4 acting poses (`present`, `gavelSlam`, `decree`, `cower`), `drawActLimbs`, and `drawSpeechBubble`.
4. **Color-Scripted 3-Plane Sets & Motivated Cut (`scenes/sets.js`, `story/shots.json`):** 6+ color-scripted worlds, 3-plane parallax, 100% diegetic ancient graphics, motivated `whip`/`mblur`/`zoom`/`dip`/`flash` transitions, verified via `--sheet` PNG inspection AND ≥6 extracted real MP4 frames (`ffprobe` + `-14 LUFS`).
