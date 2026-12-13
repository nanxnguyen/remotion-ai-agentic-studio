/**
 * High-Likeness 2D Editorial Portrait & Character Registry (cast-cinema.js v2.1).
 * Draws unmistakable real-life likeness per script: anatomical head/jaw/ears/neck,
 * layered hair catalog, detailed outfit catalog (e.g. moto_leather_jacket, diner_waiter_apron,
 * wall_street_suit, creator_smart_casual), articulated sleeves/hands, and above-head scroll nameplates.
 */
import { roundRectPath } from './core.js';
import { drawCinemaFace } from './face-cinema.js';

const INK = '#1C1917';
const REGISTRY = new Map();

export const LIKENESS_STYLES = ['editorial_2d', 'chibi'];

export const OUTFIT_CATALOG = [
  'moto_leather_jacket',
  'diner_waiter_apron',
  'silicon_90s_shirt',
  'wall_street_suit',
  'creator_smart_casual',
  'leather_jacket',
  'apron',
  'suit',
  'blazer',
  'robe',
];

export const HAIR_CATALOG = [
  'jensen_silver_sweep',
  'young_90s_part',
  'modern_undercut',
  'executive_part',
  'silicon_wavy',
  'bob_female',
  'long_wave_female',
  'topknot',
  'neatBlack',
];

export const BUILD_SPECS = {
  slim:   { sx: 0.86, sy: 1.03, neckW: 20 },
  medium: { sx: 1.00, sy: 1.00, neckW: 26 },
  broad:  { sx: 1.16, sy: 1.00, neckW: 30 },
  short:  { sx: 0.96, sy: 0.88, neckW: 25 },
  tall:   { sx: 0.96, sy: 1.10, neckW: 24 },
};

function drawArticulatedHand(g, x, y, skin, side = 1) {
  g.save();
  g.translate(x, y);
  g.fillStyle = skin;
  g.strokeStyle = INK;
  g.lineWidth = 3.0;
  // Palm + curled fingers
  roundRectPath(g, -9, -8, 18, 17, 7);
  g.fill(); g.stroke();
  // Distinct thumb pointing inward
  g.beginPath();
  g.ellipse(side * -8, -2, 5.2, 3.6, side * 0.45, 0, Math.PI * 2);
  g.fill(); g.stroke();
  g.restore();
}

export function registerCharacter(id, spec) {
  REGISTRY.set(id, { id, style: 'editorial_2d', ...spec });
}

export function getCharacter(id) {
  return REGISTRY.get(id) || null;
}

export function listCharacters() {
  return Array.from(REGISTRY.keys());
}

function drawBackHair(g, ch) {
  const hair = ch.hair || '#1C1917';
  const hs = ch.hstyle || 'neatBlack';
  if (hs === 'long_wave_female' || hs === 'bob_female') {
    g.fillStyle = hair;
    g.strokeStyle = INK;
    g.lineWidth = 3.2;
    const hLen = hs === 'long_wave_female' ? 105 : 64;
    roundRectPath(g, -50, -34, 100, hLen, 26);
    g.fill(); g.stroke();
  }
}

function drawHeadShape(g, ch, skin) {
  const jaw = ch.jawStyle || 'oval';
  // Ears
  g.fillStyle = skin;
  g.strokeStyle = INK;
  g.lineWidth = 3.2;
  g.beginPath(); g.ellipse(-45, 0, 8, 13, -0.1, 0, Math.PI * 2); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(45, 0, 8, 13, 0.1, 0, Math.PI * 2); g.fill(); g.stroke();

  // Head silhouette by jawStyle
  g.fillStyle = skin;
  g.strokeStyle = INK;
  g.lineWidth = 3.6;
  g.beginPath();
  if (jaw === 'square') {
    // Stronger masculine jawline (Jensen Huang CEO)
    g.moveTo(-43, -24);
    g.quadraticCurveTo(-44, -54, 0, -56);
    g.quadraticCurveTo(44, -54, 43, -24);
    g.lineTo(41, 18);
    g.quadraticCurveTo(39, 36, 18, 41);
    g.lineTo(-18, 41);
    g.quadraticCurveTo(-39, 36, -41, 18);
    g.closePath();
  } else {
    // Clean sculpted oval jawline
    g.moveTo(-42, -24);
    g.quadraticCurveTo(-43, -53, 0, -55);
    g.quadraticCurveTo(43, -53, 42, -24);
    g.quadraticCurveTo(42, 26, 0, 42);
    g.quadraticCurveTo(-42, 26, -42, -24);
    g.closePath();
  }
  g.fill();
  g.stroke();

  // Subtle side face shadow for 2.5D depth (fill only, never stroked)
  g.fillStyle = 'rgba(130,78,52,0.10)';
  g.beginPath();
  g.moveTo(22, -46); g.quadraticCurveTo(43, -30, 41, 18); g.quadraticCurveTo(36, 36, 16, 40);
  g.quadraticCurveTo(28, 14, 22, -46); g.closePath(); g.fill();
}

