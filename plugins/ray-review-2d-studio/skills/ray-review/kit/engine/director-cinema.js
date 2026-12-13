/**
 * World-space Data-Driven Director: resolves word-synced beats, renders set/media/cast/actions/overlays.
 */
import { clamp, toStageXY } from './core.js';
import { computeCameraTransform, applyCameraTransform } from './camera-cinema.js';
import { drawCinemaCharacter } from './cast-cinema.js';
import { computeActionPose } from './action-cinema.js';
import { drawSet } from './sets-cinema.js';
import { drawRealMedia } from './media-cinema.js';
import { drawOverlays } from './explainer-cinema.js';

export function resolveActiveBeats(shot, globalT, words = []) {
  const exprOverrides = new Map();
  let camOverride = null;
  let stamp = null;
  let actionOverride = null;
  let beatLocalT = 0;

  const beats = Array.isArray(shot?.beats) ? shot.beats : [];
  const cast = Array.isArray(shot?.cast) ? shot.cast : [];
  const defaultSpeaker = cast.find((c) => c.speaking)?.id || cast[0]?.id || null;

  for (const b of beats) {
    let triggerT = shot.start ?? 0;
    if (typeof b.at === 'number') {
      triggerT = (shot.start ?? 0) + b.at;
    } else if (typeof b.at === 'string' && Array.isArray(words)) {
      const needle = b.at.toLowerCase();
      const match = words.find(
        (w) =>
          w.end >= (shot.start ?? 0) - 0.1 &&
          w.start <= (shot.end ?? 99999) + 0.1 &&
          String(w.word || w.text || '').toLowerCase().includes(needle),
      );
      if (!match) continue;
      triggerT = match.start;
    }
    if (globalT < triggerT) continue;

    beatLocalT = Math.max(0, globalT - triggerT);
    if (b.expr) {
      if (b.who === 'all') {
        for (const c of cast) exprOverrides.set(c.id, b.expr);
      } else {
        const who = b.who || defaultSpeaker;
        if (who) exprOverrides.set(who, b.expr);
      }
    }
    if (b.cam) camOverride = b.cam;
    if (b.stamp) stamp = b.stamp;
    if (b.action) actionOverride = b.action;
  }

  return { exprOverrides, camOverride, stamp, actionOverride, beatLocalT };
}

export function findVisemeAtTime(visemes, globalT) {
  if (!Array.isArray(visemes)) return null;
  for (const v of visemes) {
    if (globalT >= v.start && globalT <= v.end) return v.shape || v.viseme || 'A';
  }
  return null;
}

export function renderWorldShot(g, shot, localT, globalT, stage, ctx = {}) {
  const { words = [], visemes = [], images = new Map(), lang = 'vi' } = ctx;
  const dur = Math.max(0.1, (shot.end ?? 3) - (shot.start ?? 0));
  const p = clamp(localT / dur, 0, 1);
  const beats = resolveActiveBeats(shot, globalT, words);
  const viseme = findVisemeAtTime(visemes, globalT);
  const camState = computeCameraTransform(shot, localT, dur, stage, beats);

  let creditText = null;
  const mediaSpec = shot.media || null;
  const mediaImg = mediaSpec?.src ? images.get(mediaSpec.src) || null : null;
  const resolvedMedia = mediaSpec && Array.isArray(mediaSpec.extras)
    ? { ...mediaSpec, extras: mediaSpec.extras.map((p) => (typeof p === 'string' ? images.get(p) : p)).filter(Boolean) }
    : mediaSpec;

  g.save();
  applyCameraTransform(g, camState, stage);

  // 1. Background: either full-bleed real-life cutaway/blurred_broll/collage or bespoke 2D set
  if (resolvedMedia && (resolvedMedia.mode === 'cutaway' || resolvedMedia.mode === 'blurred_broll' || resolvedMedia.mode === 'collage') && mediaImg) {
    const hostCast = (shot.cast || []).find((c) => c.speaking) || (shot.cast || [])[0] || { id: 'HOST', expr: 'neutral' };
    const hostDraw = (gg, hx, hy, hScale) =>
      drawCinemaCharacter(gg, hostCast.id, {
        x: hx,
        y: hy,
        scale: hScale,
        facing: hostCast.facing ?? 1,
        expr: beats.exprOverrides.get(hostCast.id) || hostCast.expr || 'neutral',
        speaking: !!hostCast.speaking,
        viseme,
        t: globalT,
        showNameplate: false,
      });
    const mRes = drawRealMedia(g, resolvedMedia, mediaImg, globalT, p, stage, hostDraw);
    creditText = mRes.creditText;
  } else {
    drawSet(g, globalT, shot.set || 'studio_default', stage, { mood: shot.mood || 'daylight', ...(shot.setOpts || {}) });
    if (resolvedMedia && resolvedMedia.mode === 'split_compare' && mediaImg) {
      const mRes = drawRealMedia(g, resolvedMedia, mediaImg, globalT, p, stage);
      creditText = mRes.creditText;
    }
  }

  // 2. Cast + Dual-Genre Acting (skip main stage cast only on full-bleed cutaway, where Host PiP acts instead)
  const isFullCutaway = mediaSpec && mediaSpec.mode === 'cutaway' && mediaImg;
  if (!isFullCutaway) {
    const actionSpec = beats.actionOverride || shot.do || null;
    const actors = Array.isArray(actionSpec?.who) ? actionSpec.who : actionSpec?.who ? [actionSpec.who] : [];
    const targetId = actionSpec?.target || null;

    const castList = shot.cast || [];
    const isPortraitCloseup = shot.size === 'closeup' && castList.length === 1;
    for (const c of castList) {
      const pt = toStageXY(c.x ?? 0.5, isPortraitCloseup ? 0.57 : (c.y ?? 0.66), stage);
      let actPose = null;
      if (actionSpec && actionSpec.type && actionSpec.type !== 'none') {
        if (actors.length === 0 || actors.includes(c.id)) {
          actPose = computeActionPose(actionSpec, 'actor', p, globalT);
        } else if (targetId === c.id) {
          actPose = computeActionPose(actionSpec, 'target', p, globalT);
        }
      }
      const charScale = isPortraitCloseup
        ? 1.75
        : (c.scale ?? 1.38) * (stage.W === 1080 ? 0.92 : 1.0);
      drawCinemaCharacter(g, c.id, {
        x: pt.x,
        y: pt.y,
        scale: charScale,
        facing: c.facing ?? 1,
        expr: beats.exprOverrides.get(c.id) || c.expr || 'neutral',
        speaking: !!c.speaking,
        viseme,
        t: globalT,
        showNameplate: c.showNameplate !== false,
        actPose,
      });
    }
  }

  // 3. Polaroid Real-Life Evidence Card on top of 2D scene
  if (mediaSpec && mediaSpec.mode === 'polaroid' && mediaImg) {
    const mRes = drawRealMedia(g, mediaSpec, mediaImg, globalT, p, stage);
    creditText = mRes.creditText;
  }

  g.restore();

  // 4. Data-driven Explainer Overlays: screen-space HUD, drawn after the camera so a
  // closeup push never crops a card, chart or checklist off the top of the frame.
  drawOverlays(g, shot.overlays || [], globalT, localT, stage, words, lang);
  return { creditText, activeStamp: beats.stamp || shot.stamp || null };
}
