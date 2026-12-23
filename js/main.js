// Nuhuh landing page: one scene behind the whole page, and a door you can argue with.
// The stage and the eyes are the prototype's own (design/proto). His replies here are fixed lines, not AI.
import { makeStage } from "./stage.js"; import { eyes, MOODS } from "./eyes.js";

const $ = (q, r = document) => r.querySelector(q), root = document.documentElement;
root.classList.add("js");
const calmQ = matchMedia("(prefers-reduced-motion: reduce)"), calm = () => calmQ.matches;
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
const NUHUH = { neck: -.10, eyes: { x: .102, y: -.125, r: .057 } };
const FEED = "#ff5a3c";

/* ---------- the world: one set of numbers, each on its own spring (as in proto/world.js) ---------- */
const S = { light: .85, sun: 1, shift: 0, drop: 0, lean: 1, tilt: 0, flood: 0, sky: 0, front: 0, lift: 0, nx: 0, ny: 0, gx: 0, gy: 0, eyes: 1, top: .30, low: 0, slope: .10, smile: 0, stars: 0, tense: 0, wash: 0 };
const T = { ...S }, V = Object.fromEntries(Object.keys(S).map(k => [k, 0]));
const SPEED = { shift: 6, flood: 4, sky: 3.2, sun: 5, light: 5, drop: 4, lean: 5, top: 16, low: 14, slope: 12, smile: 12, gx: 11, gy: 9, stars: 2, tense: 12, lift: 4, wash: 4 };
let glow = lin(FEED), glowT = glow, suns = [], sunT = [], blink = 0, nextBlink = 2.5, clock = 0;
const mood = m => Object.assign(T, MOODS[m]);
function step(dt) {
  for (const k in S) { const w = SPEED[k] || 7, a = w * w * (T[k] - S[k]) - 2 * w * .86 * V[k]; V[k] += a * dt; S[k] += V[k] * dt; }
  glow = glow.map((v, i) => v + (glowT[i] - v) * Math.min(1, dt * 5));
  suns.forEach((s, i) => { for (const k of ["x", "r", "on", "y"]) s[k] += (sunT[i][k] - s[k]) * Math.min(1, dt * 4.5); });
}
function settle() { for (const k in S) { S[k] = T[k]; V[k] = 0; } glow = glowT.slice(); suns = sunT.map(s => ({ ...s })); }
const still = () => Object.keys(S).every(k => Math.abs(T[k] - S[k]) < 1e-3 && Math.abs(V[k]) < 1e-3) && glow.every((v, i) => Math.abs(v - glowT[i]) < 1e-3) && suns.every((s, i) => Math.abs(s.r - sunT[i].r) < 1e-4 && Math.abs(s.on - sunT[i].on) < 1e-3);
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
  K = Math.max(.45, Math.min(z, 1.25) * Math.sqrt(q) * (1 - slow * .18));
  glc.width = Math.round(w * K); glc.height = Math.round(h * K); ov.width = Math.round(w * z); ov.height = Math.round(h * z); geo.z = z;
  placeStars(); kick();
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

