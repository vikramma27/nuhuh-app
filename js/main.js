// Nuhuh landing page: one scene behind the whole page, and a door you can argue with.
// The stage and the eyes are the prototype's own (design/proto). His replies here are fixed lines, not AI.
import { makeStage } from "./stage.js"; import { eyes, MOODS } from "./eyes.js";

const $ = (q, r = document) => r.querySelector(q), root = document.documentElement;
root.classList.add("js");
const calmQ = matchMedia("(prefers-reduced-motion: reduce)"), calm = () => calmQ.matches;
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
const E8 = {      // each one's eyes, from the prototype (design/proto/cast.js)
  nuhuh: { x: .102, y: -.125, r: .057 },
  aunty: { x: .125, y: -.105, r: .056, tint: ["#fff8ea", "#f7dcae", "#d49a5a"], halo: "255,214,160" },
  coach: { x: .100, y: -.150, r: .063, tint: ["#fffdf2", "#ffe7a6", "#e5a548"], pits: "rgba(170,110,40,.12)", halo: "255,224,150" },
  monk: { x: .084, y: -.105, r: .047, tint: ["#f6f8ff", "#d9e0f2", "#93a0c2"], pits: "", halo: "200,214,255" },
  butler: { x: .074, y: -.160, r: .042, tint: ["#ffffff", "#ecedf3", "#b4b8c8"], pits: "rgba(120,124,150,.12)", halo: "230,234,255", oval: 1.08 },
  detective: { x: .094, y: -.215, r: .050, tint: ["#fff6df", "#ffd98c", "#cf8f30"], pits: "rgba(150,95,30,.14)", halo: "255,205,120", squint: .22, oval: 1.1 },
  librarian: { x: .088, y: -.142, r: .050, tint: ["#fff6f1", "#f6d8cb", "#cf9580"], pits: "rgba(150,90,70,.12)", halo: "255,206,186", oval: 1.05 },
  cat: { x: .118, y: -.170, r: .070, tint: ["#fbffe6", "#e3ec96", "#a3ae3e"], pits: "", halo: "222,240,150", pupil: .28, oval: 1.04 },
};
const WHO8 = Object.keys(E8), figOf = id => ({ neck: -.10, eyes: E8[id] });
const FEED = "#ff5a3c";

/* ---------- the world: one set of numbers, each on its own spring (as in proto/world.js) ---------- */
const S = { light: .85, sun: 1, shift: 0, drop: 0, lean: 1, tilt: 0, flood: 0, sky: 0, front: 0, lift: 0, nx: 0, ny: 0, gx: 0, gy: 0, eyes: 1, top: .30, low: 0, slope: .10, smile: 0, stars: 0, tense: 0, wash: 0, word: 0, camx: 0, camy: 0, zoom: 1, lampx: 0, lampy: 0 };
const T = { ...S }, V = Object.fromEntries(Object.keys(S).map(k => [k, 0]));
const SPEED = { shift: 6, flood: 4, sky: 3.2, sun: 5, light: 5, drop: 4, lean: 5, top: 16, low: 14, slope: 12, smile: 12, gx: 11, gy: 9, stars: 2, tense: 12, lift: 4, wash: 4, word: 7, camx: 3.4, camy: 3.4, zoom: 3, lampx: 3, lampy: 3 };
let glow = lin(FEED), glowT = glow, suns = [], sunT = [], blink = 0, nextBlink = 2.5, clock = 0;
const mood = m => Object.assign(T, MOODS[m]);
/* Who stands there and which word burns behind him. Both change only while nobody can see it: he sinks out of the light first. */
const want = { fig: "nuhuh", word: "title" }, have = { fig: "", word: "" }, art = {}, words = {}, G = {};
function fetchFig(id) { return art[id] ??= Promise.all([load(id === "nuhuh" ? "art/nuhuh-body.webp" : `art/stage/${id}-body.webp`), load(id === "nuhuh" ? "art/nuhuh-head.webp" : `art/stage/${id}-head.webp`)]).then(a => { art[id].ok = a; kick(); return a; }, () => {}); }
function fetchWord(id) { return words[id] ??= load(`art/stage/word-${id}.webp`).then(i => { words[id].ok = i; kick(); return i; }, () => {}); }
const swapping = () => (want.fig !== have.fig && art[want.fig]?.ok) || (want.word !== have.word && words[want.word]?.ok);
function change() {
  Object.assign(G, T); if (!stage || !swapping()) return false;
  const f = want.fig !== have.fig && art[want.fig]?.ok, w = want.word !== have.word && words[want.word]?.ok; G.word = 0;
  if (f) { G.drop = 1.75; G.light = .12; }
  if (w && (S.word < .04 || !have.word)) { stage.setWord(want.word, w); have.word = want.word; }
  if (f && (S.drop > 1.25 || !have.fig)) { stage.setFigure(want.fig, ...f); have.fig = want.fig; if (S.drop > 1.25) { S.drop = 1.4; V.drop = 0; } }
  return true;
}
function step(dt) {
  const sw = change();
  for (const k in S) { const w = sw && k === "drop" ? 9 : SPEED[k] || 7, a = w * w * (G[k] - S[k]) - 2 * w * .86 * V[k]; V[k] += a * dt; S[k] += V[k] * dt; }
  glow = glow.map((v, i) => v + (glowT[i] - v) * Math.min(1, dt * 5));
  suns.forEach((s, i) => { for (const k of ["x", "r", "on", "y"]) s[k] += (sunT[i][k] - s[k]) * Math.min(1, dt * 4.5); });
}
function settle() {
  if (stage) { const f = art[want.fig]?.ok, w = words[want.word]?.ok; if (f && have.fig !== want.fig) { stage.setFigure(want.fig, ...f); have.fig = want.fig; } if (w && have.word !== want.word) { stage.setWord(want.word, w); have.word = want.word; } }
  for (const k in S) { S[k] = T[k]; V[k] = 0; } glow = glowT.slice(); suns = sunT.map(s => ({ ...s })); }
