/* Μέντωρ-ΑΙ: η φιγούρα (κουκουβάγια με φούτερ, ακουστικά και αθλητικά).
   Όλα σε SVG, χωρίς εικόνες και βιβλιοθήκες. Κάθε μέλος κινείται με «ελατήριο», ώστε οι
   διαθέσεις να περνούν ομαλά η μία στην άλλη.

   const m = Mentor.mount(στοιχείο, { crop:"full"|"head"|"peek", live:true, tap:true });
   m.mood("think");          μένει μέχρι να αλλάξει
   m.mood("happy", 2200);    γυρίζει μόνη της σε "idle" μετά από 2,2 δευτερόλεπτα
   m.look(στοιχείο);         κοιτάζει εκεί (null: ακολουθεί το ποντίκι ή το δάχτυλο)
   m.say("Πάμε!");           συννεφάκι

   Διαθέσεις: idle wave think happy oops shy peek wink dance spin sleep */
(function () {
"use strict";
const NS = "http://www.w3.org/2000/svg";
const CALM = matchMedia("(prefers-reduced-motion: reduce)");
const VIEW = { full: "0 0 240 300", head: "12 2 216 176", peek: "4 0 232 196" };

const CSS = `
.mentor{display:block;width:100%;height:100%;overflow:visible;user-select:none;-webkit-user-select:none}
.mentor text{font:800 17px ui-monospace,"JetBrains Mono",Consolas,monospace;text-anchor:middle}
.mentor-host{position:relative}
.mentor-host.tap{cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.mentor-host.tap:focus{outline:none}
.mentor-host.tap:focus-visible{outline:3px solid #7C5CFA;outline-offset:4px;border-radius:24px}
.mentor-say{position:absolute;left:50%;bottom:calc(100% + 4px);transform:translateX(-50%) scale(.6);transform-origin:50% 100%;opacity:0;
  background:#fff;color:#241a5e;font:700 14px/1.3 Commissioner,"Segoe UI",system-ui,sans-serif;padding:8px 13px;border-radius:16px;
  box-shadow:0 6px 22px rgba(40,20,120,.25);width:max-content;max-width:210px;text-align:center;pointer-events:none;z-index:3;
  transition:transform .28s cubic-bezier(.3,1.7,.5,1),opacity .16s}
.mentor-say:after{content:"";position:absolute;left:50%;top:100%;margin-left:-7px;border:7px solid transparent;border-top-color:#fff;border-bottom:0}
.mentor-say.on{transform:translateX(-50%) scale(1);opacity:1}
@media (prefers-reduced-motion:reduce){.mentor-say{transition:none}}`;

const DEFS = `
<radialGradient id="mnPlum" cx=".38" cy=".2" r=".95"><stop offset="0" stop-color="#B3A2FF"/><stop offset=".5" stop-color="#7C5CFA"/><stop offset="1" stop-color="#4A2AC4"/></radialGradient>
<radialGradient id="mnFace" cx=".45" cy=".3" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#F0E9FF"/><stop offset="1" stop-color="#CDBDFF"/></radialGradient>
<linearGradient id="mnHood" x1=".2" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#FF8A73"/><stop offset=".55" stop-color="#FB5277"/><stop offset="1" stop-color="#D42A68"/></linearGradient>
<linearGradient id="mnMint" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7DFFE3"/><stop offset=".5" stop-color="#19D9BE"/><stop offset="1" stop-color="#079A97"/></linearGradient>
<radialGradient id="mnIris" cx=".5" cy=".75" r=".75"><stop offset="0" stop-color="#FFE067"/><stop offset=".55" stop-color="#FFAE1F"/><stop offset="1" stop-color="#E8650A"/></radialGradient>
<linearGradient id="mnBeak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD04A"/><stop offset="1" stop-color="#FF8A1F"/></linearGradient>
<linearGradient id="mnLap" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F7F8FF"/><stop offset="1" stop-color="#AEB6DC"/></linearGradient>
<radialGradient id="mnGlow"><stop offset="0" stop-color="#8FF5FF" stop-opacity=".75"/><stop offset="1" stop-color="#8FF5FF" stop-opacity="0"/></radialGradient>
<clipPath id="mnEyeL"><circle cx="84" cy="98" r="29"/></clipPath>
<clipPath id="mnEyeR"><circle cx="156" cy="98" r="29"/></clipPath>`;

const eye = (s, x) => `
<circle cx="${x}" cy="98" r="31.5" fill="#3A1FA3" opacity=".22"/>
<g clip-path="url(#mnEye${s})">
  <circle cx="${x}" cy="98" r="29" fill="#fff"/>
  <g data-p="iris${s}"><circle cx="${x}" cy="98" r="21" fill="url(#mnIris)"/><circle data-p="pup${s}" cx="${x}" cy="98" r="13" fill="#1B1140"/>
    <circle cx="${x - 7}" cy="89" r="6.5" fill="#fff"/><circle cx="${x + 7}" cy="106" r="3" fill="#fff" opacity=".85"/></g>
  <path data-p="low${s}" d="M${x - 40} 0Q${x} -20 ${x + 40} 0V70H${x - 40}Z" fill="#DCCFFF"/>
  <path data-p="lid${s}" d="M${x - 40} -70H${x + 40}V0Q${x} 17 ${x - 40} 0Z" fill="#8468F5" stroke="#4A2AC4" stroke-width="4.5"/>
</g>`;

const shoe = x => `<g><path d="M${x - 5} 240h10v24h-10z" fill="#F79020"/>
<path d="M${x - 19} 281c-2-12 5-23 17-23 8 0 9 5 15 8 7 3 11 6 11 15z" fill="#fff" stroke="#C3C8E4" stroke-width="2"/>
<path d="M${x - 19} 279h43c1 5-1 8-5 8h-34c-4 0-5-4-4-8z" fill="url(#mnMint)"/>
<path d="M${x - 6} 269l10 -5M${x - 1} 273l10 -5" stroke="#B9BEDD" stroke-width="2.6" stroke-linecap="round"/></g>`;

const hand = `<path d="M-13 -5C-17 6 -15 17 -10 19 -6 20 -5 16 -5 16 -4 24 4 24 5 16 5 16 7 20 11 18 16 15 16 4 13 -5Z" fill="url(#mnPlum)"/>
<path d="M-5 16V9M5 16V9" stroke="#4A2AC4" stroke-width="2.2" stroke-linecap="round" opacity=".6"/>
<rect x="-15.5" y="-9" width="31" height="10" rx="5" fill="#C92563"/>`;

const FIG = `
<ellipse data-p="shadow" cx="120" cy="288" rx="62" ry="7" fill="#1A1040" opacity=".2"/>
<g data-p="root">
 <g data-p="body">
  ${shoe(96)}<g transform="matrix(-1 0 0 1 240 0)">${shoe(96)}</g>
  <path d="M120 156C78 156 60 178 57 212c-1 14 0 26 3 32 2 5 6 6 12 6h96c6 0 10-1 12-6 3-6 4-18 3-32-3-34-21-56-63-56z" fill="url(#mnHood)"/>
  <path d="M62 240h116c0 8-3 13-11 13H73c-8 0-11-5-11-13z" fill="#C92563"/>
  <path d="M84 238l7-22c1-3 3-4 6-4h46c3 0 5 1 6 4l7 22z" fill="#fff" opacity=".17"/>
  <path d="M137 197h-32m12-12-13 12 13 12" fill="none" stroke="#fff" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M70 172c10 16 90 16 100 0l-8-16H78z" fill="#B81F5B"/>
 </g>
 <g data-p="head">
  <g data-p="earL"><path d="M46 82C30 66 20 44 20 24c9 3 16 8 21 13-2-10-2-19 0-27 20 6 38 18 52 36z" fill="url(#mnPlum)"/><path d="M34 44c4 11 10 20 18 27M53 32c4 9 10 16 18 22" fill="none" stroke="#C9BCFF" stroke-width="5" stroke-linecap="round" opacity=".75"/></g>
  <g data-p="earR"><path d="M194 82c16-16 26-38 26-58-9 3-16 8-21 13 2-10 2-19 0-27-20 6-38 18-52 36z" fill="url(#mnPlum)"/><path d="M206 44c-4 11-10 20-18 27M187 32c-4 9-10 16-18 22" fill="none" stroke="#C9BCFF" stroke-width="5" stroke-linecap="round" opacity=".75"/></g>
  <path d="M120 30C70 30 38 58 38 104c0 42 34 66 82 66s82-24 82-66c0-46-32-74-82-74z" fill="url(#mnPlum)"/>
  <path d="M40 92C40 20 200 20 200 92" fill="none" stroke="#087F80" stroke-width="13" stroke-linecap="round"/>
  <path d="M40 91C40 18 200 18 200 91" fill="none" stroke="url(#mnMint)" stroke-width="9" stroke-linecap="round"/>
  <path d="M106 45l6 6 6-6M122 45l6 6 6-6M114 55l6 6 6-6" fill="none" stroke="#C9BCFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>
  <g data-p="face">
   <path d="M120 74C112 58 92 55 76 58 54 62 46 82 47 102c1 26 22 47 44 50 12 2 22-1 29-6 7 5 17 8 29 6 22-3 43-24 44-50 1-20-7-40-29-44-16-3-36 0-44 16z" fill="url(#mnFace)"/>
   <ellipse data-p="glow" cx="120" cy="140" rx="70" ry="38" fill="url(#mnGlow)" opacity="0"/>
   <g data-p="blush"><ellipse cx="64" cy="132" rx="11" ry="6.5" fill="#FF7FA8"/><ellipse cx="176" cy="132" rx="11" ry="6.5" fill="#FF7FA8"/></g>
   ${eye("L", 84)}${eye("R", 156)}
   <path data-p="browL" d="M64 55Q80 43 100 53" fill="none" stroke="#4A2AC4" stroke-width="7" stroke-linecap="round"/>
   <path data-p="browR" d="M140 53Q160 43 176 55" fill="none" stroke="#4A2AC4" stroke-width="7" stroke-linecap="round"/>
   <path data-p="jaw" d="M107 124Q120 130 133 124 132 142 120 143 108 142 107 124Z" fill="#8E1B45"/>
   <path d="M120 107c9 0 16 7 17 13 1 5-4 7-8 9-4 3-6 8-9 8s-5-5-9-8c-4-2-9-4-8-9 1-6 8-13 17-13z" fill="url(#mnBeak)"/>
   <path d="M113 114c3-3 8-3 11-2" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7"/>
  </g>
  <g><rect x="22" y="78" width="25" height="50" rx="12" fill="url(#mnMint)"/><rect data-p="ledL" x="28" y="90" width="7" height="26" rx="3.5" fill="#fff"/>
   <rect x="193" y="78" width="25" height="50" rx="12" fill="url(#mnMint)"/><rect data-p="ledR" x="205" y="90" width="7" height="26" rx="3.5" fill="#fff"/></g>
 </g>
 <g data-p="arms">
  <path data-p="armLs" fill="none" stroke="#B81F5B" stroke-width="30" stroke-linecap="round"/><path data-p="armL" fill="none" stroke="#FB5F78" stroke-width="25" stroke-linecap="round"/><g data-p="handL">${hand}</g>
  <path data-p="armRs" fill="none" stroke="#B81F5B" stroke-width="30" stroke-linecap="round"/><path data-p="armR" fill="none" stroke="#F04A74" stroke-width="25" stroke-linecap="round"/><g data-p="handR">${hand}</g>
 </g>
 <g data-p="lap"><path d="M76 198q0-7 7-7h74q7 0 7 7v46H76z" fill="url(#mnLap)"/><path d="M64 244h112q0 9-9 9H73q-9 0-9-9z" fill="#8D96C4"/>
  <path d="M133 218h-24m9-9-10 9 10 9" fill="none" stroke="#7C5CFA" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>
</g>
<g data-p="fx"></g>`;

/* ---------- στάσεις ---------- */
const BASE = { y:0, sq:0, lean:0, spin:0, hr:0, hx:0, hy:0, lx:50, ly:226, lr:8, rx:190, ry:226, rr:-8, eL:0, eR:0,
  gx:0, gy:0, tL:0, tR:0, low:0, pu:1, bL:0, bR:0, by:0, jaw:0, blush:.5, lap:0, glow:0, led:.6 };
const { sin, cos, abs, PI, max, min } = Math;
const SPEED = { tL:[900, 52], tR:[900, 52], gx:[260, 28], gy:[260, 28], y:[520, 34], spin:[400, 40], jaw:[420, 30], sq:[380, 22], eL:[190, 9], eR:[190, 9], lap:[260, 19] };
const POSE = {
  idle: t => ({ sq: sin(t * 2.1) * .012, hy: sin(t * 2.1 + .6) * 1.6, hr: sin(t * .8) * 3, lx: 50 + sin(t * 2.1) * 1.5, rx: 190 - sin(t * 2.1) * 1.5,
    lean: sin(t * .8) * .8, led: .55 + sin(t * 3) * .3 }),
  wave: t => ({ ...POSE.idle(t), rx: 214 + sin(t * 11) * 11, ry: 118 - abs(cos(t * 11)) * 4, rr: 180 + sin(t * 11) * 24, hr: -6 + sin(t * 5.5) * 2, lean: -2, jaw: .8, low: .3, by: -4, blush: .8 }),
  think: t => { const up = t % 5.2 > 3.4, k = sin(t * 19);
    return { lap: 1, glow: up ? .35 : .9, lx: 74, ly: 238 + k * 5, lr: -20, rx: 166, ry: 238 - k * 5, rr: 20, hy: up ? -2 : 5 + abs(k), hr: up ? 9 : sin(t * 2) * 2,
      lookX: up ? .75 : sin(t * 5) * .35, lookY: up ? -.95 : .85, bL: up ? -10 : 8, bR: up ? 4 : -8, by: up ? -6 : 1, tL: up ? 0 : .2, tR: up ? 0 : .2, led: .6 + k * .4, sq: k * .004 }; },
  happy: t => { const f = max(0, 1 - t / 2.4), a = abs(sin(t * 6.2));
    return { y: -34 * a * f, sq: a < .22 ? .09 * f : -.05 * a * f, lx: 26 + sin(t * 12) * 6, ly: 116, lr: 180, rx: 214 - sin(t * 12) * 6, ry: 116, rr: 180, low: .55, jaw: 1, by: -6, blush: 1, hr: sin(t * 6.2) * 6, eL: -6, eR: 6, led: 1 }; },
  oops: t => ({ ...POSE.idle(t), rx: 212 + sin(t * 13) * 4, ry: 82, rr: 172, lr: 0, hr: -8, hx: -3, lookX: -.7, lookY: .5, eL: -20, eR: 24, bL: -16, bR: 16, by: -2, tL: .18, tR: .18, low: .1, jaw: .15 }),
  shy: t => ({ lx: 85, ly: 113 + sin(t * 3), lr: 176, rx: 155, ry: 113 + sin(t * 3), rr: 184, hy: 5, tL: 1, tR: 1, blush: 1, eL: -10, eR: 10, jaw: .35, hr: sin(t * 1.6) * 2 }),
  peek: t => ({ ...POSE.shy(t), lx: 66, ly: 150, lr: 165, tL: .1, hr: -5, lookX: .3, lookY: .6, by: -6, jaw: .6 }),
  wink: t => ({ ...POSE.idle(t), tR: 1, low: .35, hr: 9, rx: 206, ry: 142, rr: 170, jaw: .8, bL: -6, by: -5, blush: 1 }),
  dance: t => { const s = sin(t * 7.5), b = abs(cos(t * 7.5));
    return { y: -9 * b, sq: .05 * (1 - b), lean: s * 7, hr: -s * 11, hx: s * 5, lx: 36, ly: 172 + s * 46, lr: 90 + s * 80, rx: 204, ry: 172 - s * 46, rr: -90 + s * 80, tL: .1, tR: .1, low: .6, jaw: .8, blush: 1, eL: s * 8, eR: s * 8, led: b }; },
  spin: t => { const p = min(1, t / .75);
    return { y: -46 * sin(PI * p), spin: 360 * p, lx: 34, ly: 150, lr: 130, rx: 206, ry: 150, rr: -130, low: p < 1 ? .2 : .55, jaw: 1, blush: 1, by: -5 }; },
  sleep: t => ({ hy: 9 + sin(t * 1.3) * 2.5, hr: 7, sq: sin(t * 1.3) * .02, tL: 1, tR: 1, eL: -14, eR: 14, by: 5, blush: .7, led: .2, lookX: 0, lookY: .4 })
};
const STILL = { happy: .25, wave: .14, spin: 2, dance: .2 };      // ακίνητη στιγμή, για όποιον έχει ζητήσει λιγότερη κίνηση
const KEYS = Object.keys(BASE);
const WORDS = ["ΑΝ", "ΓΙΑ", "ΟΣΟ", "←", "ΚΑΙ", "MOD", "?", "DIV"];
const TINT = ["#FB5277", "#12BFAA", "#FFA51F", "#7C5CFA"];

/* ---------- ποντίκι / δάχτυλο ---------- */
const ptr = { x: 0, y: 0, at: -1e9 };
let lastAct = performance.now();
addEventListener("pointermove", e => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.at = lastAct = performance.now(); }, { passive: true });
["pointerdown", "keydown", "scroll"].forEach(n => addEventListener(n, () => { lastAct = performance.now(); }, { passive: true, capture: true }));

const figs = new Set();
let raf = 0, prev = 0;
function kick() { if (!raf && figs.size && !document.hidden && !CALM.matches) { prev = performance.now(); raf = requestAnimationFrame(loop); } }
function loop(now) {
  raf = 0;
  const dt = min(.05, (now - prev) / 1000); prev = now;
  for (const f of figs) { if (!f.svg.isConnected) f.destroy(); else if (f.seen) f.step(dt, now); }
  if (figs.size && !document.hidden) raf = requestAnimationFrame(loop);
}
document.addEventListener("visibilitychange", kick);
CALM.addEventListener("change", () => { figs.forEach(f => f.still()); kick(); });
const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => { if (e.target._mn) e.target._mn.seen = e.isIntersecting; }), { rootMargin: "60px" }) : null;

