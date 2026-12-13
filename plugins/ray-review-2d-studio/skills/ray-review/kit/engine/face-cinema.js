/**
 * Unified 16-expression cinema face renderer with real viseme lip-sync + editorial likeness features.
 * Supports both 'editorial_2d' (realistic 2D portrait eyes, nose, age lines, glassesStyle, beard)
 * and 'chibi' modes. Mouth strictly closes when speaking === false or during silence gaps.
 */

export const EXPRESSIONS = [
  'neutral', 'happy', 'smug', 'cakhia',
  'shock', 'skeptic', 'derp', 'moneyEyes',
  'crying', 'angry', 'sad', 'worried',
  'panic', 'deadpan', 'love', 'sleepy',
];

const INK = '#1C1917';

export function resolveMouthShape(expr = 'neutral', speaking = false, visemeAtT = null) {
  if (!speaking || !visemeAtT || visemeAtT === 'REST' || visemeAtT === 'M') {
    return { shape: `closed_${expr}`, open: false };
  }
  const v = String(visemeAtT).toUpperCase();
  if (v === 'O' || v === 'U') return { shape: 'open_O', open: true };
  if (v === 'E' || v === 'I') return { shape: 'open_E', open: true };
  if (v === 'F' || v === 'V') return { shape: 'open_F', open: true };
  return { shape: 'open_A', open: true };
}

function drawGlasses(g, glassesStyle = 'rectangular_rimless') {
  g.save();
  if (glassesStyle === 'rectangular_rimless') {
    // Jensen Huang's signature thin dark rectangular frames with subtle lens sheen
    g.fillStyle = 'rgba(226,232,240,0.16)';
    g.strokeStyle = '#1E293B';
    g.lineWidth = 2.2;
    g.beginPath(); g.rect(-33, -12, 26, 15); g.fill(); g.stroke();
    g.beginPath(); g.rect(7, -12, 26, 15); g.fill(); g.stroke();
    // Nose bridge + temples
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(-7, -6); g.quadraticCurveTo(0, -9, 7, -6);
    g.moveTo(-33, -8); g.lineTo(-42, -6);
    g.moveTo(33, -8); g.lineTo(42, -6);
    g.stroke();
    // Subtle diagonal glass highlight
    g.strokeStyle = 'rgba(255,255,255,0.42)';
    g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(-29, 0); g.lineTo(-22, -9); g.moveTo(11, 0); g.lineTo(18, -9); g.stroke();
  } else if (glassesStyle === 'round_wire') {
    g.fillStyle = 'rgba(226,232,240,0.14)';
    g.strokeStyle = '#334155';
    g.lineWidth = 2.2;
    g.beginPath(); g.arc(-18, -4, 12, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.arc(18, -4, 12, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-6, -4); g.lineTo(6, -4); g.stroke();
  } else {
    // thick_acetate
    g.fillStyle = 'rgba(255,255,255,0.14)';
    g.strokeStyle = '#111827';
    g.lineWidth = 3.2;
    g.beginPath(); g.rect(-32, -13, 25, 17); g.fill(); g.stroke();
    g.beginPath(); g.rect(7, -13, 25, 17); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-7, -5); g.lineTo(7, -5); g.stroke();
  }
  g.restore();
}