function drawLayeredHair(g, ch) {
  if (typeof ch.drawHair === 'function') {
    ch.drawHair(g, ch);
    return;
  }
  const hair = ch.hair || '#1E1B18';
  const shadow = ch.hairShadow || '#475569';
  const hs = ch.hstyle || 'neatBlack';

  g.save();
  g.strokeStyle = INK;
  g.lineWidth = 3.2;

  if (hs === 'jensen_silver_sweep' || hs === 'silverSweep') {
    // Tapered darker grey temples/sideburns hugging ears
    g.fillStyle = shadow;
    g.beginPath(); g.moveTo(-45, -24); g.lineTo(-35, -24); g.lineTo(-37, 2); g.lineTo(-45, -2); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(35, -24); g.lineTo(45, -24); g.lineTo(45, -2); g.lineTo(37, 2); g.closePath(); g.fill(); g.stroke();

    // Swept-back salt-and-pepper crown with natural forehead locks (never a flat white cap)
    const hg = g.createLinearGradient(0, -70, 0, -14);
    hg.addColorStop(0, '#CBD5E1');
    hg.addColorStop(0.5, '#94A3B8');
    hg.addColorStop(1, '#475569');
    g.fillStyle = hg;
    g.beginPath();
    g.moveTo(-45, -16);
    g.quadraticCurveTo(-48, -56, -12, -68);
    g.quadraticCurveTo(18, -73, 44, -50);
    g.quadraticCurveTo(49, -30, 44, -15);
    // Natural forehead locks dipping down
    g.quadraticCurveTo(28, -28, 12, -20);
    g.lineTo(4, -30);
    g.quadraticCurveTo(-16, -24, -28, -16);
    g.quadraticCurveTo(-36, -24, -45, -16);
    g.closePath();
    g.fill(); g.stroke();

    // Distinct salt-and-pepper swept-back hair strands
    g.strokeStyle = 'rgba(248,250,252,0.82)';
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(-26, -34); g.quadraticCurveTo(-4, -56, 28, -48);
    g.moveTo(-14, -29); g.quadraticCurveTo(10, -48, 34, -36);
    g.moveTo(-34, -26); g.quadraticCurveTo(-18, -44, 6, -54);
    g.stroke();
  } else if (hs === 'young_90s_part') {
    // 1990s dark fuller side-part hair with parted forehead locks
    g.fillStyle = hair;
    g.beginPath();
    g.moveTo(-45, -12);
    g.quadraticCurveTo(-48, -58, 0, -64);
    g.quadraticCurveTo(48, -58, 45, -12);
    g.quadraticCurveTo(32, -22, 18, -16);
    g.lineTo(6, -32);
    g.lineTo(-10, -15);
    g.quadraticCurveTo(-28, -24, -45, -12);
    g.closePath();
    g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(-24, -48); g.quadraticCurveTo(0, -56, 22, -46); g.stroke();
  } else if (hs === 'modern_undercut') {
    // Sharp modern fade + textured bangs dipping over forehead
    g.fillStyle = '#334155';
    g.fillRect(-44, -22, 7, 18); g.fillRect(37, -22, 7, 18);
    g.fillStyle = hair;
    g.beginPath();
    g.moveTo(-44, -18);
    g.quadraticCurveTo(-46, -62, -4, -66);
    g.quadraticCurveTo(38, -66, 44, -18);
    g.quadraticCurveTo(26, -24, 12, -16);
    g.lineTo(-2, -28);
    g.lineTo(-16, -15);
    g.quadraticCurveTo(-30, -24, -44, -18);
    g.closePath();
    g.fill(); g.stroke();
  } else if (hs === 'executive_part') {
    g.fillStyle = hair;
    g.beginPath();
    g.moveTo(-44, -14);
    g.quadraticCurveTo(-46, -56, 0, -60);
    g.quadraticCurveTo(46, -56, 44, -14);
    g.quadraticCurveTo(24, -26, 8, -18);
    g.lineTo(-6, -32);
    g.quadraticCurveTo(-24, -24, -44, -14);
    g.closePath();
    g.fill(); g.stroke();
  } else if (hs === 'bob_female' || hs === 'long_wave_female') {
    // Layered front bangs + side-swept female silhouette
    g.fillStyle = hair;
    g.beginPath();
    g.moveTo(-47, -14);
    g.quadraticCurveTo(-48, -60, 0, -64);
    g.quadraticCurveTo(48, -60, 47, -14);
    g.quadraticCurveTo(22, -32, -8, -36);
    g.quadraticCurveTo(-28, -28, -47, -14);
    g.closePath();
    g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(-22, -50); g.quadraticCurveTo(4, -56, 26, -44); g.stroke();
  } else if (hs === 'silicon_wavy') {
    // Textured wavy curls (Sam Altman / young tech founder)
    g.fillStyle = hair;
    g.beginPath();
    g.moveTo(-45, -18);
    g.quadraticCurveTo(-50, -56, -24, -64);
    g.quadraticCurveTo(-8, -72, 6, -64);
    g.quadraticCurveTo(26, -70, 44, -46);
    g.quadraticCurveTo(48, -28, 44, -18);
    g.quadraticCurveTo(20, -34, -14, -32);
    g.quadraticCurveTo(-30, -30, -45, -18);
    g.closePath();
    g.fill(); g.stroke();
  } else if (hs === 'jobs_receding_beard') {
    // Receding silver-grey temple hair + short beard (Steve Jobs)
    g.fillStyle = hair;
    g.beginPath();
    g.moveTo(-45, -16);
    g.quadraticCurveTo(-46, -48, -18, -54);
    g.quadraticCurveTo(0, -46, 18, -54);
    g.quadraticCurveTo(46, -48, 45, -16);
    g.quadraticCurveTo(26, -34, 0, -36);
    g.quadraticCurveTo(-26, -34, -45, -16);
    g.closePath();
    g.fill(); g.stroke();
  } else if (hs === 'topknot') {
    g.fillStyle = hair;
    g.beginPath(); g.arc(0, -14, 44, Math.PI * 1.05, Math.PI * 1.95); g.fill(); g.stroke();
    g.beginPath(); g.arc(0, -64, 13, 0, Math.PI * 2); g.fill(); g.stroke();
  } else {
    g.fillStyle = hair;
    g.beginPath();
    g.moveTo(-44, -18);
    g.quadraticCurveTo(-46, -56, 0, -60);
    g.quadraticCurveTo(46, -56, 44, -18);
    g.quadraticCurveTo(20, -32, 0, -34);
    g.quadraticCurveTo(-22, -32, -44, -18);
    g.closePath();
    g.fill(); g.stroke();
  }
  g.restore();
}

