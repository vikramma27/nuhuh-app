// Moon eyes, copied from the Nuhuh prototype (design/proto/eyes.js). Site change: placed by s.ex, s.ey, s.eu (overlay px) instead of the screen centre.
// His eyes are two moons, and their phase is his mood. There is no mouth: the type does the talking.
// top, low: how far a lid covers the moon. slope: >0 stern, <0 kind. smile: the moon wanes to a crescent.
// tense (0 except in effort): the lower lid rises towards the middle, so the eye narrows to a wedge.
export const MOODS = {
  watch: { top: .30, low: 0, slope: .10, smile: 0, tense: 0 }, listen: { top: .10, low: 0, slope: -.10, smile: 0, tense: 0 }, doubt: { top: .50, low: .14, slope: .28, smile: 0, tense: 0 },
  nope: { top: .58, low: .06, slope: .55, smile: 0, tense: 0 }, oh: { top: 0, low: 0, slope: 0, smile: 0, tense: 0 }, soft: { top: .14, low: 0, slope: -.34, smile: .30, tense: 0 },
  amused: { top: 0, low: 0, slope: 0, smile: 1, tense: 0 }, sleepy: { top: .74, low: 0, slope: -.10, smile: 0, tense: 0 }, shut: { top: 1.05, low: 0, slope: 0, smile: 0, tense: 0 },
  effort: { top: .30, low: .30, slope: .50, smile: 0, tense: .62 },   // being pushed and holding his ground: both lids squeeze in towards the middle
};
// Optional per-character fields on fig.eyes (none set = Nuhuh's moons, unchanged):
// tint: [centre, middle, rim] colours. pits: crater colour, or "" for a smooth eye. halo: "r,g,b" of the glow around it.
// squint: extra top lid on the eye at screen right only. oval: width / height of the eye.
// pupil: base width of a vertical slit pupil (0..1), its width follows the mood. ink: pupil colour.
const MOON = ["#fffaf0", "#f4e5ca", "#ccb48c"];
const S = 160, buf = document.createElement("canvas"); buf.width = buf.height = S; const b = buf.getContext("2d");
function moon(m, side, E) {
  const R = S * .46; b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = "source-over"; b.clearRect(0, 0, S, S); b.translate(S / 2, S / 2);
  const g = b.createRadialGradient(-R * .3, -R * .35, 0, 0, 0, R * 1.15); const t = E.tint || MOON; g.addColorStop(0, t[0]); g.addColorStop(.7, t[1]); g.addColorStop(1, t[2]);
  b.fillStyle = g; b.beginPath(); b.arc(0, 0, R, 0, 7); b.fill();
  b.globalCompositeOperation = "source-atop"; b.fillStyle = E.pits || "rgba(160,132,94,.17)";
  if (E.pits !== "") for (const [cx, cy, cr] of [[.35, -.2, .22], [-.25, .3, .28], [.2, .55, .14], [-.45, -.25, .13]]) { b.beginPath(); b.arc(cx * R * side, cy * R, cr * R, 0, 7); b.fill(); }
  if (E.pupil) {      // a slit pupil: thin when stern, wide and round when surprised or fond. Under the lids, so they still close over it.
    const d = Math.max(.12, Math.min(1, E.pupil - .35 * m.slope - .25 * m.top + .55 * Math.max(0, -m.slope) + (m.top < .02 && m.smile < .01 ? .62 : 0) + .4 * m.smile));
    b.fillStyle = E.ink || "#15110a"; b.beginPath(); b.ellipse(0, 0, R * .5 * d, R * .88, 0, 0, 7); b.fill();
    b.fillStyle = "rgba(255,255,250,.85)"; b.beginPath(); b.arc(-R * .30 * side, -R * .40, R * .11, 0, 7); b.fill(); }
  b.globalCompositeOperation = "destination-out"; b.fillStyle = "#000";
  const lid = Math.min(1.05, m.top + (side > 0 ? (E.squint || 0) * (1 - m.smile) * (m.top < 1 ? 1 : 0) : 0));
  const top = -R + 2 * R * lid, sl = m.slope * R * .55 * side, w = R * 1.3;
  if (lid > 0) { b.beginPath(); b.moveTo(-w, -w); b.lineTo(w, -w); b.lineTo(w, top - sl); b.quadraticCurveTo(0, top + R * .10, -w, top + sl); b.fill(); }
  if (m.low > .005) { const low = R - 2 * R * m.low, ls = (m.tense || 0) * R * .55 * side; b.beginPath(); b.moveTo(-w, w); b.lineTo(-w, low - ls); b.quadraticCurveTo(0, low - R * .12, w, low + ls); b.lineTo(w, w); b.fill(); }
  if (m.smile > .01) { b.beginPath(); b.arc(0, R * (2.35 - 1.75 * m.smile), R * 1.12, 0, 7); b.fill(); }
  return buf;
}
export function eyes(x, W, H, fig, s) {
  if (s.eyes < .01) return; const c = Math.cos(s.tilt), k = -Math.sin(s.tilt),   // the shader turns the head bitmap the other way round from canvas rotate(), so follow it
    E = fig.eyes, R = E.r, glow = E.halo || "255,236,205", ov = E.oval || 1, open = Math.max(0, 1 - s.top);
  for (const side of [-1, 1]) {
    let px = side * fig.eyes.x + s.nx + s.gx * .024, py = fig.eyes.y - fig.neck + s.ny + s.gy * .020;
    [px, py] = [px * c - py * k, px * k + py * c]; py += fig.neck; px = px * s.lean + s.shift; py = (py - .12) * s.lean + .12 + s.drop;
    x.save(); x.globalAlpha = s.eyes * (1 - .85 * s.flood) * (1 - s.front); x.translate(s.ex + px * s.eu, s.ey + (py - s.lift) * s.eu); x.scale(s.eu * s.lean, s.eu * s.lean); x.rotate(-s.tilt);
    const o = x.createRadialGradient(0, 0, R * .6, 0, 0, R * 3.2); o.addColorStop(0, `rgba(${glow},${.15 * open})`); o.addColorStop(1, `rgba(${glow},0)`); x.fillStyle = o; x.fillRect(-R * 4, -R * 4, R * 8, R * 8);
    if (open < .12) { x.strokeStyle = `rgba(240,222,190,${.62 * (1 - open / .12)})`; x.lineWidth = .0042; x.lineCap = "round"; x.beginPath(); x.arc(0, -R * .62, R * 1.05, Math.PI * .22, Math.PI * .78); x.stroke(); }   // closed lids
    const z = R / .46; x.drawImage(moon(s, side, E), -z * ov / 2, -z / 2, z * ov, z); x.restore();
  }
}