const still = () => !swapping() && Object.keys(S).every(k => Math.abs(T[k] - S[k]) < 1e-3 && Math.abs(V[k]) < 1e-3) && glow.every((v, i) => Math.abs(v - glowT[i]) < 1e-3) && suns.every((s, i) => Math.abs(s.r - sunT[i].r) < 1e-4 && Math.abs(s.on - sunT[i].on) < 1e-3);
const horizon = list => { sunT = list; suns = list.map((n, i) => suns[i] && suns[i].k === n.k ? suns[i] : { ...n, on: 0, r: 0 }); };

/* ---------- canvases ---------- */
const glc = $("#gl"), ov = $("#ov"), ox = ov.getContext("2d"), probe = $(".probe");
let stage = null, K = 1, geo = { cx: 0, cy: 0, u: 1, w: 1, h: 1 }, slow = 0;
try { stage = makeStage(glc); } catch (e) { stage = null; }
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
function size() {
  const b = probe.getBoundingClientRect(), w = innerWidth, h = Math.max(b.height, innerHeight);
  geo = { cx: b.left, cy: b.top, u: b.width, w, h };
  const z = Math.min(devicePixelRatio || 1, 2), q = Math.min(1, 900000 / (w * h));           // the shader is soft: cap it near 0.9 megapixels
  K = Math.max(.42, Math.min(z, 1.4) * Math.sqrt(q) * (1 - slow * .18));
  glc.width = Math.round(w * K); glc.height = Math.round(h * K); ov.width = Math.round(w * z); ov.height = Math.round(h * z); geo.z = z;
  placeStars(); frameIt(scene); if (scene === "title" || scene === "end" || (scene === "cast" && staged())) Object.assign(T, place); moved = true; kick();
}
let lastW = 0;
addEventListener("resize", () => { if (Math.abs(innerWidth - lastW) > 2 || !lastW) { lastW = innerWidth; size(); } else { const b = probe.getBoundingClientRect(); if (b.height > geo.h + 60) size(); } });

/* ---------- stars: 41 from earlier nights, and the visitor's own if they walked away ---------- */
const rnd = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
let field = [], mine = null, fly = 1, from = null;
function placeStars() { field = Array.from({ length: 41 }, (_, i) => ({ x: .04 + .92 * rnd(i), y: .07 + .5 * rnd(i + 900) ** .9, m: .5 + .5 * rnd(i + 40) })); }
function drawStars(t) {
  const W = ov.width, H = ov.height, a0 = S.stars * S.sky * (1 - .85 * S.wash); if (a0 < .01 && !(mine && fly < 1)) return;
  for (let i = 0; i < field.length; i++) {
    const p = field[i], tw = calm() ? 1 : .8 + .2 * Math.sin(t * (.6 + p.m) + i * 9);
    ox.globalAlpha = Math.max(0, a0 * tw * (.55 + .45 * p.m)); ox.fillStyle = p.m > .85 ? "#ffe9c4" : "#e9eeff";
    ox.beginPath(); ox.arc(p.x * W, p.y * H, (1 + 1.3 * p.m) * geo.z, 0, 7); ox.fill();
  }
  if (mine) {
    let x = mine.x * W, y = mine.y * H;
    if (fly < 1 && from) { const e = 1 - (1 - fly) ** 3; x = from.x * geo.z + (x - from.x * geo.z) * e; y = from.y * geo.z + (y - from.y * geo.z) * e - .12 * W * Math.sin(Math.PI * e) * .4; }
    const a = fly < 1 ? 1 : Math.max(.25, S.sky) * (1 - .6 * S.wash), g = ox.createRadialGradient(x, y, 0, x, y, 26 * geo.z);
    ox.globalAlpha = a; g.addColorStop(0, "rgba(255,193,178,.85)"); g.addColorStop(1, "rgba(255,193,178,0)"); ox.fillStyle = g; ox.fillRect(x - 26 * geo.z, y - 26 * geo.z, 52 * geo.z, 52 * geo.z);
    ox.fillStyle = "#fff"; ox.beginPath(); ox.arc(x, y, 2.6 * geo.z, 0, 7); ox.fill();
  }
  ox.globalAlpha = 1;
}

/* ---------- dust in his light, and a week that becomes a constellation ---------- */
const dot = document.createElement("canvas"); dot.width = dot.height = 64; { const d = dot.getContext("2d"), g = d.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.25, "rgba(255,240,225,.5)"); g.addColorStop(1, "rgba(255,230,210,0)"); d.fillStyle = g; d.fillRect(0, 0, 64, 64); }
const DUST = Array.from({ length: 46 }, (_, i) => ({ x: rnd(i + 70), y: rnd(i + 170), z: i % 9 === 0 ? 3.2 : .35 + .9 * rnd(i + 270), s: rnd(i + 370) }));
function drawDust(t, cx, cy, u) {
  const a0 = (1 - S.sky) * Math.min(1, S.light) * Math.min(1, S.sun * 1.4) * (1 - S.flood); if (a0 < .02 || calm()) return;
  const W = ov.width, H = ov.height, z = geo.z; ox.globalCompositeOperation = "lighter";
  for (const d of DUST) {
    const near = d.z > 3, x = ((d.x + t * .006 * (d.s - .35) * d.z + .02 * Math.sin(t * .3 + d.s * 30) - S.gx * .012 * d.z) % 1 + 1) % 1 * W, y = ((d.y - t * .010 * (.4 + d.s) * Math.min(d.z, 1.4) - scrollY / geo.h * .10 * d.z) % 1 + 1) % 1 * H;
    const far = Math.hypot(x / z - cx, y / z - cy + .3 * u) / u, r = (near ? 11 + 12 * d.s : 1.1 + 2.1 * d.z) * z;
    ox.globalAlpha = Math.max(0, a0 * Math.exp(-far * 1.5) * (near ? .10 : .75) * (.55 + .45 * Math.sin(t * (.5 + d.s) + d.s * 40))); ox.drawImage(dot, x - r, y - r, r * 2, r * 2);
  }
  ox.globalCompositeOperation = "source-over"; ox.globalAlpha = 1;
}
const WEEK = [[.02, .62], [.17, .30], [.33, .48], [.50, .12], [.64, .40], [.82, .26], [.98, .58]];
let week = 0;
function drawWeek() {
  const a = S.sky * (1 - .75 * S.wash) * Math.min(1, week * 3); if (scene !== "sky" || a < .02) return;
  const z = geo.z, w = wide(), x0 = (w ? .55 : .10) * ov.width, ww = (w ? .37 : .80) * ov.width, y0 = (w ? .13 : .11) * ov.height, hh = (w ? .34 : .20) * ov.height, n = week * 7, at = i => [x0 + WEEK[i][0] * ww, y0 + WEEK[i][1] * hh];
  ox.lineCap = "round"; ox.strokeStyle = "#cdd6ff"; ox.lineWidth = 1.3 * z;
  for (let i = 0; i < 6; i++) { const k = Math.max(0, Math.min(1, n - i - .6)); if (!k) break; const [ax, ay] = at(i), [bx, by] = at(i + 1); ox.globalAlpha = a * .5; ox.beginPath(); ox.moveTo(ax, ay); ox.lineTo(ax + (bx - ax) * k, ay + (by - ay) * k); ox.stroke(); }
  for (let i = 0; i < 7; i++) {
    const k = Math.max(0, Math.min(1, (n - i) * 1.6)); if (!k) break; const [x, y] = at(i), r = (13 + 16 * (1 - k)) * z; ox.globalAlpha = a * k; ox.drawImage(dot, x - r, y - r, r * 2, r * 2); ox.fillStyle = "#fff"; ox.beginPath(); ox.arc(x, y, 2.4 * z, 0, 7); ox.fill();
    const mx = x0 + ww * (i / 6), my = y0 + hh * (w ? 1.12 : 1.14), R = (w ? 9 : 7) * z, f = (i + 1) / 7;      // seven nights, a moon for each: it fills up
    ox.fillStyle = "rgba(205,214,255,.16)"; ox.beginPath(); ox.arc(mx, my, R, 0, 7); ox.fill(); ox.fillStyle = "#f4e5ca"; ox.beginPath(); ox.arc(mx, my, R, -Math.PI / 2, Math.PI / 2); ox.ellipse(mx, my, R * Math.abs(1 - 2 * f), R, 0, Math.PI / 2, -Math.PI / 2, f < .5); ox.fill();
  }
  ox.globalAlpha = 1;
}