function drawDetailedOutfit(g, ch) {
  const outfit = ch.outfit || 'creator_smart_casual';
  const robe = ch.robe || ch.outfitColors?.primary || '#1F2937';
  const trim = ch.trim || ch.outfitColors?.accent || '#76B900';

  g.save();
  // Neck + collar shadow
  g.fillStyle = ch.skin || '#F2C9A5';
  g.strokeStyle = INK;
  g.lineWidth = 3.2;
  roundRectPath(g, -13, 18, 26, 22, 6); g.fill(); g.stroke();
  g.fillStyle = 'rgba(0,0,0,0.16)';
  g.fillRect(-12, 20, 24, 8);

  if (outfit === 'moto_leather_jacket' || outfit === 'leather_jacket') {
    // Jensen Huang's iconic Tom Ford / black moto leather jacket
    const jg = g.createLinearGradient(-48, 30, 48, 108);
    jg.addColorStop(0, '#272A30');
    jg.addColorStop(0.5, '#14161A');
    jg.addColorStop(1, '#0B0C0E');
    g.fillStyle = jg;
    g.strokeStyle = INK;
    g.lineWidth = 3.8;
    roundRectPath(g, -48, 32, 96, 76, 20);
    g.fill(); g.stroke();

    // Quilted horizontal leather shoulder pads
    g.strokeStyle = '#3F444E'; g.lineWidth = 2.2;
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.moveTo(-44, 40 + i * 7); g.lineTo(-22, 40 + i * 7);
      g.moveTo(22, 40 + i * 7); g.lineTo(44, 40 + i * 7);
      g.stroke();
    }

    // Matte black crew-neck tee + stand-up Mandarin snap collar
    g.fillStyle = '#090A0C';
    g.beginPath(); g.moveTo(-18, 32); g.quadraticCurveTo(0, 52, 18, 32); g.closePath(); g.fill();
    g.strokeStyle = '#4B5563'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(-22, 32); g.lineTo(-16, 46); g.moveTo(22, 32); g.lineTo(16, 46); g.stroke();

    // Metallic silver center zipper + angled chest zip pockets
    g.strokeStyle = '#CBD5E1'; g.lineWidth = 3.2;
    g.beginPath(); g.moveTo(0, 46); g.lineTo(0, 106); g.stroke();
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(-34, 62); g.lineTo(-14, 58);
    g.moveTo(14, 58); g.lineTo(34, 62);
    g.stroke();
    // Silver snap button at collar
    g.fillStyle = '#E2E8F0';
    g.beginPath(); g.arc(-18, 38, 3.2, 0, Math.PI * 2); g.fill();
  } else if (outfit === 'diner_waiter_apron' || outfit === 'apron') {
    // 1993 Denny's dishwasher shirt + crisp white bib apron + name tag
    g.fillStyle = '#475569';
    g.strokeStyle = INK; g.lineWidth = 3.6;
    roundRectPath(g, -44, 32, 88, 74, 18); g.fill(); g.stroke();
    // Shirt collar
    g.fillStyle = '#E2E8F0';
    g.beginPath(); g.moveTo(-18, 32); g.lineTo(-4, 46); g.lineTo(-14, 52); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(18, 32); g.lineTo(4, 46); g.lineTo(14, 52); g.closePath(); g.fill(); g.stroke();
    // White apron bib + straps + pocket
    g.fillStyle = '#F8FAFC';
    roundRectPath(g, -28, 48, 56, 58, 6); g.fill(); g.stroke();
    g.strokeStyle = '#E2E8F0'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(-22, 34); g.lineTo(-22, 50); g.moveTo(22, 34); g.lineTo(22, 50); g.stroke();
    g.strokeStyle = '#CBD5E1'; g.lineWidth = 2;
    g.strokeRect(-18, 74, 36, 20);
    // Yellow Denny's-style name badge
    g.fillStyle = '#FACC15'; g.strokeStyle = INK; g.lineWidth = 1.8;
    g.fillRect(6, 54, 18, 10); g.strokeRect(6, 54, 18, 10);
  } else if (outfit === 'wall_street_suit' || outfit === 'suit') {
    // Structured Wall Street navy suit + crisp shirt + silk tie + pocket square
    g.fillStyle = robe;
    g.strokeStyle = INK; g.lineWidth = 3.6;
    roundRectPath(g, -46, 32, 92, 76, 18); g.fill(); g.stroke();
    g.fillStyle = '#F8FAFC';
    g.beginPath(); g.moveTo(-16, 32); g.lineTo(0, 68); g.lineTo(16, 32); g.closePath(); g.fill();
    // Tie
    g.fillStyle = trim;
    g.beginPath(); g.moveTo(-4, 38); g.lineTo(4, 38); g.lineTo(6, 66); g.lineTo(0, 74); g.lineTo(-6, 66); g.closePath(); g.fill();
    // Notched lapels
    g.strokeStyle = '#0F172A'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(-22, 34); g.lineTo(-28, 52); g.lineTo(-4, 68); g.moveTo(22, 34); g.lineTo(28, 52); g.lineTo(4, 68); g.stroke();
    // Pocket square
    g.fillStyle = '#FFFFFF';
    g.beginPath(); g.moveTo(16, 56); g.lineTo(26, 52); g.lineTo(30, 58); g.closePath(); g.fill();
  } else if (outfit === 'silicon_90s_shirt') {
    // 1990s Silicon Valley tucked button-down + pocket pen + lanyard
    g.fillStyle = '#DBEAFE';
    g.strokeStyle = INK; g.lineWidth = 3.6;
    roundRectPath(g, -44, 32, 88, 74, 18); g.fill(); g.stroke();
    g.strokeStyle = '#93C5FD'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(0, 38); g.lineTo(0, 104); g.stroke();
    // Lanyard
    g.strokeStyle = '#2563EB'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(-14, 34); g.lineTo(0, 68); g.lineTo(14, 34); g.stroke();
    g.fillStyle = '#FFFFFF'; g.strokeStyle = INK; g.lineWidth = 2;
    g.fillRect(-10, 68, 20, 14); g.strokeRect(-10, 68, 20, 14);
  } else if (outfit === 'turtleneck_minimal') {
    // Signature black mock turtleneck (Steve Jobs)
    g.fillStyle = '#09090B';
    g.strokeStyle = INK; g.lineWidth = 3.6;
    roundRectPath(g, -44, 34, 88, 74, 18); g.fill(); g.stroke();
    // High turtleneck collar
    roundRectPath(g, -17, 24, 34, 18, 6); g.fill(); g.stroke();
    g.strokeStyle = '#27272A'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-14, 32); g.lineTo(14, 32); g.stroke();
  } else if (outfit === 'female_executive_blazer') {
    // Crisp white/cream executive blazer + pearl necklace (Colette Kress CFO)
    g.fillStyle = robe;
    g.strokeStyle = INK; g.lineWidth = 3.6;
    roundRectPath(g, -44, 32, 88, 76, 18); g.fill(); g.stroke();
    // Silk inner blouse
    g.fillStyle = trim;
    g.beginPath(); g.moveTo(-16, 32); g.lineTo(0, 74); g.lineTo(16, 32); g.closePath(); g.fill();
    // Pearl necklace
    g.fillStyle = '#FFFFFF'; g.strokeStyle = '#94A3B8'; g.lineWidth = 1.5;
    for (let px = -10; px <= 10; px += 5) {
      g.beginPath(); g.arc(px, 38 + (10 - Math.abs(px)) * 0.4, 2.5, 0, Math.PI * 2); g.fill(); g.stroke();
    }
  } else if (outfit === 'press_trench_coat') {
    // Investigative journalist khaki trench coat + red PRESS badge
    g.fillStyle = robe;
    g.strokeStyle = INK; g.lineWidth = 3.6;
    roundRectPath(g, -46, 32, 92, 76, 18); g.fill(); g.stroke();
    g.fillStyle = '#F8FAFC';
    g.beginPath(); g.moveTo(-14, 32); g.lineTo(0, 64); g.lineTo(14, 32); g.closePath(); g.fill();
    // Red PRESS tag
    g.fillStyle = '#DC2626'; g.strokeStyle = INK; g.lineWidth = 2;
    roundRectPath(g, -34, 54, 26, 15, 3); g.fill(); g.stroke();
    g.fillStyle = '#FFFFFF'; g.font = '900 8px sans-serif'; g.textAlign = 'center';
    g.fillText('PRESS', -21, 64);
  } else if (outfit === 'tech_hoodie_bright') {
    // Bright cobalt tech hoodie + drawstrings + AI badge (DeepSeek)
    g.fillStyle = robe;
    g.strokeStyle = INK; g.lineWidth = 3.6;
    roundRectPath(g, -46, 32, 92, 76, 20); g.fill(); g.stroke();
    // Hoodie collar & white drawstrings
    g.fillStyle = '#1E3A8A';
    g.beginPath(); g.ellipse(0, 36, 20, 8, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = '#F8FAFC'; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(-8, 42); g.lineTo(-8, 66); g.moveTo(8, 42); g.lineTo(8, 66); g.stroke();
    // Glowing cyan AI chip icon
    g.fillStyle = trim; g.beginPath(); g.arc(20, 62, 6, 0, Math.PI * 2); g.fill();
  } else {
    // creator_smart_casual (Ray Review Host: charcoal blazer + emerald tee + wireless lapel mic)
    g.fillStyle = robe;
    g.strokeStyle = INK; g.lineWidth = 3.6;
    roundRectPath(g, -46, 32, 92, 76, 18); g.fill(); g.stroke();
    g.fillStyle = '#111827';
    g.beginPath(); g.moveTo(-16, 32); g.lineTo(-10, 106); g.lineTo(10, 106); g.lineTo(16, 32); g.closePath(); g.fill();
    // Emerald accent bar + lapel mic
    g.fillStyle = trim; g.fillRect(-10, 50, 20, 4);
    g.fillStyle = '#0F172A'; g.strokeStyle = '#94A3B8'; g.lineWidth = 1.6;
    roundRectPath(g, -24, 52, 10, 14, 3); g.fill(); g.stroke();
    g.fillStyle = '#22C55E'; g.beginPath(); g.arc(-19, 56, 2, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

function drawDetailedProp(g, propName) {
  if (!propName) return;
  g.save();
  g.strokeStyle = INK;
  g.lineWidth = 2.4;
  if (propName === 'gpu' || propName === 'chip') {
    // Detailed NVIDIA Blackwell/H100-style GPU module
    g.fillStyle = '#0F172A';
    roundRectPath(g, -22, -16, 44, 32, 4); g.fill(); g.stroke();
    g.fillStyle = '#76B900'; g.fillRect(-15, -10, 30, 20);
    g.fillStyle = '#1E293B'; g.fillRect(-9, -6, 18, 12);
    g.strokeStyle = '#A3E635'; g.lineWidth = 1.5;
    g.strokeRect(-12, -8, 24, 16);
  } else if (propName === 'plate') {
    g.fillStyle = '#F8FAFC';
    g.beginPath(); g.ellipse(0, 0, 20, 12, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = '#CBD5E1'; g.beginPath(); g.ellipse(0, 0, 12, 6, 0, 0, Math.PI * 2); g.stroke();
  } else if (propName === 'notebook' || propName === 'mic') {
    g.fillStyle = '#1E293B';
    roundRectPath(g, -13, -17, 26, 32, 4); g.fill(); g.stroke();
    g.fillStyle = '#76B900'; g.fillRect(-8, -11, 16, 5);
  }
  g.restore();
}

export function drawCinemaCharacter(g, idOrSpec, opts = {}) {
  const ch = typeof idOrSpec === 'string' ? (REGISTRY.get(idOrSpec) || { id: idOrSpec, name: idOrSpec, style: 'editorial_2d' }) : idOrSpec;
  const {
    x = 960,
    y = 700,
    scale = 1.0,
    facing = 1,
    expr = 'neutral',
    speaking = false,
    viseme = null,
    t = 0,
    showNameplate = true,
    actPose = null,
  } = opts;

  const bob = Math.sin(t * (speaking ? 8.0 : 2.6) + (ch.seed || 0)) * (speaking ? 3.2 : 1.6);
  const bx = actPose?.bodyOffset?.x || 0;
  const by = actPose?.bodyOffset?.y || 0;
  const tilt = actPose?.tilt || 0;
  const skin = ch.skin || '#F2C9A5';
  const editorial = ch.style !== 'chibi';

  g.save();
  g.translate(x + bx, y + by + bob);
  g.scale(scale, scale);

  // Soft studio ground shadow
  g.fillStyle = 'rgba(0,0,0,0.26)';
  g.beginPath(); g.ellipse(0, 124, 52, 12, 0, 0, Math.PI * 2); g.fill();

  g.save();
  g.rotate(tilt);
  g.scale(facing < 0 ? -1 : 1, 1);

  // Layer 0: Back hair (for long hairstyles)
  g.save();
  g.translate(0, -18);
  drawBackHair(g, ch);
  g.restore();

  // Layer 1: Legs & shoes (overridable by action-cinema)
  if (actPose?.legsOverride) {
    actPose.legsOverride(g, { skin, ch, t });
  } else {
    g.fillStyle = '#1E293B';
    g.strokeStyle = INK;
    g.lineWidth = 3.4;
    roundRectPath(g, -28, 102, 22, 22, 7); g.fill(); g.stroke();
    roundRectPath(g, 6, 102, 22, 22, 7); g.fill(); g.stroke();
  }

  // Layer 2: Detailed Torso / Outfit scaled by body build ('slim'|'broad'|'short'|'tall')
  const buildSpec = BUILD_SPECS[ch.build || 'medium'] || BUILD_SPECS.medium;
  g.save();
  g.scale(buildSpec.sx, buildSpec.sy);
  if (typeof ch.drawOutfit === 'function') {
    ch.drawOutfit(g, ch, t);
  } else {
    drawDetailedOutfit(g, ch);
  }
  g.restore();

  // Layer 3: Sculpted Head + Layered Hair + 16-Expression Viseme Face
  g.save();
  g.translate(0, -22);
  drawHeadShape(g, ch, skin);
  drawLayeredHair(g, ch);
  drawCinemaFace(g, {
    expr,
    speaking,
    viseme,
    facing,
    t,
    glasses: !!ch.glasses,
    glassesStyle: ch.glassesStyle || 'rectangular_rimless',
    age: ch.age || 'adult',
    browColor: ch.browColor || (ch.age === 'senior' ? '#475569' : INK),
    beard: ch.beard || 'none',
    skin,
    editorial,
  });
  g.restore();

  // Layer 4: Articulated Sleeves + Expressive Hands + Prop (overridable by action-cinema)
  if (actPose?.handsOverride) {
    actPose.handsOverride(g, { skin, ch, t });
  } else {
    const handBob = Math.sin(t * 4.2 + (ch.seed || 0)) * 3.5;
    const sleeveColor = ch.outfit === 'moto_leather_jacket' ? '#14161A' : (ch.robe || '#334155');
    const armX = Math.round(42 * buildSpec.sx);
    // Left arm sleeve + articulated hand with thumb
    g.strokeStyle = INK; g.lineWidth = 3.4; g.fillStyle = sleeveColor;
    roundRectPath(g, -armX - 18, 42, 18, 36, 9); g.fill(); g.stroke();
    drawArticulatedHand(g, -armX - 9, 80 + handBob, skin, -1);

    // Right arm sleeve + prop + articulated hand with thumb
    g.fillStyle = sleeveColor;
    roundRectPath(g, armX, 42, 18, 34, 9); g.fill(); g.stroke();
    g.save();
    g.translate(armX + 12, 72 - handBob);
    if (typeof ch.drawProp === 'function') ch.drawProp(g, ch, t);
    else drawDetailedProp(g, ch.prop);
    drawArticulatedHand(g, 0, 6, skin, 1);
    g.restore();
  }

  // Layer 4.5: Action FX Overlay
  if (actPose?.fxOverlay) {
    actPose.fxOverlay(g, { ch, t });
  }
  g.restore();

  // Layer 5: Above-Head Scroll Nameplate (NEVER collides with bottom karaoke captions)
  const headTop = -84;
  let nameplateRect = null;
  if (showNameplate && ch.name) {
    g.save();
    g.font = '800 18px "Be Vietnam Pro", sans-serif';
    const tw = g.measureText(ch.name).width;
    const pw = Math.max(114, tw + 36);
    const ph = 32;
    const py = headTop - 36 - ph;
    const px = -pw / 2;
    nameplateRect = { x: x + px * scale, y: py, w: pw, h: ph };

    g.fillStyle = '#FBF4E4';
    g.strokeStyle = '#3B2F2F';
    g.lineWidth = 3;
    roundRectPath(g, px, py, pw, ph, 10);
    g.fill(); g.stroke();

    g.fillStyle = '#D4A853';
    g.beginPath(); g.arc(px + 4, py + ph / 2, 5, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.arc(px + pw - 4, py + ph / 2, 5, 0, Math.PI * 2); g.fill(); g.stroke();

    g.fillStyle = '#1C1917';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(ch.name, 0, py + ph / 2 + 1);
    g.restore();
  }

  g.restore();
  return { headTop, nameplateRect };
}

export function generateCastPreviewHtml(castIds = listCharacters()) {
  const cards = castIds
    .map((id) => {
      const ch = getCharacter(id);
      return `<div class="card"><h3>${ch?.name || id}</h3><code>${id}</code></div>`;
    })
    .join('\n');
  return `<!doctype html><html><head><meta charset="utf-8"><title>Ray Review Cast Preview</title>
<style>body{background:#111;color:#fff;font-family:sans-serif;padding:24px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px}.card{background:#1e2228;padding:16px;border-radius:12px}</style>
</head><body><h1>Cast Preview (${castIds.length})</h1><div class="grid">${cards}</div></body></html>`;
}