/* ---------- drawing, and when not to ---------- */
let running = false, last = 0, dirty = true, scene = "door";
const LIVE = new Set(["door", "visit1", "visit2", "visit3", "urgent", "cast", "sky", "end"]);
function draw() {
  const b = calm() ? 0 : Math.sin(clock * 1.15) * .0035, s = { ...S, ny: S.ny + b, t: clock, glow, suns, top: Math.max(S.top, blink), cx: geo.cx * K, cy: (geo.h - geo.cy) * K, unit: geo.u * K, ex: geo.cx * geo.z, ey: geo.cy * geo.z, eu: geo.u * geo.z };
  if (stage) stage.draw(s);
  ox.clearRect(0, 0, ov.width, ov.height); drawStars(clock); if (stage) eyes(ox, ov.width, ov.height, NUHUH, s);
}
let ft = 0, fn = 0;
function frame(now) {
  if (document.hidden) { running = false; return; }
  const dt = Math.max(0, Math.min(.033, (now - last) / 1000 || .016)); last = now;
  if (calm()) settle(); else { clock += dt; step(dt); if (fly < 1) fly = Math.min(1, fly + dt / 1.5); nextBlink -= dt; if (nextBlink < 0) nextBlink = 2.4 + Math.random() * 4; blink = nextBlink < .13 ? 1.05 : 0; }
  if (calm() && fly < 1) fly = 1;
  draw(); dirty = false;
  if (!calm() && dt > 0) { ft += dt; fn++; if (fn === 90) { if (ft / fn > .026 && slow < 2) { slow++; size(); } ft = fn = 0; } }    // a slow phone gets fewer pixels
  const busy = !still() || fly < 1 || (!calm() && LIVE.has(scene) && geo.vis !== false);
  if (busy || dirty) requestAnimationFrame(frame); else running = false;
}
function kick() { dirty = true; if (!running && !document.hidden) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
document.addEventListener("visibilitychange", () => { if (!document.hidden) kick(); });
calmQ.addEventListener?.("change", kick);
const wait = ms => new Promise(r => setTimeout(r, calm() ? Math.min(ms, 200) : ms));

/* ---------- scenes: every part of the page is a state of the same world ---------- */
const DOOR = { sky: 0, stars: 0, sun: 1, light: .85, lean: 1, drop: 0, shift: 0, tilt: 0, flood: 0, front: 0, eyes: 1, lift: 0, wash: 0 };
const SMALL = { lean: .62, drop: .66, shift: 0, tilt: 0 };
const wide = () => matchMedia("(min-width: 960px) and (min-aspect-ratio: 5/4)").matches;
const skyLift = (k) => { const want = wide() ? .74 : (k || .70), hor = geo.cy + .30 * geo.u; return Math.min(0, -(want * geo.h - hor) / geo.u); };
const sunsFor = (list, spread = .66) => list.map(([k, hex, min], i, a) => { const r = min ? .022 + Math.sqrt(min / 60) * .085 : .010; return { k, x: a.length === 1 ? 0 : (i / (a.length - 1) - .5) * spread, r, on: 1, y: r * .25, c: lin(hex) }; });
let door = { T: { ...DOOR, ...MOODS.watch }, glow: FEED, suns: [] };      // the door keeps its own state while you scroll away
let castGlow = "#ff6a48", hours = 1.5;
const APPS3 = h => [["a", "#4d8dff", h * 60 * .45], ["b", "#ff5a3c", h * 60 * .35], ["c", "#f2a93b", h * 60 * .20]];
function setScene(id) {
  if (id === scene && id !== "door") return; scene = id; root.classList.toggle("past", id !== "door"); root.classList.toggle("flood", id === "door" && door.T.flood > .5);
  const night = { ...DOOR, sky: 1, ...SMALL, eyes: 1, gx: 0, gy: 0, nx: 0, ny: 0 };
  switch (id) {
    case "door": Object.assign(T, door.T); glowT = lin(door.glow); horizon(door.suns); break;
    case "visit1": Object.assign(T, DOOR, MOODS.watch, { gx: 0, gy: .2 }); glowT = lin(FEED); horizon([]); break;
    case "visit2": Object.assign(T, DOOR, MOODS.doubt, { shift: .13, tilt: .04, light: .92 }); glowT = lin(FEED); horizon([]); break;
    case "visit3": Object.assign(T, DOOR, MOODS.soft, { shift: .30, tilt: .09, light: 1 }); glowT = lin(FEED); horizon([]); break;
    case "urgent": Object.assign(T, DOOR, MOODS.soft, { shift: .62, tilt: .12, light: 1, eyes: 0, flood: .16 }); glowT = lin("#ffd9a0"); horizon([]); break;
    case "cast": Object.assign(T, night, MOODS.soft, { stars: .7, lift: skyLift() }); glowT = lin(castGlow); horizon(sunsFor([["c", castGlow, 40]])); break;
    case "sky": Object.assign(T, night, MOODS.listen, { stars: 1, lift: skyLift(.86), wash: Math.max(0, (hours - 2) / 4) }); horizon(sunsFor(APPS3(hours))); break;
    case "read": Object.assign(T, night, MOODS.sleepy, { stars: .45, drop: 2.2, lift: skyLift() }); horizon([]); break;
    case "end": Object.assign(T, DOOR, MOODS.watch, { light: .7 }); glowT = lin(FEED); horizon([]); break;
  }
  kick();
}
const scenes = [...document.querySelectorAll("[data-scene]")];
const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) setScene(e.target.dataset.scene); }, { rootMargin: "-48% 0px -48% 0px" });
scenes.forEach(s => io.observe(s));