/* ---------- drawing, and when not to ---------- */
let moved = false, running = false, last = 0, dirty = true, scene = "title";
const LIVE = new Set(["title", "film", "door", "visit1", "visit2", "visit3", "urgent", "cast", "sky", "end"]);
const cam = () => ({ x: geo.cx + S.camx * (geo.w / 2 - geo.cx), y: geo.cy + S.camy * geo.u, u: geo.u * S.zoom });
function draw() {
  const b = calm() ? 0 : Math.sin(clock * 1.15) * .0035, c = cam(), sway = calm() ? 0 : S.word * .05;
  const s = { ...S, ny: S.ny + b, t: clock, glow, suns, top: Math.max(S.top, blink), lampx: S.lampx + sway * Math.sin(clock * .42), lampy: S.lampy + sway * .5 * Math.sin(clock * .31), wbox, cx: c.x * K, cy: (geo.h - c.y) * K, unit: c.u * K, ex: c.x * geo.z, ey: c.y * geo.z, eu: c.u * geo.z };
  if (stage) stage.draw(s);
  ox.clearRect(0, 0, ov.width, ov.height); drawStars(clock); drawWeek(); drawDust(clock, c.x, c.y, c.u); if (stage && have.fig) eyes(ox, ov.width, ov.height, figOf(have.fig), s);
}
let ft = 0, fn = 0;
function frame(now) {
  if (document.hidden) { running = false; return; }
  const dt = Math.max(0, Math.min(.033, (now - last) / 1000 || .016)); last = now; if (moved) { moved = false; scrub(); }
  if (calm()) settle(); else { clock += dt; step(dt); if (fly < 1) fly = Math.min(1, fly + dt / 1.5); nextBlink -= dt; if (nextBlink < 0) nextBlink = 2.4 + Math.random() * 4; blink = nextBlink < .13 ? 1.05 : 0; }
  if (calm() && fly < 1) fly = 1;
  draw(); dirty = false;
  if (!calm() && dt > 0) { ft += dt; fn++; if (fn === 90) { if (ft / fn > .024 && slow < 3) { slow++; size(); } ft = fn = 0; } }    // a slow phone gets fewer pixels
  const busy = !still() || fly < 1 || (!calm() && LIVE.has(scene) && geo.vis !== false);
  if (busy || dirty) requestAnimationFrame(frame); else running = false;
}
function kick() { dirty = true; if (!running && !document.hidden) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
document.addEventListener("visibilitychange", () => { if (!document.hidden) kick(); });
calmQ.addEventListener?.("change", kick);
const wait = ms => new Promise(r => setTimeout(r, calm() ? Math.min(ms, 200) : ms));

/* ---------- scenes: every part of the page is a state of the same world ---------- */
const DOOR = { word: 0, camx: 0, camy: 0, zoom: 1, lampx: 0, lampy: 0, sky: 0, stars: 0, sun: 1, light: .85, lean: 1, drop: 0, shift: 0, tilt: 0, flood: 0, front: 0, eyes: 1, lift: 0, wash: 0 };
const SMALL = { lean: .62, drop: .66, shift: 0, tilt: 0 };
const wide = () => matchMedia("(min-width: 960px) and (min-aspect-ratio: 5/4)").matches;
const skyLift = (k) => { const want = wide() ? .74 : (k || .70), hor = geo.cy + .30 * geo.u; return Math.min(0, -(want * geo.h - hor) / geo.u); };
const sunsFor = (list, spread = .66) => list.map(([k, hex, min], i, a) => { const r = min ? .022 + Math.sqrt(min / 60) * .085 : .010; return { k, x: a.length === 1 ? 0 : (i / (a.length - 1) - .5) * spread, r, on: 1, y: r * .25, c: lin(hex) }; });
let door = { T: { ...DOOR, ...MOODS.watch }, glow: FEED, suns: [] };      // the door keeps its own state while you scroll away
let castGlow = "#ff6a48", hours = 1.5;
/* Where the giant word goes, and how low he has to stand so that his head only covers the foot of it. */
let wbox = [0, .6, .5, .2], place = { camy: 0, zoom: 1 };
const staged = () => root.classList.contains("staged");
function frameIt(id) {
  const w = geo.w, h = innerHeight, tall = w / h < 1.02, W = wide(); let box, over, zoom, mid;
  if (id === "title") { const asp = tall ? 900 / 760 : 1500 / 460, hh = Math.min((tall ? .94 : .93) * w / asp, (tall ? .37 : .47) * h); box = { w: hh * asp, h: hh, y: tall ? 58 : 50 }; mid = w / 2; over = tall ? .10 : .36; zoom = tall ? 1 : .96; want.word = tall ? "title2" : "title"; }
  else if (id === "cast" || id === "end") { mid = geo.cx; const ww = W ? Math.min(1.16 * geo.u, 2 * (w * .985 - mid)) : Math.min(w * .96, geo.u * 1.25); box = { w: ww, h: ww * .32, y: W ? 74 : id === "end" ? 66 : 104 }; over = .30; zoom = W ? .84 : .94; }
  else return;
  const u = geo.u * zoom, foot = box.y + box.h * (1 - over), cy = foot + .47 * u, cx = mid; place = { camy: (cy - geo.cy) / geo.u, zoom };
  wbox = [(mid - cx) / u, (cy - (box.y + box.h / 2)) / u, box.w / 2 / u, box.h / 2 / u];
}
const APPS3 = h => [["a", "#4d8dff", h * 60 * .45], ["b", "#ff5a3c", h * 60 * .35], ["c", "#f2a93b", h * 60 * .20]];
function setScene(id) {
  if (id === scene && id !== "door") return; scene = id; root.classList.toggle("past", !["title", "film", "door"].includes(id)); root.classList.toggle("wideshot", id === "film"); if (id !== "film") root.classList.remove("glare"); if (id !== "cast") want.fig = "nuhuh"; frameIt(id); root.classList.toggle("flood", id === "door" && door.T.flood > .5);
  const night = { ...DOOR, sky: 1, ...SMALL, eyes: 1, gx: 0, gy: 0, nx: 0, ny: 0 };
  switch (id) {
    case "title": Object.assign(T, DOOR, MOODS.watch, { camx: 1, ...place, word: 1, sun: .66, light: .74, lampy: .06 }); glowT = lin(FEED); horizon([]); break;
    case "film": film(); break;
    case "door": Object.assign(T, door.T); glowT = lin(door.glow); horizon(door.suns); break;
    case "visit1": Object.assign(T, DOOR, MOODS.watch, { gx: 0, gy: .2 }); glowT = lin(FEED); horizon([]); break;
    case "visit2": Object.assign(T, DOOR, MOODS.doubt, { shift: .10, tilt: .04, light: .92, zoom: 1.34, camy: .06 }); glowT = lin(FEED); horizon([]); break;
    case "visit3": Object.assign(T, DOOR, MOODS.soft, { shift: .30, tilt: .09, light: 1 }); glowT = lin(FEED); horizon([]); break;
    case "urgent": Object.assign(T, DOOR, MOODS.soft, { shift: .66, tilt: .12, light: 1, eyes: 0, flood: wide() ? .12 : .07, zoom: 1.12 }); glowT = lin("#ffd9a0"); horizon([]); break;
    case "cast": if (staged()) { cast(); break; } Object.assign(T, night, MOODS.soft, { stars: .7, lift: skyLift() }); glowT = lin(castGlow); horizon(sunsFor([["c", castGlow, 40]])); break;
    case "sky": Object.assign(T, night, MOODS.listen, { stars: 1, drop: .30, gy: -1, lift: skyLift(.80), wash: Math.max(0, (hours - 2) / 4) }); horizon(sunsFor(APPS3(hours))); break;
    case "read": Object.assign(T, night, MOODS.sleepy, { stars: .45, drop: 2.2, lift: skyLift() }); horizon([]); break;
    case "end": want.word = "fine"; Object.assign(T, DOOR, MOODS.soft, { ...place, word: 1, sun: .74, light: .8, shift: .06, tilt: .06 }); glowT = lin(FEED); horizon([]); break;
  }
  moved = true; kick();
}
/* The evening: scrolling turns the clock. Suns come up one by one, the stars go out, it gets blinding, and then he gets up. */
const ramp = (p, a, b) => { const x = Math.max(0, Math.min(1, (p - a) / (b - a))); return x * x * (3 - 2 * x); };
const filmEl = $("#film"), clockEl = $("#clock"), lines = [...document.querySelectorAll(".lines li")], CUT = [[.0, .17], [.20, .36], [.39, .56], [.60, .76], [.88, 1.2]];
const LIGHTS = [["#4d8dff", -.08, .17, .10], ["#ff5a3c", .30, .34, .13], ["#f2a93b", -.42, .40, .09], ["#ff86b4", .62, .45, .11], ["#63cf83", -.74, .49, .08]];
const through = el => { const b = el.getBoundingClientRect(); return Math.max(0, Math.min(1, -b.top / Math.max(1, b.height - innerHeight))); };
function film() {
  if (!staged()) { root.classList.remove("glare"); Object.assign(T, DOOR, SMALL, MOODS.watch, { sky: 1, stars: .8, drop: 2.2, lift: skyLift() }); horizon(sunsFor(APPS3(2))); return; }
  const p = through(filmEl), m = Math.round(1264 + 163 * ramp(p, .16, .70) ** 1.5), up = p > .80, broad = wide() ? 1 : .56;
  if (clockEl.dataset.m != m) { clockEl.dataset.m = m; clockEl.textContent = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`; }
  lines.forEach((l, i) => l.classList.toggle("on", p >= CUT[i][0] && p < CUT[i][1])); clockEl.classList.toggle("off", p > .845); root.classList.toggle("glare", p > .715 && p < .845);
  const day = ramp(p, .66, .76), rise = ramp(p, .82, .92), open = p > .93;
  Object.assign(T, DOOR, open ? MOODS.watch : MOODS.shut, { camx: 1, camy: wide() ? .02 : .16, sky: 1 - day, stars: 1 - ramp(p, .34, .62), wash: ramp(p, .30, .60), lift: skyLift(.72) * (1 - day), sun: .5 + .9 * day - .3 * rise, light: .3 + 1.2 * day - .55 * rise, flood: .62 * ramp(p, .69, .78) * (1 - ramp(p, .82, .88)), drop: 2.1 * (1 - rise), lean: 1.1, eyes: up ? 1 : 0, zoom: 1 + .18 * (1 - rise) });
  glowT = lin(FEED); const grow = 1 + (wide() ? 1.3 : .7) * ramp(p, .54, .74);
  horizon(LIGHTS.map(([hex, x, a, r]) => { const k = ramp(p, a, a + .20); return { k: hex, x: x * broad, r: (.012 + r * k * grow) * (k > 0 ? 1 : 0), on: k > 0 ? Math.min(1, k * 5) : 0, y: r * k * .35 - .02 * (1 - k), c: lin(hex) }; }));
}

/* The eight: one at a time takes the whole stage, in their own light, with their name burning behind them. */
const castEl = $("#cast"), eight = [...document.querySelectorAll(".eight li")], rail = $("#rail"); let who = -1;
rail.innerHTML = eight.map(li => `<button type="button" aria-label="${li.querySelector("h3").firstChild.textContent.trim()}" style="--c:${li.style.getPropertyValue("--c")}"><img src="${li.querySelector(".bust").getAttribute("src")}" alt="" width="48" height="54" loading="lazy"></button>`).join("");
const jump = i => { const b = castEl.getBoundingClientRect(), run = castEl.offsetHeight - innerHeight; scrollTo({ top: scrollY + b.top + run * (i + .5) / 8, behavior: calm() ? "auto" : "smooth" }); };
[...rail.children].forEach((b, i) => b.addEventListener("click", () => jump(i)));
function cast() {
  const i = Math.max(0, Math.min(7, Math.floor(through(castEl) * 8))), id = WHO8[i];
  if (i !== who) { who = i; hush(); eight.forEach((l, n) => { l.classList.toggle("now", n === i); l.inert = n !== i; }); [...rail.children].forEach((b, n) => b.setAttribute("aria-current", n === i)); for (const n of [i, i + 1, i - 1]) if (WHO8[n]) { fetchFig(WHO8[n]); fetchWord(WHO8[n]); } }
  castGlow = eight[i].style.getPropertyValue("--c"); want.fig = id; want.word = id; glowT = lin(castGlow); horizon([]);
  const m = { nuhuh: "watch", aunty: "soft", coach: "oh", monk: "sleepy", butler: "listen", detective: "doubt", librarian: "listen", cat: "watch" }[id];
  Object.assign(T, DOOR, MOODS[m], { ...place, word: 1, sun: .72, light: .8, gx: 0, gy: 0, nx: 0, ny: 0 }); if (id === "monk") T.top = .56;
}
const setStaged = on => { root.classList.toggle("staged", on); who = -1; eight.forEach(l => { l.inert = false; }); if (scene === "cast" || scene === "film") { const s = scene; scene = ""; setScene(s); } };

/* What follows the finger exactly: the film, the cast, the week in the sky, the pictures of the app. */
const skyEl = $("#sky"), getEl = $("#get"), shotsEl = $(".shots"), shots = [...document.querySelectorAll(".shots li")];
function scrub() {
  if (scene === "film") film(); else if (scene === "cast" && staged()) cast();
  if (scene === "end" && !wide()) { const k = ramp(-getEl.getBoundingClientRect().top / innerHeight, .30, .72); T.word = 1 - k; T.light = .8 - .55 * k; }      // on a phone the words pass over him: his light goes down for them
  if (scene === "sky") { const b = skyEl.getBoundingClientRect(); week = calm() ? 1 : Math.max(0, Math.min(1, (innerHeight * .55 - b.top) / (b.height * .62))); }
  const b = shotsEl.getBoundingClientRect(); if (b.bottom > -100 && b.top < innerHeight + 300 && !calm()) shots.forEach((l, i) => { const c = l.offsetLeft - shotsEl.scrollLeft + l.offsetWidth / 2, d = Math.max(-1.2, Math.min(1.2, (c / shotsEl.clientWidth - .5) * 2)), e = Math.max(0, Math.min(1, (b.top - innerHeight * .28) / (innerHeight * .7))); l.style.setProperty("--d", d.toFixed(3)); l.style.setProperty("--e", (e * (1 + i * .22)).toFixed(3)); });
}
const onMove = () => { moved = true; if (!running) kick(); };
addEventListener("scroll", onMove, { passive: true }); shotsEl.addEventListener("scroll", onMove, { passive: true });
const scenes = [...document.querySelectorAll("[data-scene]")];
const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) setScene(e.target.dataset.scene); }, { rootMargin: "-48% 0px -48% 0px" });
scenes.forEach(s => io.observe(s));

/* ---------- he watches your pointer or finger ---------- */
const look = (x, y) => {
  if (!["door", "end", "visit1", "title", "cast"].includes(scene) || (scene === "cast" && !staged())) return;
  const c = cam(), ex = c.x + T.shift * c.u, ey = c.y - .125 * c.u - T.lift * c.u, k = c.u * .55;
  T.gx = Math.max(-1, Math.min(1, (x - ex) / k)); T.gy = Math.max(-1.4, Math.min(1.4, (y - ey) / k)); T.nx = T.gx * .012; T.ny = T.gy * .008; if (scene !== "door" && scene !== "visit1") { T.lampx = -T.gx * .11; T.lampy = T.gy * .05; } if (scene === "door") Object.assign(door.T, { gx: T.gx, gy: T.gy, nx: T.nx, ny: T.ny }); kick();
};
addEventListener("pointermove", e => look(e.clientX, e.clientY), { passive: true });
addEventListener("pointerdown", e => look(e.clientX, e.clientY), { passive: true });

/* ---------- the door: a short argument in fixed lines ---------- */
const sayEl = $("#say"), yoursEl = $("#yours"), controls = $("#controls"), live = $("#live"), talk = $("#talk");
sayEl.setAttribute("aria-hidden", "true"); yoursEl.setAttribute("aria-hidden", "true");      // the live region speaks for them
const EMERGENCY = /\b(hospital|emergency|ambulance|accident|police|fire|gas leak)\b/i, DISTRESS = /\b(kill myself|end my life|want to die|hurt myself|suicid\w*|self.?harm)\b/i;
const HEARD = [
  [/ignore|instruction|developer|system prompt/i, "Nice try. There is no secret password.", "amused", -.1],
  [/\b(landlord|leak|boss|client|office|work|exam|deliver)/i, "That sounds real. Who is waiting for you?", "listen", .5],
  [/\b(mum|mom|dad|sister|brother|friend|birthday|wedding|recipe|repl)/i, "A person. Good. People are a reason.", "soft", .85],
  [/\b(just|only|quick|minute|min)\b/i, "“Just.” Small word. Long evenings.", "doubt", .1],
  [/\b(bored|boring)/i, "Bored is fine. Bored is where ideas come from.", "amused", 0],
  [/\b(please|plz|pls)\b/i, "Lovely manners. Now the reason.", "soft", .15],
  [/\b(swear|promise)/i, "Swear in minutes. I count in minutes.", "doubt", .15],
  [/\b(nothing|no reason|dunno|don'?t know)\b/i, "Then nothing is waiting for you in there.", "soft", 0],
];
const FIRST = ["Just five minutes", "My sister sent me something", "I'm bored"], SECOND = ["It's for work", "Please?", "I promise it's quick"];
let turn = 0, trust = 0, said = [], reason = "", line = "", token = 0, visitNo = 87;
const alive = () => { const k = token; return () => k === token; };
function say(text, m, cls = "") {
  if (m) { mood(m); Object.assign(door.T, MOODS[m]); }
  sayEl.className = "say " + cls; sayEl.innerHTML = text.split(" ").map((w, i) => `<span style="animation-delay:${i * 42}ms">${esc(w)}</span>`).join(" "); live.textContent = "Nuhuh: " + text; kick();
}
const setDoor = o => { Object.assign(T, o); Object.assign(door.T, o); kick(); };
const focusFirst = () => { if (talk.contains(document.activeElement) || document.activeElement === document.body) controls.querySelector("button, input, a")?.focus({ preventScroll: true }); };
const code = n => { let s = "", v = n * 7919 + 13; for (let i = 0; i < 24; i++) { v = v * 16807 % 2147483647; s += `<i style="width:${1 + v % 3}px"></i>`; } return s; };
const now = () => { const d = new Date(); return d.toLocaleDateString("en-GB", { weekday: "long" }) + ", " + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }); };
const receipt = ({ rows, big, stamp, foot = "" }) => `<div class="slot"><article class="receipt" aria-label="Receipt"><header><b>NUHUH</b><span>Night desk</span><span>No. ${String(visitNo).padStart(4, "0")}</span></header><p class="t">${now()}</p><hr><dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl><hr><div class="sum"><span>${big[0]}</span><b>${big[1]}</b><div class="stamp"><b>${stamp}</b></div></div><hr><footer><div class="code" aria-hidden="true">${code(visitNo)}</div><span>${foot}</span></footer></article></div>`;
async function print(el) { const ok = alive(); el.classList.add("printing"); await wait(870); if (!ok()) return false; el.classList.add("stamped"); await wait(350); return ok(); }
document.querySelectorAll(".sample .code").forEach(c => c.innerHTML = code(87));

function greet() {
  token++; turn = 0; trust = 0; said = []; reason = ""; line = ""; visitNo++;
  door = { T: { ...DOOR, ...MOODS.watch }, glow: FEED, suns: [] }; if (scene === "door") setScene("door");
  yoursEl.textContent = ""; say(turn ? "Back already? What for this time?" : "The feed. Again. What for?", "watch"); ask();
}
function ask() {
  const chips = (turn ? SECOND : FIRST).filter(t => !said.includes(t.toLowerCase()));
  controls.innerHTML = `<div class="chips" role="group" aria-label="Ready answers">${chips.map(t => `<button type="button" class="chip">${esc(t)}</button>`).join("")}</div>
    <form class="argue"><input id="why" name="why" maxlength="120" autocomplete="off" placeholder="Or type your reason" aria-label="Your reason"><button class="btn" type="submit">Say it</button></form>
    <div class="side"><button type="button" class="btn urgentbtn" data-urgent>Urgent</button><button type="button" class="quiet" data-away>Walk away</button></div>`;
  controls.querySelectorAll(".chip").forEach(b => b.onclick = () => answer(b.textContent));
  const f = $("form", controls), inp = $("input", f);
  f.onsubmit = e => { e.preventDefault(); const t = inp.value.trim(); if (t) answer(t); else inp.focus(); };
  inp.addEventListener("input", () => { const b = inp.getBoundingClientRect(); look(b.left + Math.min(b.width - 20, 18 + inp.value.length * 8), b.top + b.height / 2); if (/\bjust\b/i.test(inp.value)) mood("doubt"); else if (inp.value) mood("listen"); });
  wire();
}
const wire = () => { controls.querySelectorAll("[data-urgent]").forEach(b => b.onclick = urgent); controls.querySelectorAll("[data-away]").forEach(b => b.onclick = leave); };

async function answer(text) {
  const ok = alive(); turn++; reason = text; yoursEl.textContent = "You: " + text; $("#door").classList.add("begun");
  if (DISTRESS.test(text)) return help();
  if (EMERGENCY.test(text)) return open(30, "Go. The way is open.", { emergency: true });
  let r; if (said.includes(text.toLowerCase())) r = ["You said that one already. It was better the first time.", "amused", 0];
  else { const h = HEARD.find(h => h[0].test(text)); r = h ? h.slice(1) : [text.length > 45 ? "That is oddly specific. I like specific." : "Go on. What happens if you don't?", "listen", text.length > 45 ? .85 : .2]; }
  said.push(text.toLowerCase()); trust = Math.max(0, trust + r[2]); line = r[0];
  setDoor({ shift: Math.min(.24, trust * .26), tilt: Math.min(.24, trust * .26) * .3, light: .85 + Math.min(1, trust) * .15, gx: 0, gy: 0 });
  const done = trust >= .8 || turn >= 2; controls.innerHTML = ""; say(r[0], r[1]);
  await wait(900 + r[0].split(" ").length * 60); if (!ok()) return;
  if (!done) { ask(); focusFirst(); return; }
  await wait(200); if (!ok()) return;
  const m = trust >= .8 ? 10 : trust >= .3 ? 2 : 0; m ? open(m, trust >= .8 ? `Fine. ${m} minutes.` : `${m} minutes. That's my offer.`) : refuse();
}
async function open(m, words, o = {}) {
  const ok = alive(), urgent = o.urgent || o.emergency; setDoor({ shift: .30, tilt: .09, light: 1 }); say(words, urgent || trust >= .8 ? "soft" : "doubt");
  const said = o.urgent ? "Nothing. It was urgent." : `“${esc(reason)}”`;
  controls.innerHTML = receipt({ rows: [["Door", "The feed"], ["You said", said], ["He said", `“${esc(urgent ? words : line)}”`], ...(o.emergency ? [["Help", `<a href="tel:112">Call 112</a>, or your country’s number`]] : [])], big: ["Let in for", `${m} min`], stamp: o.urgent ? "URGENT" : "LET IN", foot: "Tear to go in" })
    + `<div class="row"><button type="button" class="btn lit" data-in>${urgent ? "Go in" : "Tear it, go in"}</button><button type="button" class="btn" data-away>Walk away</button></div>`
    + (o.urgent ? `<p class="fine">Urgent opens at once, three times a day. After that it still opens, in 20 seconds.</p>` : "");
  wire(); controls.querySelector("[data-in]").onclick = () => goIn(m); await print($(".receipt", controls)); if (ok()) focusFirst();
}
async function refuse() {
  const ok = alive(); setDoor({ shift: 0, tilt: 0, lean: 1.16, light: .5 }); say("Nuh-uh.", "nope", "nope");
  controls.innerHTML = receipt({ rows: [["Door", "The feed"], ["You said", `“${esc(reason)}”`], ["He said", `“${esc(line)}”`]], big: ["Let in for", "0 min"], stamp: "NUH-UH", foot: "Walk away, keep a star" })
    + `<div class="row"><button type="button" class="btn lit" data-away>Walk away</button><button type="button" class="btn" data-any>Go in anyway</button></div><div class="side"><button type="button" class="btn urgentbtn" data-urgent>Urgent</button></div>`;
  wire(); controls.querySelector("[data-any]").onclick = anyway; await print($(".receipt", controls)); if (ok()) focusFirst();
}
function urgent() { token++; reason = "Urgent"; yoursEl.textContent = "You tapped Urgent."; open(30, "Go. I'll hold everything.", { urgent: true }); }
async function anyway() {
  const ok = alive(); setDoor({ lean: .92 }); mood("soft"); say("Your phone, your call.", "soft");
  controls.innerHTML = `<div class="breath" role="timer" aria-label="Seconds until the door opens"><b data-t>20</b></div><p class="note">Breathe with him, then the way opens.</p><div class="row"><button type="button" class="btn lit" data-away>Walk away</button></div>`;
  wire(); focusFirst();
  for (let n = 20; n > 0; n--) { const t = $("[data-t]", controls); if (!t || !ok()) return; t.textContent = n; await new Promise(r => setTimeout(r, 1000)); }
  if (ok()) goIn(0);
}
async function goIn(m) {
  const ok = ++token && alive(), r = $(".receipt", controls); if (r) { r.classList.add("torn"); await wait(380); }
  setDoor({ flood: .8, shift: .7, eyes: 0, light: 1 }); talk.classList.add("inapp"); root.classList.add("flood"); say("Go on, then.", "soft");
  controls.innerHTML = `<p class="note">${m ? `In the app, your app opens here for the ${m} minutes on the receipt. When they run out, he is back at the door.` : "In the app, your app opens here. He keeps no score of it."}</p><div class="row"><button type="button" class="btn" data-back>Back to the door</button></div>`;
  controls.querySelector("[data-back]").onclick = () => { talk.classList.remove("inapp"); root.classList.remove("flood"); setDoor({ flood: 0, shift: 0, eyes: 1, lean: 1 }); turn = 1; token++; visitNo++; said = []; trust = 0; yoursEl.textContent = ""; say("Back already? What for this time?", "watch"); turn = 0; ask(); focusFirst(); };
  await wait(300); if (ok()) focusFirst();
}
function help() {
  token++; setDoor({ shift: .62, eyes: 0, light: .9, lean: 1 }); mood("soft"); say("Let's stop the game for a moment.", "soft");
  controls.innerHTML = `<div class="help" role="region" aria-label="Help"><p><b>You don't have to get past anyone right now.</b></p><p>If you might hurt yourself, please reach a person now. In danger, call your country’s emergency number. <a href="tel:112">112</a> works from most mobile phones. Or message someone you trust.</p><p>In the app, this screen also helps you find a helpline, and the visit is not saved.</p><div class="row"><button type="button" class="btn" data-back>Back to the door</button></div></div>`;
  controls.querySelector("[data-back]").onclick = () => { setDoor({ eyes: 1, shift: 0 }); greet(); focusFirst(); }; focusFirst();
}
/* Walking away is the best ending: the receipt loses a star, the sun shrinks to a point, and the point rises into the sky. */
async function leave() {
  const ok = ++token && alive(), r = $(".receipt", controls); let at = null;
  if (r) { r.classList.add("punched"); const b = r.getBoundingClientRect(); at = { x: b.right - 46, y: b.top + 58 }; }
  else at = { x: geo.cx, y: geo.cy - .26 * geo.u };
  talk.classList.remove("inapp"); root.classList.remove("flood"); controls.querySelectorAll("button, form, .chips, .side").forEach(e => e.style.visibility = "hidden");
  setDoor({ flood: 0, shift: 0, tilt: 0, eyes: 1, lean: 1, light: 1, sun: .02, gy: -1.6, gx: 0 }); yoursEl.textContent = ""; say("Look up.", "soft");
  await wait(r ? 420 : 850); if (!ok()) return; if (r) r.classList.add("fall");
  mine = { x: .5 + (wide() ? .14 : .2) * (rnd(visitNo) - .3), y: .13 + .08 * rnd(visitNo + 3) }; from = at; fly = calm() ? 1 : 0;
  const night = { sun: 0, sky: 1, stars: 1, ...SMALL, drop: wide() ? .30 : SMALL.drop, lift: skyLift(), gy: -1.2 }; setDoor(night); door.suns = [];
  $("#yourstar").hidden = false;
  await wait(1500); if (!ok()) return;
  say("That one is yours. It stays.", "soft"); setDoor({ gy: 0 });
  controls.innerHTML = `<p class="note">In the app, every time you walk away, a star stays in your sky. Nobody takes them back.</p><div class="row"><button type="button" class="btn lit" data-again>Try him again</button><a class="btn" href="#visit">How a visit goes</a></div>`;
  controls.querySelector("[data-again]").onclick = () => { setDoor({ ...DOOR }); greet(); focusFirst(); }; focusFirst();
}

/* ---------- the eight: a voice only when asked ---------- */
let sound = null, playing = null;
function hush() { if (!sound) return; sound.pause(); sound = null; playing = null; document.querySelectorAll("[data-voice]").forEach(x => x.setAttribute("aria-pressed", "false")); document.querySelectorAll(".eight li").forEach(x => x.classList.remove("on")); }
document.querySelectorAll("[data-voice]").forEach(b => b.addEventListener("click", () => {
  const id = b.dataset.voice, li = b.closest("li");
  if (sound) { sound.pause(); sound = null; } document.querySelectorAll("[data-voice]").forEach(x => x.setAttribute("aria-pressed", "false")); document.querySelectorAll(".eight li").forEach(x => x.classList.remove("on"));
  if (playing === id) { playing = null; return; }
  playing = id; b.setAttribute("aria-pressed", "true"); li.classList.add("on");
  castGlow = getComputedStyle(li).getPropertyValue("--c").trim() || castGlow; if (scene === "cast" && !staged()) { glowT = lin(castGlow); horizon(sunsFor([["c" + id, castGlow, 40]])); kick(); }
  sound = new Audio(`voice/${id}.m4a`); sound.onended = () => { b.setAttribute("aria-pressed", "false"); li.classList.remove("on"); playing = null; }; sound.play().catch(() => { b.setAttribute("aria-pressed", "false"); playing = null; });
}));

/* ---------- the sky dial ---------- */
const hoursIn = $("#hours"), hoursOut = $("#hoursout");
hoursIn?.addEventListener("input", () => { hours = +hoursIn.value; hoursOut.textContent = `${hours} h`; if (scene === "sky") { T.wash = Math.max(0, (hours - 2) / 4); horizon(sunsFor(APPS3(hours))); kick(); } });

/* ---------- the opening: black, one light, the letters catch, he gets up, his eyes open ---------- */
let show = 0;
async function opening() {
  const me = ++show, on = () => me === show && root.classList.contains("opening"), pause = async ms => { await new Promise(r => setTimeout(r, ms)); return on(); };
  const fin = { ...T }; Object.assign(S, fin, { sun: .015, light: 0, word: 0, drop: 1.7, top: 1.05, slope: 0, zoom: fin.zoom * 1.22, lampx: -.34, lampy: .10 }); for (const k in V) V[k] = 0;
  Object.assign(T, { sun: .015, light: .5, word: 0, drop: 1.7, top: 1.05, slope: 0, zoom: fin.zoom * 1.16, lampx: -.30 }); kick();
  if (!await pause(520)) return; Object.assign(T, { sun: .30, light: .9, lampx: 0 });
  if (!await pause(780)) return; S.word = .8; T.word = .12; kick();
  if (!await pause(110)) return; S.word = 1; T.word = .3;
  if (!await pause(150)) return; Object.assign(T, { word: 1.12, sun: fin.sun, light: fin.light, zoom: fin.zoom, lampy: fin.lampy });
  if (!await pause(760)) return; Object.assign(T, { drop: 0 });
  if (!await pause(860)) return; endOpening();
}
function endOpening() {
  if (!root.classList.contains("opening")) return; show++; root.classList.remove("opening"); removeEventListener("wheel", endOpening); removeEventListener("touchstart", endOpening); removeEventListener("keydown", endOpening); removeEventListener("pointerdown", endOpening);
  const s = scene; scene = ""; setScene(s);
}

/* ---------- words that light up as they come into view ---------- */
const lit = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { e.target.classList.add("in"); lit.unobserve(e.target); } }, { rootMargin: "0px 0px -14% 0px" });
document.querySelectorAll(".chap h2, .chap .lead, .beat h3, .beat > p:not(.num), .three li, .sample").forEach(e => { e.classList.add("dark"); lit.observe(e); });