let ready = false;
function setup() {
  if (ready) return; ready = true;
  const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
  const s = document.createElementNS(NS, "svg");
  s.setAttribute("width", 0); s.setAttribute("height", 0); s.setAttribute("aria-hidden", "true"); s.style.position = "absolute";
  s.innerHTML = "<defs>" + DEFS + "</defs>"; document.body.prepend(s);
}

const LINES = ["Πάμε να το σπάσουμε κομμάτια;", "Μία υπόδειξη και το έχεις!", "Κάνε πίνακα τιμών. Πάντα βοηθά!", "Μη ξεχάσεις το ΤΕΛΟΣ_ΑΝ 😉", "Αρχικοποίησες τον αθροιστή;", "Το λάθος είναι μισή λύση!"];
let line = Math.floor(Math.random() * LINES.length);

class Fig {
  constructor(host, o) {
    this.host = host; this.crop = o.crop || "full"; this.live = o.live !== false;
    const svg = this.svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", VIEW[this.crop]); svg.setAttribute("class", "mentor"); svg.setAttribute("aria-hidden", "true");
    if (this.crop === "peek") svg.style.overflow = "hidden";
    svg.innerHTML = FIG;
    this.p = {}; svg.querySelectorAll("[data-p]").forEach(e => { this.p[e.dataset.p] = e; });
    if (this.crop === "head") ["shadow", "body", "arms", "lap"].forEach(k => this.p[k].remove());
    host.textContent = ""; host.appendChild(svg); host.classList.add("mentor-host");
    this.x = { ...BASE }; this.v = {}; KEYS.forEach(k => { this.v[k] = 0; });
    this.t = 0; this.name = "idle"; this.until = 0; this.seen = true; this.clock = Math.random() * 5;
    this.blink = 1.5 + Math.random() * 3; this.wx = 0; this.wy = 0; this.wander = 0; this.bits = []; this.spawn = 0; this.fid = 6 + Math.random() * 6;
    if (o.tap) this.tappable();
    if (this.live) { figs.add(this); svg._mn = this; if (io) io.observe(svg); }
    this.still(); kick();
  }
  tappable() {
    const h = this.host; h.classList.add("tap"); h.tabIndex = 0; h.setAttribute("role", "button"); h.setAttribute("aria-label", "Μέντωρ-ΑΙ: πάτησέ με");
    const b = this.bubble = document.createElement("div"); b.className = "mentor-say"; b.setAttribute("aria-live", "polite"); h.appendChild(b);
    const tricks = ["spin", "dance", "wink", "happy"]; let n = 0;
    const go = () => { if (this.name === "think") return;
      const m = tricks[n++ % tricks.length]; this.mood(m, { spin: 1500, dance: 2600, wink: 1500, happy: 2000 }[m]); this.say(LINES[line++ % LINES.length]); };
    h.addEventListener("click", go);
    h.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  }
  say(text, ms = 2800) {
    if (!this.bubble) return this;
    this.bubble.textContent = text; this.bubble.classList.add("on");
    clearTimeout(this.sayT); this.sayT = setTimeout(() => this.bubble.classList.remove("on"), ms); return this;
  }
  mood(name, ms) {
    if (!POSE[name]) name = "idle";
    if (this.name === "spin" || name === "spin") { this.x.spin = 0; this.v.spin = 0; }
    this.name = name; this.t = 0; clearTimeout(this.moodT);
    if (ms) this.moodT = setTimeout(() => this.mood("idle"), ms);
    if (!CALM.matches && this.live && (name === "happy" || name === "spin")) this.burst();
    if (CALM.matches || !this.live) this.still();
    return this;
  }
  look(el) { this.eyeOn = el; return this; }
  still() {                                   // σχεδιάζει μία στάση χωρίς κίνηση
    if (!CALM.matches && this.live && this.started) return;
    this.started = true;
    const q = { ...BASE, ...POSE[this.name](STILL[this.name] || 0) };
    if (this.name === "happy") q.y = 0;
    if (this.name === "spin") q.spin = 0;
    if (q.lookX !== undefined) { q.gx = q.lookX; q.gy = q.lookY; }
    KEYS.forEach(k => { this.x[k] = q[k]; this.v[k] = 0; });
    this.clear(); this.draw();
  }
  clear() { this.bits.forEach(b => b.el.remove()); this.bits = []; }
  bit(text, x, y, vx, vy, life, g, fill, size) {
    let el;
    if (text) { el = document.createElementNS(NS, "text"); el.textContent = text; if (size) el.style.fontSize = size + "px"; }
    else { el = document.createElementNS(NS, "rect"); el.setAttribute("width", 9); el.setAttribute("height", 6); el.setAttribute("rx", 2); }
    el.setAttribute("fill", fill); this.p.fx.appendChild(el);
    this.bits.push({ el, x, y, vx, vy, life, age: 0, g, r: 0, vr: text ? 0 : (Math.random() - .5) * 700 });
  }
  burst() {
    for (let i = 0; i < 18; i++) { const a = -PI / 2 + (i / 17 - .5) * 2.6, s = 170 + Math.random() * 130;
      this.bit(i % 6 === 2 ? "✓" : "", 120, 110, cos(a) * s, sin(a) * s, 1.1 + Math.random() * .4, 420, TINT[i % 4], 22); }
  }
  gaze(dt, now) {
    let tx = null, ty;
    if (this.eyeOn && this.eyeOn.isConnected) { const r = this.eyeOn.getBoundingClientRect(); tx = r.left + r.width / 2; ty = r.top + r.height / 2; }
    else if (now - ptr.at < 3500) { tx = ptr.x; ty = ptr.y; }
    if (tx !== null) { const r = this.svg.getBoundingClientRect(), dx = tx - r.left - r.width / 2, dy = ty - r.top - r.height * .36, d = Math.hypot(dx, dy) || 1, k = min(1, d / 130);
      return [dx / d * k, dy / d * k]; }
    if ((this.wander -= dt) < 0) { this.wander = 1 + Math.random() * 2.4; const c = Math.random() < .45; this.wx = c ? 0 : (Math.random() - .5) * 1.7; this.wy = c ? 0 : (Math.random() - .5) * 1.1; }
    return [this.wx, this.wy];
  }
  step(dt, now) {
    this.t += dt; this.clock += dt;
    let name = this.name;
    if (name === "idle" && now - lastAct > 50000) name = "sleep";
    const q = { ...BASE, ...POSE[name](name === "idle" || name === "sleep" ? this.clock : this.t) };
    if (q.lookX !== undefined) { q.gx = q.lookX; q.gy = q.lookY; } else { const g = this.gaze(dt, now); q.gx = g[0]; q.gy = g[1]; q.hr += g[0] * 4; q.hx += g[0] * 3; q.hy += g[1] * 2; }
    if ((this.blink -= dt) < 0) { if (this.blink < -.11) this.blink = Math.random() < .2 ? .12 : 2 + Math.random() * 3.5; q.tL = q.tR = 1; }
    if (name === "idle" && (this.fid -= dt) < 0) {      // μικρές κινήσεις όταν περιμένει
      if (this.fid < -1.6) { this.fid = 5 + Math.random() * 7; this.fk = Math.floor(Math.random() * 3); }
      const s = sin(this.clock * 9);
      if (this.fk === 0) { q.eL += s * 16; q.eR += s * -16; }
      else if (this.fk === 1) { q.rx = 207; q.ry = 118; q.rr = 180; q.hy += s * 4; q.low = .5; q.led = 1; }   // πιάνει το ακουστικό και κουνά το κεφάλι
      else { q.hr += 12; q.bL = -8; q.by = -5; }
    }
    q.eL += max(-26, min(26, this.v.y * .05)); q.eR -= max(-26, min(26, this.v.y * .05));      // τα αυτιά καθυστερούν στο άλμα
    const n = Math.ceil(dt / .008), h = dt / n;
    for (const k of KEYS) { const s = SPEED[k] || [170, 17]; let x = this.x[k], v = this.v[k];
      for (let i = 0; i < n; i++) { v += ((q[k] - x) * s[0] - v * s[1]) * h; x += v * h; }
      this.x[k] = x; this.v[k] = v; }
    if (this.crop !== "head" && (this.spawn -= dt) < 0) {
      if (name === "think") { this.spawn = .55; const i = Math.floor(Math.random() * WORDS.length), l = Math.random() < .5;
        this.bit(WORDS[i], l ? 62 : 178, 196, (l ? -1 : 1) * (22 + Math.random() * 16), -62, 1.9, 0, TINT[i % 4], 19); }
      else if (name === "sleep") { this.spawn = 1.3; this.bit("z", 186, 60, 12, -26, 2.2, 0, "#7C5CFA", 24); }
      else this.spawn = 0;
    }
    this.bits = this.bits.filter(b => { b.age += dt; if (b.age > b.life) { b.el.remove(); return false; }
      b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt;
      b.el.setAttribute("transform", `translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${b.r.toFixed(0)})`);
      b.el.setAttribute("opacity", min(1, b.age * 6, (b.life - b.age) * 2.5).toFixed(2)); return true; });
    this.draw();
  }
  draw() {
    const x = this.x, p = this.p, T = (e, v) => e && e.setAttribute("transform", v), f = v => v.toFixed(2);
    let sx = cos(x.spin * PI / 180); if (abs(sx) < .06) sx = sx < 0 ? -.06 : .06;
    T(p.root, `translate(120 ${f(286 + x.y)}) rotate(${f(x.lean)}) scale(${f(sx * (1 + x.sq))} ${f(1 - x.sq)}) translate(-120 -286)`);
    if (p.shadow) { const k = max(.45, 1 + x.y / 90); T(p.shadow, `translate(120 288) scale(${f(k)} ${f(k)}) translate(-120 -288)`); }
    T(p.head, `translate(${f(x.hx)} ${f(x.hy)}) rotate(${f(x.hr)} 120 160)`);
    T(p.face, `translate(${f(x.gx * 4.5)} ${f(x.gy * 3.5)})`);
    T(p.earL, `translate(${f(-x.gx * 2)} 0) rotate(${f(x.eL)} 64 58)`); T(p.earR, `translate(${f(-x.gx * 2)} 0) rotate(${f(x.eR)} 176 58)`);
    for (const s of ["L", "R"]) {
      T(p["iris" + s], `translate(${f(x.gx * 8.5)} ${f(x.gy * 8)})`); p["pup" + s].setAttribute("r", f(13 * x.pu));
      T(p["lid" + s], `translate(0 ${f(56 + max(0, min(1.05, x["t" + s])) * 54)})`);
      T(p["low" + s], `translate(0 ${f(142 - max(0, min(1, max(x.low, x["t" + s] * .6))) * 34)})`);
      T(p["brow" + s], `translate(0 ${f(x.by)}) rotate(${f(x["b" + s])} ${s === "L" ? 84 : 156} 50)`);
    }
    T(p.jaw, `translate(0 124) scale(1 ${f(max(.05, x.jaw))}) translate(0 -124)`);
    p.blush.setAttribute("opacity", f(max(0, min(1, x.blush)))); p.glow.setAttribute("opacity", f(max(0, min(1, x.glow))));
    p.ledL.setAttribute("opacity", f(max(.15, min(1, x.led)))); p.ledR.setAttribute("opacity", f(max(.15, min(1, x.led))));
    if (!p.arms) return;
    this.arm("L", 73, 184, x.lx, x.ly, x.lr, -1); this.arm("R", 167, 184, x.rx, x.ry, x.rr, 1);
    const l = max(0, x.lap); p.lap.style.display = l < .02 ? "none" : ""; T(p.lap, `translate(120 253) scale(${f(l)}) translate(-120 -253)`);
  }
  arm(s, x0, y0, x1, y1, r, side) {           // ο αγκώνας λυγίζει προς τα έξω όσο πιο κοντά είναι το χέρι
    const d = Math.hypot(x1 - x0, y1 - y0), b = max(0, 78 - d) * .7, cx = (x0 + x1) / 2 + side * b, cy = (y0 + y1) / 2 + b * .35;
    const path = `M${x0} ${y0}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
    this.p["arm" + s].setAttribute("d", path); this.p["arm" + s + "s"].setAttribute("d", path);
    this.p["hand" + s].setAttribute("transform", `translate(${x1.toFixed(1)} ${y1.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${-side} 1)`);
  }
  destroy() { figs.delete(this); if (io) io.unobserve(this.svg); clearTimeout(this.moodT); clearTimeout(this.sayT); }
}

window.Mentor = { mount(host, o = {}) { setup(); return new Fig(host, o); } };
})();