/* ---------- he watches your pointer or finger ---------- */
const look = (x, y) => {
  if (scene !== "door" && scene !== "end" && scene !== "visit1") return;
  const ex = geo.cx + T.shift * geo.u, ey = geo.cy - .125 * geo.u - T.lift * geo.u, k = geo.u * .55;
  T.gx = Math.max(-1, Math.min(1, (x - ex) / k)); T.gy = Math.max(-1.4, Math.min(1.4, (y - ey) / k)); T.nx = T.gx * .012; T.ny = T.gy * .008; if (scene === "door") Object.assign(door.T, { gx: T.gx, gy: T.gy, nx: T.nx, ny: T.ny }); kick();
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
  controls.innerHTML = receipt({ rows: [["Door", "The feed"], ["You said", said], ["He said", `“${esc(urgent ? words : line)}”`], ...(o.emergency ? [["Help", `<a href="tel:112">Call 112</a>`]] : [])], big: ["Let in for", `${m} min`], stamp: o.urgent ? "URGENT" : "LET IN", foot: "Tear to go in" })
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
  controls.innerHTML = `<div class="help" role="region" aria-label="Help"><p><b>You don't have to get past anyone right now.</b></p><p>If you might hurt yourself, please reach a person now. In danger, call <a href="tel:112">112</a>. Or message someone you trust.</p><p>In the app, this screen also helps you find a helpline, and the visit is not saved.</p><div class="row"><button type="button" class="btn" data-back>Back to the door</button></div></div>`;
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
  const night = { sun: 0, sky: 1, stars: 1, ...SMALL, lift: skyLift(), gy: -1.2 }; setDoor(night); door.suns = [];
  $("#yourstar").hidden = false;
  await wait(1500); if (!ok()) return;
  say("That one is yours. It stays.", "soft"); setDoor({ gy: 0 });
  controls.innerHTML = `<p class="note">In the app, every time you walk away, a star stays in your sky. Nobody takes them back.</p><div class="row"><button type="button" class="btn lit" data-again>Try him again</button><a class="btn" href="#visit">How a visit goes</a></div>`;
  controls.querySelector("[data-again]").onclick = () => { setDoor({ ...DOOR }); greet(); focusFirst(); }; focusFirst();
}

/* ---------- the eight: a voice only when asked ---------- */
let sound = null, playing = null;
document.querySelectorAll("[data-voice]").forEach(b => b.addEventListener("click", () => {
  const id = b.dataset.voice, li = b.closest("li");
  if (sound) { sound.pause(); sound = null; } document.querySelectorAll("[data-voice]").forEach(x => x.setAttribute("aria-pressed", "false")); document.querySelectorAll(".eight li").forEach(x => x.classList.remove("on"));
  if (playing === id) { playing = null; return; }
  playing = id; b.setAttribute("aria-pressed", "true"); li.classList.add("on");
  castGlow = getComputedStyle(li).getPropertyValue("--c").trim() || castGlow; if (scene === "cast") { glowT = lin(castGlow); horizon(sunsFor([["c" + id, castGlow, 40]])); kick(); }
  sound = new Audio(`voice/${id}.m4a`); sound.onended = () => { b.setAttribute("aria-pressed", "false"); li.classList.remove("on"); playing = null; }; sound.play().catch(() => { b.setAttribute("aria-pressed", "false"); playing = null; });
}));

/* ---------- the sky dial ---------- */
const hoursIn = $("#hours"), hoursOut = $("#hoursout");
hoursIn?.addEventListener("input", () => { hours = +hoursIn.value; hoursOut.textContent = `${hours} h`; if (scene === "sky") { T.wash = Math.max(0, (hours - 2) / 4); horizon(sunsFor(APPS3(hours))); kick(); } });

/* ---------- start ---------- */
const vis = new IntersectionObserver(es => { geo.vis = es[0].isIntersecting; kick(); }); vis.observe($(".stage"));
size(); settle(); greet();
if (stage) Promise.all([load("art/nuhuh-body.webp"), load("art/nuhuh-head.webp")]).then(([b, h]) => { stage.setFigure(b, h); root.classList.add("gl"); kick(); }).catch(() => { stage = null; });
glc.addEventListener("webglcontextlost", e => { e.preventDefault(); stage = null; root.classList.remove("gl"); ox.clearRect(0, 0, ov.width, ov.height); });
window.nh = { S, T, setScene, settle, draw: () => draw(), answer, urgent, leave, greet, get scene() { return scene; }, get running() { return running; } };
