// The listener keeps both feet on the street. Aim the camera at the
// speaker and move the optical centre into the space left by the scroll.
import { speak, part } from './world/actors.js';

const clamp = (v, l, h) => Math.max(l, Math.min(v, h));
export function framing(player, eye, figure, paper, width, height) {
  const { actor, mesh } = figure;
  const below = width <= height || (width <= 660 && height >= 510);
  const openW = below ? width : Math.max(width * 0.25, paper.left - 18);
  // Keep the same sight line when a shorter answer replaces a long greeting.
  const openH = below ? Math.max(height * 0.22, Math.min(paper.top - 17, height * 0.425)) : height;
  const scale = mesh.scale.y;
  const dx = actor.x - player.x,
    dz = actor.z - player.z;
  const dy = mesh.position.y + scale * (actor.art === 20 ? 0.976 : 1.271) - eye;
  const distance = Math.hypot(dx, dz, dy);
  const focal = (height * 0.5) / Math.tan(((width < height ? 35 : 28.5) * Math.PI) / 180);
  // In a narrow gap keep room around hats, shoulders and carried goods.
  const pixels = Math.min(openH / (below ? 1.442 : 1.883), openW / 1.587) / scale;
  return {
    zoom: clamp((distance * pixels) / focal, 0.274, 5.32),
    yaw: Math.atan2(dx, -dz),
    pitch: Math.atan2(dy, Math.hypot(dx, dz)),
    shiftX: (width - openW) * 0.5,
    shiftY: (height - openH) * 0.5
  };
}

export function conversations(scene, town, player, state, wind, soft) {
  const { camera } = scene;
  let focus,
    card,
    next = 0,
    content = 0;
  function release() {
    if (!focus) return false;
    part(focus.figure);
    focus = null;
    scene.lensAt(1, 0, 0);
    return true;
  }
  function frame(meeting, now, active) {
    if (meeting !== focus) {
      release();
      focus = meeting;
      focus.start = now;
      content = -1;
    }
    if (content !== focus.turn || card.width !== innerWidth || card.height !== innerHeight) {
      content = focus.turn;
      card = { paper: meeting.dialog.getBoundingClientRect(), width: innerWidth, height: innerHeight };
      next = 0;
    }
    if (now < next && !scene.display?.failed) return;
    const t = (now - focus.start) * 0.001;
    const speech = (now - focus.changed) * 0.001;
    const { figure: f } = focus;
    const eye = town.elevation(player) + 1.605;
    speak(f, player, eye, active ? t : 0, active && focus.talking ? speech : 0);
    const view = framing(player, eye, f, card.paper, innerWidth, innerHeight);
    camera.position.set(player.x, eye, player.z);
    camera.rotation.set(view.pitch, -view.yaw, 0);
    scene.lensAt(view.zoom, view.shiftX, view.shiftY);
    scene.render({ ...state, turn: 0, motion: 0, intro: 0, strength: 0 });
    wind(now);
    // Stop the rest of the town and its clocks while the reader lingers.
    // A slower cadence after the greeting also cuts the cost on phones.
    const greeting = speech < 3.8;
    const interval = scene.paper?.fast ? (greeting ? 45 : 95) : soft ? 385 : greeting ? 52 : 141;
    next = active ? now + interval : Infinity;
  }
  return { frame, release };
}
