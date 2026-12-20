// scenes/shots/main.js — Canonical high-retention bean-cast renderer (v2.0: poses, vignette, bubbles, CTA).
// The cast file (../cast-2d-code.js) exports CAST_2D and drawCodeChar2D(g, t, character, opts); inside it:
//   support opts.pose ('present' | 'gavelSlam' | 'decree' | 'cower'), rotate by opts.leanBy,
//   and when opts.act is set call drawActLimbs(g, opts.act, { skin, rod }) instead of idle hands/boots.
import { E, registerShot, ease, prog } from '/engine/core.js';
import { drawChibiShot } from '/engine/chibi-shot.js';
import { drawSpeechBubble, drawCtaButton } from '/engine/chibi.js';
import * as CAST from '../cast.js';
import { CUSTOM_SETS } from '../sets.js';
import { CAST_2D, drawCodeChar2D } from '../cast-2d-code.js';

const BY_NAME = Object.fromEntries(Object.values(CAST_2D).map((c) => [c.name, c]));
let _activePose = null;

function drawCinematicVignette(g) {
  g.save();
  const vg = g.createRadialGradient(960, 540, 520, 960, 540, 1150);
  vg.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vg.addColorStop(1, 'rgba(6, 8, 16, 0.36)');
  g.fillStyle = vg;
  g.fillRect(0, 0, 1920, 1080);
  g.strokeStyle = 'rgba(250, 204, 21, 0.10)';
  g.lineWidth = 2;
  g.strokeRect(18, 18, 1884, 1044);
  g.restore();
}

function drawBean(g, o) {
  const {
    nameplate = '', x = 960, y = 790, scale = 1.5, facing = 1, t = 0,
    expr = 'neutral', talking = false, nameplateAlpha = 1, act = null, tilt = 0,
  } = o;
  const ch = BY_NAME[nameplate] || {
    id: nameplate, name: nameplate, skin: '#F6D6BA', robe: o.robeColor, trim: o.trimColor,
    sash: '#4A4E57', hair: o.hairColor, hairStyle: 'topknot', beard: o.beard, browThick: 2.4, seed: o.seed || 3,
  };
  const pose = (_activePose && typeof _activePose === 'object') ? (_activePose[ch.id] || null) : _activePose;
  drawCodeChar2D(g, t, ch, {
    x, y: y + 36, scale: scale * 1.15, flipX: facing < 0, speaking: !!talking, pose,
    expr: { shocked: 'shock', scared: 'frozen', dead: 'shock' }[expr] || expr,
    showName: nameplateAlpha > 0.15 && !!nameplate,
    act, leanBy: act ? tilt * (facing < 0 ? -1 : 1) : 0,
  });
}

for (let i = 1; i <= 999; i++) {
  const id = 's' + String(i).padStart(3, '0');
  registerShot(id, {
    draw(g, t, info) {
      const raw = (E.shots || []).find((s) => s.id === id) || {};
      const params = { ...(raw.params || {}) };
      delete params.chTag;
      delete params.chOpen;
      _activePose = params.pose || null;
      const shot = { ...raw, params };
      drawChibiShot(g, t, { ...(info || {}), shot, index: i }, CAST, CUSTOM_SETS, drawBean);
      _activePose = null;

      drawCinematicVignette(g);

      if (params.bubble && typeof params.bubble === 'object') {
        drawSpeechBubble(g, params.bubble.x || 1280, params.bubble.y || 520, params.bubble.text, ease.outBack(prog(t, 0.08, 0.35)));
      } else if (typeof params.bubble === 'string') {
        drawSpeechBubble(g, 1280, 520, params.bubble, ease.outBack(prog(t, 0.08, 0.35)));
      }
      if (params.cta) {
        const pop = ease.outBack(prog(t, 0.15, 0.55));
        drawCtaButton(g, 1665, 690, params.cta, { kind: 'sub', scale: 1.0 * pop, tilt: Math.sin(t * 4) * 0.05 });
      }
    },
  });
}