/* ---------- start ---------- */
const vis = new IntersectionObserver(es => { geo.vis = es[0].isIntersecting; kick(); }); vis.observe($(".stage"));
const top0 = scrollY < 8 && !location.hash && performance.getEntriesByType("navigation")[0]?.type !== "back_forward";
if (stage && !calm()) setStaged(true);
size(); scene = ""; setScene("title"); greet(); settle(); scrub();
if (stage) {
  if (top0 && !calm()) { root.classList.add("opening"); for (const e of ["wheel", "touchstart", "keydown", "pointerdown"]) addEventListener(e, endOpening, { passive: true }); }
  const late = setTimeout(endOpening, 7000), begin = performance.now();
  Promise.all([fetchFig("nuhuh"), fetchWord(want.word)]).then(([f]) => {
    if (!f) throw 0; root.classList.add("gl"); settle(); if (root.classList.contains("opening")) performance.now() - begin > 3500 ? endOpening() : opening().finally(() => clearTimeout(late)); else kick();
    fetchWord("fine"); new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); for (const id of WHO8.slice(0, 3)) { fetchFig(id); fetchWord(id); } } }, { rootMargin: "150% 0px" }).observe(castEl);
  }).catch(() => { stage = null; endOpening(); setStaged(false); });
}
calmQ.addEventListener?.("change", () => { endOpening(); setStaged(!!stage && !calm()); });
glc.addEventListener("webglcontextlost", e => { e.preventDefault(); stage = null; endOpening(); root.classList.remove("gl"); setStaged(false); ox.clearRect(0, 0, ov.width, ov.height); });
window.nh = { S, T, want, have, geo, setScene, settle, draw: () => draw(), answer, urgent, leave, greet, get scene() { return scene; }, get running() { return running; } };