export function drawCinemaFace(g, opts = {}) {
  const rawExpr = opts.expr || 'neutral';
  const EXPR_ALIAS = {
    shocked: 'shock',
    smirk: 'smug',
    confident: 'happy',
    tense: 'worried',
    amazed: 'shock',
    serious: 'neutral',
  };
  const expr = EXPR_ALIAS[rawExpr] || rawExpr;
  const {
    speaking = false,
    viseme = null,
    facing = 1,
    t = 0,
    glasses = false,
    glassesStyle = 'rectangular_rimless',
    age = 'adult',
    browColor = INK,
    beard = 'none',
    skin = '#F2C9A5',
    editorial = true,
  } = opts;

  const blink = Math.sin(t * 1.45) > 0.985 && expr !== 'shock' && expr !== 'panic';

  g.save();

  // Subtle cheekbone shading (natural warmth)
  g.fillStyle = expr === 'angry' || expr === 'panic' ? 'rgba(220,60,60,0.26)' : 'rgba(217,119,102,0.16)';
  g.beginPath(); g.ellipse(-26, 12, 10, 5, -0.1, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(26, 12, 10, 5, 0.1, 0, Math.PI * 2); g.fill();

  // Age lines & facial structure for middle/senior real-life figures (e.g. Jensen Huang CEO)
  if (editorial && (age === 'senior' || age === 'middle')) {
    g.strokeStyle = 'rgba(120,75,55,0.34)';
    g.lineWidth = 1.6;
    g.lineCap = 'round';
    // Nasolabial smile/character lines
    g.beginPath();
    g.moveTo(-14, 11); g.quadraticCurveTo(-20, 20, -17, 29);
    g.moveTo(14, 11); g.quadraticCurveTo(20, 20, 17, 29);
    g.stroke();
    if (age === 'senior') {
      // Subtle under-eye & forehead maturity lines
      g.beginPath();
      g.moveTo(-24, 5); g.quadraticCurveTo(-17, 7, -11, 5);
      g.moveTo(11, 5); g.quadraticCurveTo(17, 7, 24, 5);
      g.moveTo(-14, -27); g.quadraticCurveTo(0, -29, 14, -27);
      g.stroke();
    }
  }

  // Eyes (sculpted almond/editorial eyes with iris + specular shine)
  const drawEye = (ex, side) => {
    g.save();
    g.translate(ex, -4);
    g.strokeStyle = INK;
    g.fillStyle = INK;
    g.lineWidth = 2.8;
    g.lineCap = 'round';

    if (blink || expr === 'sleepy') {
      g.beginPath(); g.moveTo(-8, 1); g.quadraticCurveTo(0, 4, 8, 1); g.stroke();
    } else if (expr === 'happy' || expr === 'love') {
      if (expr === 'love') {
        g.fillStyle = '#E53935';
        g.beginPath(); g.arc(-3, -2, 4.5, 0, Math.PI * 2); g.arc(3, -2, 4.5, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.moveTo(-7.2, 0); g.lineTo(0, 8); g.lineTo(7.2, 0); g.fill();
      } else {
        g.beginPath(); g.arc(0, 3, 7.5, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
      }
    } else if (expr === 'moneyEyes') {
      g.fillStyle = '#15803D';
      g.font = '900 18px "Montserrat", sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('$', 0, 0);
    } else if (expr === 'shock' || expr === 'panic') {
      g.fillStyle = '#FFFFFF';
      g.beginPath(); g.ellipse(0, 0, 9, 8.5, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = INK;
      g.beginPath(); g.arc(0, 0, expr === 'panic' ? 2.4 : 3.4, 0, Math.PI * 2); g.fill();
    } else if (expr === 'derp') {
      g.fillStyle = '#FFFFFF';
      g.beginPath(); g.arc(0, 0, 7.5, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = INK;
      g.beginPath(); g.arc(side * 3.5, side * -2, 3, 0, Math.PI * 2); g.fill();
    } else if (expr === 'deadpan' || expr === 'skeptic' || expr === 'cakhia' || expr === 'smug') {
      g.fillStyle = '#FFFFFF';
      g.beginPath(); g.ellipse(0, 0, 8.5, 5.8, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#2B1E19';
      g.beginPath(); g.arc(1.2, 0.5, 3.8, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#FFFFFF';
      g.beginPath(); g.arc(0, -1, 1.3, 0, Math.PI * 2); g.fill();
      // Upper half-lid
      g.fillStyle = skin;
      g.fillRect(-10, -8, 20, 6);
      g.strokeStyle = INK; g.lineWidth = 2.6;
      g.beginPath(); g.moveTo(-9, -2); g.lineTo(9, -2); g.stroke();
    } else {
      // Natural editorial portrait eye (sclera + dark iris + specular highlight + upper lash line)
      g.fillStyle = '#FFFFFF';
      g.beginPath(); g.ellipse(0, 0, 8.2, 5.6, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#241813';
      g.beginPath(); g.arc(0.8, 0, 4.1, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#FFFFFF';
      g.beginPath(); g.arc(-0.8, -1.5, 1.4, 0, Math.PI * 2); g.fill();
      g.strokeStyle = INK; g.lineWidth = 2.6;
      g.beginPath(); g.moveTo(-8.5, -1); g.quadraticCurveTo(0, -7, 8.5, -1); g.stroke();
    }

    if (expr === 'crying') {
      g.fillStyle = '#4FC3F7';
      g.beginPath(); g.rect(-3, 6, 6, 16 + Math.sin(t * 14) * 3); g.fill();
    }
    g.restore();
  };

  drawEye(-18, -1);
  drawEye(18, 1);

  // Sculpted Eyebrows (tinted by character's browColor/hair so silver-haired CEO looks authentic)
  g.strokeStyle = browColor;
  g.lineWidth = 3.6;
  g.lineCap = 'round';
  if (expr === 'angry') {
    g.lineWidth = 4.2;
    g.beginPath(); g.moveTo(-29, -19); g.lineTo(-8, -9); g.moveTo(29, -19); g.lineTo(8, -9); g.stroke();
  } else if (expr === 'sad' || expr === 'worried' || expr === 'crying' || expr === 'panic') {
    g.lineWidth = 3.8;
    g.beginPath(); g.moveTo(-28, -11); g.lineTo(-9, -20); g.moveTo(28, -11); g.lineTo(9, -20); g.stroke();
  } else if (expr === 'skeptic' || expr === 'cakhia' || expr === 'smug') {
    g.lineWidth = 3.8;
    g.beginPath(); g.moveTo(-27, -14); g.lineTo(-10, -14); g.moveTo(9, -21); g.lineTo(28, -13); g.stroke();
  } else if (expr === 'shock') {
    g.lineWidth = 3.8;
    g.beginPath(); g.moveTo(-27, -23); g.quadraticCurveTo(-18, -27, -9, -22); g.moveTo(9, -22); g.quadraticCurveTo(18, -27, 27, -23); g.stroke();
  } else {
    g.beginPath();
    g.moveTo(-27, -15); g.quadraticCurveTo(-18, -18, -10, -15);
    g.moveTo(10, -15); g.quadraticCurveTo(18, -18, 27, -15);
    g.stroke();
  }

  // Editorial Nose (clean bridge + subtle shadow tip)
  if (editorial) {
    g.strokeStyle = 'rgba(92,58,42,0.65)';
    g.lineWidth = 2.2;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(0, -4);
    g.lineTo(-1.5, 9);
    g.quadraticCurveTo(1, 12.5, 5, 10.5);
    g.stroke();
  }

  // Glasses (layered over nose bridge)
  if (glasses) {
    drawGlasses(g, glassesStyle);
  }

  // Facial hair / beard
  if (beard === 'stubble') {
    g.fillStyle = 'rgba(30,41,59,0.14)';
    g.beginPath(); g.arc(0, 22, 24, 0.1 * Math.PI, 0.9 * Math.PI); g.fill();
  } else if (beard === 'goatee') {
    g.fillStyle = browColor;
    g.beginPath(); g.moveTo(-11, 28); g.quadraticCurveTo(0, 40, 11, 28); g.closePath(); g.fill();
  }

  // Mouth (strictly closed during pause or speaking=false)
  const mouth = resolveMouthShape(expr, speaking, viseme);
  g.strokeStyle = INK;
  g.lineWidth = 2.8;
  g.lineCap = 'round';
  if (mouth.open) {
    g.fillStyle = '#7F1D1D';
    g.beginPath();
    if (mouth.shape === 'open_O') {
      g.ellipse(0, 24, 6.2, 8.0, 0, 0, Math.PI * 2);
    } else if (mouth.shape === 'open_E') {
      g.ellipse(0, 23, 11, 5.2, 0, 0, Math.PI * 2);
    } else if (mouth.shape === 'open_F') {
      g.rect(-8, 20, 16, 4.8);
    } else {
      g.ellipse(0, 24, 9.5, 6.8, 0, 0, Math.PI * 2);
    }
    g.fill();
    // Upper teeth bar for crisp animation
    g.fillStyle = '#FFFFFF';
    g.fillRect(-6, 19.5, 12, 2.8);
    g.stroke();
  } else {
    g.beginPath();
    if (expr === 'happy' || expr === 'love' || expr === 'moneyEyes') {
      g.moveTo(-11, 21); g.quadraticCurveTo(0, 30, 11, 21);
    } else if (expr === 'smug' || expr === 'cakhia') {
      g.moveTo(-10, 23); g.quadraticCurveTo(2, 27, 12, 18);
    } else if (expr === 'sad' || expr === 'worried' || expr === 'crying' || expr === 'angry') {
      g.moveTo(-10, 26); g.quadraticCurveTo(0, 19, 10, 26);
    } else if (expr === 'shock' || expr === 'panic') {
      g.ellipse(0, 24, 5.5, 4.5, 0, 0, Math.PI * 2);
    } else {
      g.moveTo(-9, 23); g.quadraticCurveTo(0, 25, 9, 23);
    }
    g.stroke();
  }

  // Upright Comic FX (un-flip locally if character is mirrored)
  if (expr === 'shock' || expr === 'panic' || expr === 'worried' || expr === 'angry') {
    g.save();
    g.translate(46, -34);
    if (facing < 0) g.scale(-1, 1);
    if (expr === 'shock' || expr === 'panic') {
      g.fillStyle = '#FACC15';
      g.strokeStyle = INK;
      g.lineWidth = 2.6;
      g.font = '900 28px "Montserrat", sans-serif';
      g.textAlign = 'center';
      g.strokeText('!', 0, 0);
      g.fillText('!', 0, 0);
    } else if (expr === 'worried') {
      g.fillStyle = '#38BDF8';
      g.strokeStyle = INK;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(0, -10); g.quadraticCurveTo(7, 2, 0, 8); g.quadraticCurveTo(-7, 2, 0, -10);
      g.fill(); g.stroke();
    } else if (expr === 'angry') {
      g.strokeStyle = '#EF4444';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(-6, -6); g.lineTo(-2, -2); g.lineTo(-6, 2);
      g.moveTo(6, -6); g.lineTo(2, -2); g.lineTo(6, 2);
      g.stroke();
    }
    g.restore();
  }

  g.restore();
}
