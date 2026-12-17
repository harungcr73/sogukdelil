/* Soğuk Delil: Gece Frekansı — site.js */
(() => {
"use strict";
const D = window.SD;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const pad = n => String(n).padStart(2, "0");

/* ================= language ================= */
let lang = store.get("sd-lang", null) || ((navigator.language || "tr").toLowerCase().startsWith("tr") ? "tr" : "en");
const T = (tr, en) => (lang === "en" ? en : tr);
const L = obj => obj[lang] || obj.tr;
const langHooks = [];

function applyLang() {
  document.documentElement.lang = lang;
  $$("[data-en]").forEach(el => {
    if (el.dataset.tr === undefined) el.dataset.tr = el.innerHTML;
    el.innerHTML = lang === "en" ? el.dataset.en : el.dataset.tr;
  });
  $$("[data-en-alt]").forEach(el => {
    if (el.dataset.trAlt === undefined) el.dataset.trAlt = el.alt;
    el.alt = lang === "en" ? el.dataset.enAlt : el.dataset.trAlt;
  });
  $$("[data-en-aria]").forEach(el => {
    if (el.dataset.trAria === undefined) el.dataset.trAria = el.getAttribute("aria-label");
    el.setAttribute("aria-label", lang === "en" ? el.dataset.enAria : el.dataset.trAria);
  });
  $$("[data-lang-toggle]").forEach(b => { b.innerHTML = lang === "en" ? "TR/<b>EN</b>" : "<b>TR</b>/EN"; });
  $("#hero-title").dataset.text = T("SOĞUK\nDELİL", "COLD\nEVIDENCE");
  document.title = T("Soğuk Delil: Gece Frekansı | Gerilimli dedektif oyunu, iPhone ve Android",
    "Cold Evidence: Night Frequency | A tense detective mystery for iPhone and Android");
  langHooks.forEach(fn => fn());
}
$$("[data-lang-toggle]").forEach(b => b.addEventListener("click", () => {
  lang = lang === "tr" ? "en" : "tr";
  store.set("sd-lang", lang);
  applyLang();
  sfx.play("dokun", { vol: 0.5 });
}));

/* ================= audio ================= */
const sfx = (() => {
  let ctx = null, master = null, on = false;
  const buffers = {}, loading = {};
  const loops = {};
  let noise = null;
  function init() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
  }
  function load(name) {
    if (!ctx) return Promise.resolve(null);
    if (buffers[name]) return Promise.resolve(buffers[name]);
    if (!loading[name]) {
      loading[name] = fetch(`assets/sfx/${name}.mp3`).then(r => r.arrayBuffer())
        .then(b => new Promise((res, rej) => ctx.decodeAudioData(b, res, rej)))
        .then(buf => (buffers[name] = buf)).catch(() => null);
    }
    return loading[name];
  }
  function play(name, { vol = 1, rate = 1 } = {}) {
    if (!on || !ctx) return;
    const go = buf => {
      if (!buf || !on) return;
      const s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = buf; s.playbackRate.value = rate; g.gain.value = vol;
      s.connect(g).connect(master); s.start();
    };
    buffers[name] ? go(buffers[name]) : load(name).then(go);
  }
  // looped tracks with smooth gain control
  function loop(name, vol, fade = 0.8) {
    if (!ctx) return;
    let l = loops[name];
    if (!l) {
      l = loops[name] = { g: ctx.createGain(), src: null, target: 0 };
      l.g.gain.value = 0;
      l.g.connect(master);
      load(name).then(buf => {
        if (!buf) return;
        const s = ctx.createBufferSource();
        s.buffer = buf; s.loop = true; s.connect(l.g); s.start();
        l.src = s;
      });
    }
    l.target = vol;
    const t = ctx.currentTime;
    l.g.gain.cancelScheduledValues(t);
    l.g.gain.setValueAtTime(l.g.gain.value, t);
    l.g.gain.linearRampToValueAtTime(on ? vol : 0, t + fade);
  }
  function staticNoise(level) {
    if (!ctx) return;
    if (!noise) {
      const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1800; bp.Q.value = 0.6;
      const g = ctx.createGain(); g.gain.value = 0;
      s.connect(bp).connect(g).connect(master); s.start();
      noise = { g, bp };
    }
    const t = ctx.currentTime;
    noise.g.gain.cancelScheduledValues(t);
    noise.g.gain.setTargetAtTime(on ? level : 0, t, 0.06);
    noise.bp.frequency.setTargetAtTime(1200 + Math.random() * 1600, t, 0.1);
  }
  function setOn(v) {
    on = v;
    if (v) { init(); if (ctx && ctx.state === "suspended") ctx.resume(); }
    if (!ctx) return;
    const t = ctx.currentTime;
    Object.values(loops).forEach(l => {
      l.g.gain.cancelScheduledValues(t);
      l.g.gain.setValueAtTime(l.g.gain.value, t);
      l.g.gain.linearRampToValueAtTime(v ? l.target : 0, t + 0.5);
    });
    if (noise && !v) noise.g.gain.setTargetAtTime(0, t, 0.05);
    $("#snd").setAttribute("aria-pressed", String(v));
    $("#snd use").setAttribute("href", v ? "#snd-on" : "#snd-off");
  }
  function preload(list) { list.forEach(load); }
  return { init, play, loop, staticNoise, setOn, preload, get on() { return on; } };
})();

let typeLast = 0;
function typeTick() {
  const n = performance.now();
  if (n - typeLast > 55) { typeLast = n; sfx.play("type", { vol: 0.35, rate: 0.9 + Math.random() * 0.25 }); }
}

/* type text into element; returns cancel fn */
function typeInto(el, text, { speed = 32, sound = true, cursor = true, done } = {}) {
  let i = 0, dead = false, timer;
  el.textContent = "";
  const cur = document.createElement("span");
  cur.className = "cur";
  const txt = document.createTextNode("");
  el.append(txt);
  if (cursor) el.append(cur);
  const step = () => {
    if (dead) return;
    if (reduced) { txt.data = text; i = text.length; }
    else {
      const ch = text[i++];
      txt.data += ch;
      if (sound && ch && ch.trim()) typeTick();
    }
    if (i < text.length) timer = setTimeout(step, /[.,!?…]/.test(text[i - 1]) ? speed * 7 : speed);
    else { if (!cursor) cur.remove(); done && done(); }
  };
  step();
  return () => { dead = true; clearTimeout(timer); };
}

/* ================= gate ================= */
const gate = $("#gate");
function startGate() {
  applyLang();
  const lines = T(
    ["> bağlantı kuruluyor…", "> 23.17 MHz · sinyal bulundu", "> biri seni dinliyor."],
    ["> establishing link…", "> 23.17 MHz · signal found", "> someone is listening to you."]);
  const log = $("#gate-log");
  let k = 0;
  const next = () => {
    if (!document.getElementById("gate-choice")) return; // visitor already entered
    if (k >= lines.length) { $("#gate-choice").classList.add("on"); return; }
    const p = document.createElement("div");
    log.append(p);
    typeInto(p, lines[k++], { speed: reduced ? 0 : 26, sound: false, cursor: k === lines.length, done: () => setTimeout(next, 260) });
  };
  next();
}
$$("#gate [data-sound]").forEach(b => b.addEventListener("click", () => enter(b.dataset.sound === "1")));
function enter(withSound) {
  store.set("sd-sound", withSound);
  sfx.init();
  sfx.setOn(withSound);
  if (withSound) {
    sfx.preload(["glitch", "stinger", "type", "dokun", "frequency", "noir", "kanit", "pickup", "decoy", "connect", "snap", "stamp", "ring", "heartbeat", "fail"]);
    sfx.play("stinger", { vol: 0.6 });
    sfx.play("glitch", { vol: 0.5 });
    sfx.loop("noir", 0.22, 3);
  }
  gate.classList.add("gone");
  document.body.classList.remove("locked");
  document.body.classList.add("cursor");
  setTimeout(() => { gate.remove(); }, 900);
  glitchTitle();
  try { sessionStorage.setItem("sd-gate", "1"); } catch {}
}
let seenGate = false;
try { seenGate = sessionStorage.getItem("sd-gate") === "1"; } catch {}
if (seenGate) {
  gate.remove();
  document.body.classList.remove("locked");
  document.body.classList.add("cursor");
  applyLang();
  // audio needs a gesture: arm on first interaction if user chose sound before
  if (store.get("sd-sound", false)) {
    const arm = () => { sfx.init(); sfx.setOn(true); sfx.loop("noir", 0.22, 3); window.removeEventListener("pointerdown", arm); window.removeEventListener("keydown", arm); };
    window.addEventListener("pointerdown", arm, { once: true });
    window.addEventListener("keydown", arm, { once: true });
  }
} else {
  startGate();
}

$("#snd").addEventListener("click", () => {
  sfx.init();
  const v = !sfx.on;
  sfx.setOn(v);
  store.set("sd-sound", v);
  if (v) { sfx.loop(caseState.danger ? "chase" : "noir", caseState.danger ? 0.3 : 0.22); sfx.play("dokun", { vol: 0.6 }); }
});

/* ================= cursor ================= */
const ret = $("#reticle");
if (finePointer) {
  window.addEventListener("pointermove", e => {
    ret.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
    const hot = e.target.closest && e.target.closest("a,button,.dial,.knob,.flag,.card,.glint,.choice,summary");
    ret.classList.toggle("hot", !!hot);
  }, { passive: true });
  document.addEventListener("pointerleave", () => (ret.style.opacity = "0"));
  document.addEventListener("pointerenter", () => (ret.style.opacity = ""));
}

/* ================= nav ================= */
const nav = $("#nav");
let lastY = 0;
window.addEventListener("scroll", () => {
  const y = scrollY;
  nav.classList.toggle("solid", y > 40);
  nav.classList.toggle("hide", y > 600 && y > lastY + 4 && !$("#nav-links").classList.contains("open"));
  if (y < lastY - 4) nav.classList.remove("hide");
  lastY = y;
}, { passive: true });
$("#menu-btn").addEventListener("click", () => {
  const o = $("#nav-links").classList.toggle("open");
  $("#menu-btn").setAttribute("aria-expanded", String(o));
});
$$("#nav-links a").forEach(a => a.addEventListener("click", () => {
  $("#nav-links").classList.remove("open");
  $("#menu-btn").setAttribute("aria-expanded", "false");
}));
const navMap = new Map($$("#nav-links a").map(a => [a.getAttribute("href").slice(1), a]));
const navIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { navMap.forEach(a => a.classList.remove("on")); navMap.get(e.target.id)?.classList.add("on"); }
}), { rootMargin: "-45% 0px -50% 0px" });
navMap.forEach((a, id) => { const el = document.getElementById(id); if (el) navIO.observe(el); });

/* put the store the visitor can actually use first */
const ua = navigator.userAgent || "";
if (/android/i.test(ua)) {
  $$(".stores").forEach(s => { const p = s.querySelector('[href*="play.google"]'); if (p) s.prepend(p); });
}

/* ================= reveal ================= */
const revealIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); revealIO.unobserve(e.target); }
}), { threshold: 0.12 });
$$(".reveal").forEach(el => revealIO.observe(el));

/* ================= hero flashlight ================= */
const hero = $("#top"), heroDark = $("#hero-dark");
let heroPointer = 0, heroVisible = true;
function heroLight(x, y) {
  const r = hero.getBoundingClientRect();
  heroDark.style.setProperty("--mx", (x - r.left) + "px");
  heroDark.style.setProperty("--my", (y - r.top) + "px");
}
hero.addEventListener("pointermove", e => { heroPointer = performance.now(); heroLight(e.clientX, e.clientY); }, { passive: true });
hero.addEventListener("pointerdown", e => { heroPointer = performance.now(); heroLight(e.clientX, e.clientY); }, { passive: true });
new IntersectionObserver(es => { heroVisible = es[0].isIntersecting; }).observe(hero);
function setHeroRadius() { heroDark.style.setProperty("--rad", (innerWidth < 700 ? 150 : 240) + "px"); }
setHeroRadius();
addEventListener("resize", setHeroRadius);
(function wander(t) {
  if (heroVisible && performance.now() - heroPointer > 2200) {
    const r = hero.getBoundingClientRect();
    const s = t / 1000;
    const x = r.width * (0.62 + 0.24 * Math.sin(s * 0.45) + 0.05 * Math.sin(s * 1.7));
    const y = r.height * (0.45 + 0.22 * Math.sin(s * 0.33 + 1) + 0.04 * Math.cos(s * 2.1));
    heroDark.style.setProperty("--mx", x + "px");
    heroDark.style.setProperty("--my", y + "px");
  }
  requestAnimationFrame(wander);
})(0);

/* writing on the wall, only visible under the light */
const wallSpots = [[58, 18, -6], [74, 30, 4], [62, 62, -3], [84, 74, 6], [52, 84, -8], [88, 14, 3], [70, 48, -2]];
function renderWall() {
  const w = L(D.whispers);
  $("#hero-writing").innerHTML = wallSpots.map((p, i) =>
    `<span style="left:${p[0]}%;top:${p[1]}%;--r:${p[2]}deg">${esc(w[(i * 2 + 1) % w.length])}</span>`).join("");
}
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
langHooks.push(renderWall);

function glitchTitle() {
  const h = $("#hero-title");
  h.classList.remove("go"); void h.offsetWidth; h.classList.add("go");
  setTimeout(() => h.classList.remove("go"), 800);
}
$("#hero-title").addEventListener("pointerenter", () => { glitchTitle(); sfx.play("glitch", { vol: 0.25 }); });

/* ================= countdowns ================= */
function nextAt(h, m) {
  const n = new Date(), t = new Date(n);
  t.setHours(h, m, 0, 0);
  if (t <= n) t.setDate(t.getDate() + 1);
  return t - n;
}
function fmt(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
}
let wasLive = false;
function tickClocks() {
  const n = new Date();
  const live = n.getHours() === 23 && n.getMinutes() === 17;
  const cd = $("#countdown");
  cd.classList.toggle("live", live);
  $("#cd-label").textContent = live ? T("Yayın şu an sürüyor", "Broadcasting right now") : T("Sıradaki yayına", "Next broadcast in");
  $("#cd-time").textContent = live ? "23.17 ● " + T("CANLI", "LIVE") : fmt(nextAt(23, 17));
  if (live && !wasLive && !document.hidden) interfere(true);
  wasLive = live;
  $("#daily-cd").textContent = fmt(nextAt(0, 0));
}
tickClocks();
setInterval(tickClocks, 1000);
langHooks.push(tickClocks);

/* ================= ticker ================= */
function renderTicker() {
  const items = [...L(D.whispers), ...L(D.taunts)];
  const html = items.map(t => `<span>${esc(t)}</span>`).join("");
  $("#ticker").innerHTML = html + html;
}
langHooks.push(renderTicker);

/* ================= story lines ================= */
const storyPs = $$("#story-lines p");
function litStory() {
  const vh = innerHeight;
  storyPs.forEach(p => p.classList.toggle("lit", p.getBoundingClientRect().top < vh * 0.72));
}
addEventListener("scroll", litStory, { passive: true });
litStory();

/* ================= interference ================= */
const whisperBox = $("#whisper");
let interfereCount = 0;
function interfere(force) {
  if (reduced || document.hidden || !document.body.classList.contains("cursor")) return;
  if (!force && (caseState.running || $("#gate"))) return;
  document.body.classList.add("interfere");
  sfx.play("glitch", { vol: 0.3 });
  setTimeout(() => document.body.classList.remove("interfere"), 450);
  if (force || ++interfereCount % 3 === 0) {
    const w = L(D.whispers);
    whisperBox.textContent = w[Math.floor(Math.random() * w.length)];
    whisperBox.classList.add("on");
    setTimeout(() => whisperBox.classList.remove("on"), 1900);
  }
}
(function schedule() { setTimeout(() => { interfere(false); schedule(); }, 26000 + Math.random() * 22000); })();

/* ================= radio ================= */
const STATIONS = [
  { f: 0.40, k: "17" }, { f: 3.33, k: "30", s2: true }, { f: 5.05, k: "5" }, { f: 8.20, k: "7" }, { f: 11.11, k: "11" },
  { f: 14.14, k: "1" }, { f: 17.40, k: "13" }, { f: 20.45, k: "3" }, { f: 23.17, k: "intro" },
];
const PX_PER_MHZ = 150, LOCK = 0.05, RANGE = 0.4;
const radio = {
  f: 12, locked: null, cancel: null, inView: false, found: new Set(store.get("sd-found", [])),
};
const dial = $("#dial"), scale = $("#dial-scale"), lcd = $("#lcd"), lcdNum = $("#lcd-num");
(function buildScale() {
  let html = "";
  for (let i = 0; i <= 2400; i += 10) {
    const f = i / 100, x = f * PX_PER_MHZ;
    const big = i % 100 === 0, mid = i % 50 === 0;
    html += `<i style="left:${x}px;height:${big ? 34 : mid ? 22 : 12}px"></i>`;
    if (big) html += `<em style="left:${x}px">${pad(f)}</em>`;
  }
  STATIONS.forEach((s, i) => { html += `<span class="st" data-i="${i}" style="left:${s.f * PX_PER_MHZ}px"></span>`; });
  scale.style.width = 24 * PX_PER_MHZ + "px";
  scale.innerHTML = html;
})();
function stationText(st) {
  if (st.k === "intro") return L(D.intro).join("\n");
  return L(D.tx)[st.k];
}
function renderRadio() {
  const w = dial.clientWidth;
  scale.style.transform = `translateX(${w / 2 - radio.f * PX_PER_MHZ}px)`;
  $("#needle").style.left = "50%";
  lcdNum.textContent = radio.f.toFixed(2).padStart(5, "0");
  $("#knob").style.setProperty("--rot", (radio.f * 180) + "deg");
  dial.setAttribute("aria-valuenow", radio.f.toFixed(2));
  dial.setAttribute("aria-valuetext", radio.f.toFixed(2) + " MHz");
  // nearest station
  let best = null, bd = 99;
  STATIONS.forEach(s => { const d = Math.abs(s.f - radio.f); if (d < bd) { bd = d; best = s; } });
  const signal = clamp(1 - bd / RANGE, 0, 1);
  radio.signal = signal;
  $("#meter").style.width = (signal * 100).toFixed(0) + "%";
  if (radio.inView) {
    sfx.staticNoise(0.16 * (1 - signal * signal));
    sfx.loop("frequency", 0.55 * signal * signal, 0.15);
  }
  if (bd <= LOCK) { if (radio.locked !== best) lockOn(best); }
  else if (radio.locked) unlock();
}
function lockOn(st) {
  radio.locked = st;
  radio.f = st.f;
  lcd.classList.add("lock");
  $("#tx").classList.add("on");
  $("#tx-freq").textContent = st.f.toFixed(2).padStart(5, "0") + " MHz";
  sfx.play("glitch", { vol: 0.45 });
  if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) try { navigator.vibrate(30); } catch {}
  radio.cancel && radio.cancel();
  radio.cancel = typeInto($("#tx-body"), stationText(st), { speed: 30 });
  const i = STATIONS.indexOf(st);
  if (!radio.found.has(i)) {
    radio.found.add(i);
    store.set("sd-found", [...radio.found]);
    markFound();
    if (radio.found.size === STATIONS.length) {
      setTimeout(() => { $(".tx-hint").textContent = T("Dokuz yayının hepsini buldun. Kalan on dördü oyunda seni bekliyor.", "You found all nine broadcasts. The other fourteen are waiting in the game."); }, 400);
    }
  }
}
function unlock() {
  radio.locked = null;
  radio.cancel && radio.cancel();
  lcd.classList.remove("lock");
  $("#tx").classList.remove("on");
  $("#tx-freq").textContent = "-- MHz";
  $("#tx-body").innerHTML = `<span class="tx-idle">${T("… cızırtı …", "… static …")}</span>`;
}
function markFound() {
  $$(".st", scale).forEach(el => el.classList.toggle("found", radio.found.has(+el.dataset.i)));
  $("#found").textContent = radio.found.size;
}
markFound();
function setFreq(f) { radio.f = clamp(f, 0, 24); renderRadio(); }
// drag on dial
let drag = null;
dial.addEventListener("pointerdown", e => {
  drag = { x: e.clientX, f: radio.f };
  dial.setPointerCapture(e.pointerId);
  sfx.init();
});
dial.addEventListener("pointermove", e => {
  if (!drag) return;
  setFreq(drag.f - (e.clientX - drag.x) / PX_PER_MHZ);
});
const endDrag = () => {
  if (!drag) return;
  drag = null;
  // gentle magnet
  const near = STATIONS.find(s => Math.abs(s.f - radio.f) < 0.12);
  if (near) animateTo(near.f, 250);
};
dial.addEventListener("pointerup", endDrag);
dial.addEventListener("pointercancel", endDrag);
dial.addEventListener("wheel", e => { e.preventDefault(); setFreq(radio.f + (e.deltaY || e.deltaX) * 0.002); }, { passive: false });
dial.addEventListener("keydown", e => {
  const step = e.shiftKey ? 0.1 : 0.01;
  const map = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: 1, PageDown: -1 };
  if (e.key in map) { e.preventDefault(); setFreq(+(radio.f + map[e.key]).toFixed(2)); }
  if (e.key === "Home") { e.preventDefault(); setFreq(0); }
  if (e.key === "End") { e.preventDefault(); setFreq(24); }
});
// knob: rotate
const knob = $("#knob");
let kd = null;
knob.addEventListener("pointerdown", e => {
  const r = knob.getBoundingClientRect();
  kd = { cx: r.left + r.width / 2, cy: r.top + r.height / 2, a: null };
  knob.setPointerCapture(e.pointerId);
  sfx.init();
});
knob.addEventListener("pointermove", e => {
  if (!kd) return;
  const a = Math.atan2(e.clientY - kd.cy, e.clientX - kd.cx);
  if (kd.a !== null) {
    let d = a - kd.a;
    if (d > Math.PI) d -= 2 * Math.PI;
    if (d < -Math.PI) d += 2 * Math.PI;
    setFreq(radio.f + d / (2 * Math.PI) * 2);
  }
  kd.a = a;
});
knob.addEventListener("pointerup", () => { kd = null; endDrag(); drag = null; });
knob.addEventListener("pointercancel", () => { kd = null; });
let anim = null;
function animateTo(target, ms = 1400, done) {
  cancelAnimationFrame(anim);
  const from = radio.f, t0 = performance.now();
  const step = t => {
    const k = clamp((t - t0) / ms, 0, 1), e = 1 - Math.pow(1 - k, 3);
    setFreq(lerp(from, target, e));
    if (k < 1) anim = requestAnimationFrame(step); else done && done();
  };
  anim = requestAnimationFrame(step);
}
$("#scan").addEventListener("click", () => {
  sfx.init();
  const ahead = STATIONS.filter(s => s.f > radio.f + 0.06);
  const target = (ahead[0] || STATIONS[0]).f;
  animateTo(target, 900 + Math.abs(target - radio.f) * 90);
});
new IntersectionObserver(es => {
  radio.inView = es[0].isIntersecting;
  if (!radio.inView) { sfx.staticNoise(0); sfx.loop("frequency", 0, 0.4); }
  else renderRadio();
}, { threshold: 0.25 }).observe($("#frekans"));
addEventListener("resize", renderRadio);
langHooks.push(() => { if (radio.locked) { const st = radio.locked; radio.locked = null; lockOn(st); } else unlock(); });

// speaker + waveform canvases
const spk = $("#spk"), txw = $("#tx-wave");
function fitCanvas(c) {
  const r = c.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
  if (c.width !== Math.round(r.width * dpr)) { c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); }
  return c.getContext("2d");
}
function drawBars(c, level, color, t, seed = 0) {
  const g = fitCanvas(c), W = c.width, H = c.height, n = 48, bw = W / n;
  g.clearRect(0, 0, W, H);
  g.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const v = level * (0.25 + 0.75 * Math.abs(Math.sin(i * 0.7 + t * 6 + seed) * Math.sin(i * 0.23 + t * 2.3)));
    const h = Math.max(2, v * H * 0.92 * (0.6 + Math.random() * 0.4));
    g.fillRect(i * bw + bw * 0.2, (H - h) / 2, bw * 0.6, h);
  }
}
(function radioLoop(t) {
  if (radio.inView) {
    const s = radio.signal || 0;
    drawBars(spk, 0.25 + 0.6 * (1 - s) * Math.random(), "rgba(255,197,107,.35)", t / 1000);
    drawBars(txw, radio.locked ? 0.9 : 0.08, radio.locked ? "#ff5c5c" : "#3a2024", t / 1000, 2);
  }
  requestAnimationFrame(radioLoop);
})(0);
renderRadio();

// easter egg: type 2317
let keyBuf = "";
addEventListener("keydown", e => {
  if (/^[0-9]$/.test(e.key)) {
    keyBuf = (keyBuf + e.key).slice(-4);
    if (keyBuf === "2317") {
      keyBuf = "";
      $("#frekans").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
      setTimeout(() => animateTo(23.17, 1800), 600);
      interfere(true);
    }
  }
});

/* ================= case 01 demo ================= */
const TOTAL = 140, DECOY_COST = 4, MISTAKE_COST = 8;
// three real evidence spots + one false lead, picked from the game's own spot list for location 1
const REAL = [{ i: 4, id: "B" }, { i: 2, id: "C" }, { i: 0, id: "A" }];
const DECOY = 5;
const caseState = { running: false, danger: false, stage: "intro" };
const stageEl = $("#stage"), toastEl = $("#toast");
let cs = null, tickId = null, typeCancel = null;

function C() { return L(D.case); }
function show(name) {
  caseState.stage = name;
  $$(".stage", stageEl).forEach(s => s.classList.toggle("on", s.dataset.stage === name));
}
function toast(msg, kind = "") {
  toastEl.textContent = msg;
  toastEl.className = "toast on " + kind;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (toastEl.className = "toast " + kind), 2600);
}
function hud() {
  const t = Math.max(0, cs ? cs.t : TOTAL);
  $("#timer-v").textContent = `${pad(Math.floor(t / 60))}:${pad(Math.floor(t % 60))}`;
  $("#timer").classList.toggle("low", !!cs && cs.running && t <= 30);
  const tr = cs ? cs.trust : 3;
  $("#trust").innerHTML = "◆".repeat(tr) + `<i>${"◆".repeat(3 - tr)}</i>`;
  $("#case-name").textContent = C().title;
}
function resetCase() {
  stopClock();
  cs = { t: TOTAL, trust: 3, mistakes: 0, decoys: 0, got: [], pick: null, running: false, linked: false, whispered: false };
  setDanger(false);
  hud();
}
function startClock() {
  cs.running = true;
  caseState.running = true;
  let last = performance.now();
  stopClockOnly();
  tickId = setInterval(() => {
    const now = performance.now(), dt = (now - last) / 1000;
    last = now;
    if (document.hidden || !cs.running) return;
    const before = cs.t;
    cs.t -= dt;
    if (cs.t <= 30 && before > 30) setDanger(true);
    if (cs.t <= 30 && Math.floor(before) !== Math.floor(cs.t)) sfx.play("heartbeat", { vol: 0.55 });
    if (cs.t <= 10 && Math.floor(before) !== Math.floor(cs.t)) sfx.play("tick", { vol: 0.7 });
    hud();
    if (cs.t <= 0) fail("cold");
  }, 100);
}
function stopClockOnly() { clearInterval(tickId); tickId = null; }
function stopClock() {
  stopClockOnly();
  if (cs) cs.running = false;
  caseState.running = false;
}
function setDanger(v) {
  caseState.danger = v;
  document.body.classList.toggle("danger", v);
  if (sfx.on) {
    sfx.loop("chase", v ? 0.32 : 0, 0.8);
    sfx.loop("noir", v ? 0 : 0.22, 0.8);
  }
}
function penalty(sec, trustLoss) {
  cs.t -= sec;
  if (trustLoss) { cs.trust -= 1; cs.mistakes += 1; }
  if (cs.t <= 30 && !caseState.danger) setDanger(true);
  hud();
  const c = $("#case");
  c.classList.remove("hit"); void c.offsetWidth;
  if (cs.trust <= 0) { fail("trust"); return true; }
  if (cs.t <= 0) { fail("cold"); return true; }
  return false;
}

$("#case-start").addEventListener("click", () => {
  sfx.init();
  resetCase();
  show("tx");
  sfx.play("glitch", { vol: 0.5 });
  sfx.play("ring", { vol: 0.4 });
  if (sfx.on) sfx.loop("frequency", 0.35, 0.3);
  typeCancel && typeCancel();
  typeCancel = typeInto($("#case-tx"), L(D.tx)["1"], { speed: 34 });
  document.body.classList.add("interfere");
  setTimeout(() => document.body.classList.remove("interfere"), 450);
});
$("#tx-close").addEventListener("click", () => {
  typeCancel && typeCancel();
  if (sfx.on) sfx.loop("frequency", 0, 0.4);
  sfx.play("snap", { vol: 0.5 });
  openBrief();
});
function openBrief() {
  show("brief");
  const c = C();
  $("#brief-title").textContent = c.title;
  $("#brief-q").textContent = c.q;
  typeCancel && typeCancel();
  typeCancel = typeInto($("#brief-open"), c.open, { speed: 22, cursor: false });
}
$("#go-scene").addEventListener("click", () => {
  typeCancel && typeCancel();
  openScene();
  startClock();
});

/* --- crime scene --- */
const scene = $("#scene"), torch = $("#torch");
function openScene() {
  show("search");
  $$(".glint", scene).forEach(g => g.remove());
  const spots = [...REAL.map(r => ({ ...D.spots[r.i], id: r.id })), { ...D.spots[DECOY], id: "" }];
  // shuffle order of DOM so tab order doesn't reveal anything
  spots.sort(() => Math.random() - 0.5).forEach((s, k) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "glint";
    b.style.left = s.x * 100 + "%";
    b.style.top = s.y * 100 + "%";
    b.style.setProperty("--dl", (k * 0.37) + "s");
    b.dataset.id = s.id;
    b.dataset.decoy = s.id ? "" : (lang === "en" ? s.en : s.tr);
    b.setAttribute("aria-label", T("Parıltı", "Glint") + " " + (k + 1));
    b.addEventListener("click", () => takeSpot(b));
    scene.append(b);
  });
  renderSlots();
  const r = scene.getBoundingClientRect();
  moveTorch(r.left + r.width * 0.5, r.top + r.height * 0.55);
}
function moveTorch(x, y) {
  const r = scene.getBoundingClientRect();
  const lx = x - r.left, ly = y - r.top, rad = r.width * 0.24;
  scene.style.setProperty("--sx", lx + "px");
  scene.style.setProperty("--sy", ly + "px");
  scene.style.setProperty("--sr", rad + "px");
  torch.style.left = lx + "px";
  torch.style.top = ly + "px";
  $$(".glint", scene).forEach(g => {
    if (g.classList.contains("taken") || g.classList.contains("decoyed")) { g.style.opacity = 1; return; }
    const gx = parseFloat(g.style.left) / 100 * r.width, gy = parseFloat(g.style.top) / 100 * r.height;
    const d = Math.hypot(gx - lx, gy - ly);
    g.style.opacity = clamp(1.15 - d / (rad * 1.4), 0.14, 1).toFixed(2);
  });
}
scene.addEventListener("pointermove", e => moveTorch(e.clientX, e.clientY), { passive: true });
scene.addEventListener("pointerdown", e => moveTorch(e.clientX, e.clientY), { passive: true });
function takeSpot(b) {
  if (!cs || !cs.running || caseState.stage !== "search") return;
  const r = b.getBoundingClientRect();
  moveTorch(r.left + r.width / 2, r.top + r.height / 2);
  if (b.dataset.id) {
    b.classList.add("taken");
    cs.got.push(b.dataset.id);
    sfx.play("pickup", { vol: 0.6 });
    sfx.play("kanit", { vol: 0.35 });
    toast(T("Delil bulundu", "Evidence found") + " · " + T("DELİL ", "EXHIBIT ") + b.dataset.id, "good");
    renderSlots();
    if (cs.got.length === 1 && !cs.whispered) setTimeout(blackout, 900);
    if (cs.got.length === 3) setTimeout(openBoard, 1300);
  } else {
    b.classList.add("decoyed");
    cs.decoys += 1;
    sfx.play("decoy", { vol: 0.6 });
    toast(T("Boş iz", "False lead") + " · " + b.dataset.decoy + `  −${DECOY_COST} ${T("sn", "s")}`, "bad");
    penalty(DECOY_COST, false);
  }
}
function blackout() {
  if (!cs || !cs.running || caseState.stage !== "search") return;
  cs.whispered = true;
  const fl = $("#case-flash");
  const w = L(D.whispers);
  $("#case-whisper").textContent = w[Math.floor(Math.random() * 7)];
  fl.classList.add("on");
  sfx.play("glitch", { vol: 0.5 });
  setTimeout(() => fl.classList.remove("on"), 1500);
}
function renderSlots() {
  const slots = $$("#slots .slot"), c = C();
  $("#slot-h").textContent = `${T("DELİLLER", "EVIDENCE")} ${cs ? cs.got.length : 0} / 3`;
  slots.forEach((s, i) => {
    const id = cs && cs.got[i];
    s.className = "slot" + (id ? " got" : "");
    s.innerHTML = id ? `<span><b>${T("DELİL", "EXHIBIT")} ${id}</b>${esc(c.cards[id])}</span>` : "[ ]";
  });
}

/* --- evidence board --- */
function openBoard() {
  if (!cs || cs.t <= 0) return;
  show("board");
  const c = C();
  $("#board-q").textContent = c.q;
  $("#decision").classList.remove("on");
  $("#strings").innerHTML = "";
  cs.pick = null; cs.linked = false;
  const order = ["B", "C", "A"];
  $("#cards").innerHTML = order.map(id =>
    `<button type="button" class="card" data-id="${id}"><span class="pin"></span><b>${T("DELİL", "EXHIBIT")} ${id}</b>${esc(c.cards[id])}</button>`).join("");
  $$("#cards .card").forEach(b => b.addEventListener("click", () => pickCard(b)));
  sfx.play("snap", { vol: 0.4 });
}
function pinPos(card) {
  const br = $("#board").getBoundingClientRect(), p = card.querySelector(".pin").getBoundingClientRect();
  return [p.left + p.width / 2 - br.left, p.top + p.height / 2 - br.top];
}
function drawString(a, b, cls) {
  const [x1, y1] = pinPos(a), [x2, y2] = pinPos(b);
  const mx = (x1 + x2) / 2, my = Math.max(y1, y2) + 40;
  const svg = $("#strings");
  const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
  p.setAttribute("d", `M${x1},${y1} Q${mx},${my} ${x2},${y2}`);
  p.setAttribute("class", cls);
  svg.append(p);
  return p;
}
function pickCard(b) {
  if (!cs || !cs.running || cs.linked) return;
  sfx.play("dokun", { vol: 0.6 });
  if (!cs.pick) { cs.pick = b; b.classList.add("sel"); return; }
  if (cs.pick === b) { b.classList.remove("sel"); cs.pick = null; return; }
  const a = cs.pick;
  cs.pick = null;
  a.classList.remove("sel");
  const pair = [a.dataset.id, b.dataset.id].sort().join("");
  const want = [...D.case.pair].sort().join("");
  if (pair === want) {
    cs.linked = true;
    drawString(a, b, "draw");
    a.classList.add("ok"); b.classList.add("ok");
    sfx.play("connect", { vol: 0.7 });
    toast(T("BAĞLANTI KURULDU", "CONNECTION MADE"), "good");
    $("#board-help").textContent = T("Bağlantı kuruldu. Şimdi kararını ver. Yanlış karar güvenini düşürür.", "Connected. Now make your call. A wrong verdict costs you trust.");
    setTimeout(openDecision, 700);
  } else {
    const p = drawString(a, b, "draw");
    setTimeout(() => { p.setAttribute("class", "drop"); sfx.play("snap", { vol: 0.6 }); }, 650);
    setTimeout(() => p.remove(), 1400);
    [a, b].forEach(x => { x.classList.remove("shake"); void x.offsetWidth; x.classList.add("shake"); });
    sfx.play("decoy", { vol: 0.5 });
    toast(`${T("YANLIŞ İP", "WRONG THREAD")}  −${MISTAKE_COST} ${T("sn", "s")} · −1 ${T("güven", "trust")}`, "bad");
    penalty(MISTAKE_COST, true);
  }
}
function openDecision() {
  const c = C();
  $("#decision").classList.add("on");
  $("#choices").innerHTML = c.choices.map((t, i) =>
    `<button type="button" class="choice" data-i="${i}"><i>${["I", "II", "III"][i]}</i><span>${esc(t)}</span></button>`).join("");
  $$("#choices .choice").forEach(b => b.addEventListener("click", () => decide(b)));
  if (innerWidth < 820) $("#decision").scrollIntoView({ behavior: "smooth", block: "center" });
}
function decide(b) {
  if (!cs || !cs.running) return;
  if (+b.dataset.i === D.case.correct) { win(); return; }
  b.classList.add("wrong");
  sfx.play("decoy", { vol: 0.6 });
  toast(`${T("YANLIŞ KARAR", "WRONG VERDICT")}  −${MISTAKE_COST} ${T("sn", "s")} · −1 ${T("güven", "trust")}`, "bad");
  penalty(MISTAKE_COST, true);
}

/* --- result --- */
function win() {
  stopClock();
  setDanger(false);
  const stars = cs.mistakes === 0 && cs.decoys === 0 && cs.t >= TOTAL * 0.4 ? 3 : cs.mistakes <= 1 ? 2 : 1;
  const best = Math.max(stars, store.get("sd-case1", 0));
  store.set("sd-case1", best);
  result(true, stars);
}
function fail(kind) {
  stopClock();
  setDanger(false);
  cs.t = Math.max(0, cs.t);
  hud();
  result(false, 0, kind);
}
function result(ok, stars, kind) {
  show("result");
  const st = $("#stamp");
  st.textContent = ok ? T("ÇÖZÜLDÜ", "SOLVED") : kind === "trust" ? T("SORUŞTURMADAN ALINDIN", "TAKEN OFF THE CASE") : T("DOSYA SOĞUDU", "CASE WENT COLD");
  st.style.fontSize = ok ? "" : "clamp(22px,3.6vw,40px)";
  st.className = "stamp" + (ok ? "" : " cold");
  void st.offsetWidth;
  setTimeout(() => { st.classList.add("hit"); sfx.play(ok ? "stamp" : "fail", { vol: 0.8 }); }, 150);
  $("#stars").innerHTML = ok ? [1, 2, 3].map(i => i <= stars ? `<span class="on" style="animation-delay:${0.5 + i * 0.18}s">★</span>` : "★").join("") : "";
  $("#stars").setAttribute("aria-label", ok ? `${stars} / 3 ${T("yıldız", "stars")}` : "");
  const left = Math.floor(cs.t);
  $("#res-stats").textContent = ok
    ? `${T("Kalan süre", "Time left")} ${pad(Math.floor(left / 60))}:${pad(left % 60)} · ${cs.mistakes} ${T("hata", "mistakes")} · ${cs.decoys} ${T("boş iz", "false leads")}`
    : "";
  const c = C();
  const taunts = L(D.taunts);
  $("#res-text").textContent = ok ? c.result : "“" + taunts[Math.floor(Math.random() * taunts.length)] + "”";
  $("#phone-call").classList.remove("on");
  $("#res-cta-t").textContent = ok
    ? T("Geriye 59 dosya kaldı. Telefonunda devam et.", "59 cases left. Continue on your phone.")
    : T("Oyunda 60 dosya seni bekliyor. Bir daha dene ya da telefonunda devam et.", "60 cases are waiting in the game. Try again, or continue on your phone.");
  $("#again").textContent = ok ? T("Tekrar oyna", "Play again") : T("Bir daha dene", "Try again");
  if (ok) {
    setTimeout(() => {
      if (caseState.stage !== "result") return;
      sfx.play("ring", { vol: 0.6 });
      $("#teaser").textContent = L(D.teaser);
      $("#phone-call").classList.add("on");
    }, 1900);
  }
}
$("#again").addEventListener("click", () => { resetCase(); openBrief(); });
langHooks.push(() => {
  hud();
  if (caseState.stage === "brief") openBrief();
  if (caseState.stage === "search") renderSlots();
});
resetCase();

/* when the case scrolls out of view mid-game, pause the clock */
new IntersectionObserver(es => {
  if (!cs) return;
  const vis = es[0].isIntersecting;
  if (caseState.running && cs.running && !vis) { cs.running = false; cs.paused = true; if (caseState.danger) setDanger(false); }
  else if (vis && cs.paused) { cs.running = true; cs.paused = false; if (cs.t <= 30) setDanger(true); }
}, { threshold: 0.15 }).observe($("#case"));

/* ================= how to play (sticky phone) ================= */
const howShots = $$("#how-screen img");
const howIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  $$(".how-step").forEach(s => s.classList.toggle("on", s === e.target));
  howShots.forEach(i => i.classList.toggle("on", i.dataset.shot === e.target.dataset.shot));
}), { rootMargin: "-40% 0px -40% 0px" });
$$(".how-step").forEach(s => howIO.observe(s));
$(".how-step").classList.add("on");
langHooks.push(() => howShots.forEach(i => { i.src = `assets/img/shots/${lang}-${i.dataset.shot}.webp`; }));

/* ================= trailer ================= */
const film = $("#film"), filmBtn = $("#film-snd");
let filmLang = null;
function setFilmSrc() {
  if (filmLang === lang) return;
  const wasPlaying = !film.paused;
  filmLang = lang;
  film.poster = lang === "en" ? "assets/video/fragman-poster-en.jpg" : "assets/video/fragman-poster.jpg";
  film.querySelector("source").src = `assets/video/fragman-${lang}.mp4`;
  if (film.dataset.loaded) { film.load(); if (wasPlaying) film.play().catch(() => {}); }
}
function filmLabel() {
  filmBtn.querySelector("span").textContent = film.muted ? T("Sesi aç", "Turn on sound") : T("Sesi kapat", "Mute");
  filmBtn.querySelector("use").setAttribute("href", film.muted ? "#snd-off" : "#snd-on");
}
new IntersectionObserver(es => {
  const e = es[0];
  if (e.isIntersecting) {
    if (!film.dataset.loaded) { film.dataset.loaded = "1"; film.load(); }
    film.play().catch(() => {});
  } else {
    film.pause();
    if (!film.muted) { film.muted = true; filmLabel(); if (sfx.on) sfx.loop("noir", 0.22, 1); }
  }
}, { threshold: 0.45 }).observe(film);
filmBtn.addEventListener("click", () => {
  film.muted = !film.muted;
  if (!film.muted) { film.currentTime = 0; film.play().catch(() => {}); }
  if (sfx.on) sfx.loop("noir", film.muted ? 0.22 : 0, 0.6);
  filmLabel();
});
langHooks.push(() => { setFilmSrc(); filmLabel(); });

/* ================= chapters ================= */
function diffOf(c) {
  const t = c / 9;
  return {
    time: Math.round(lerp(140, 75, t) / 5) * 5,
    decoys: [1, 1, 2, 2, 3, 3, 3, 4, 4, 4][c],
    decoyCost: Math.round(lerp(4, 10, t)),
    mistake: Math.round(lerp(8, 18, t)),
    trust: c < 7 ? 3 : 2,
  };
}
function renderChapters() {
  const names = L(D.chapters);
  const make = c => {
    const d = diffOf(c), fin = c === 4 || c === 9;
    const bar = Array.from({ length: 10 }, (_, i) => `<i class="${i <= c ? "f" : ""}"></i>`).join("");
    return `<article class="folder">
      ${fin ? `<span class="stamp-sm">${T("FİNAL", "FINALE")}</span>` : ""}
      <p class="num">${T("BÖLÜM", "CHAPTER")} ${pad(c + 1)} · ${T("DOSYA", "CASES")} ${c * 6 + 1}–${c * 6 + 6}</p>
      <h4>${esc(names[c])}</h4>
      <dl>
        <dt>${T("Süre", "Time")}</dt><dd>${d.time}${fin ? "+30" : ""} ${T("sn", "s")}</dd>
        <dt>${T("Boş iz", "False leads")}</dt><dd>${d.decoys} · −${d.decoyCost} ${T("sn", "s")}</dd>
        <dt>${T("Hata", "Mistake")}</dt><dd>−${d.mistake} ${T("sn", "s")}</dd>
        <dt>${T("Güven", "Trust")}</dt><dd>${"◆".repeat(d.trust)}</dd>
      </dl>
      <div class="bar" aria-label="${T("Zorluk", "Difficulty")} ${c + 1}/10">${bar}</div>
    </article>`;
  };
  $("#ch-s1").innerHTML = [0, 1, 2, 3, 4].map(make).join("");
  $("#ch-s2").innerHTML = [5, 6, 7, 8, 9].map(make).join("");
  // chart
  const W = 1000, H = 260, P = 40, x = c => P + (W - 2 * P) * c / 9, y = v => H - 30 - (H - 60) * v / 150;
  let g = "";
  [0, 50, 100, 150].forEach(v => { g += `<line class="grid" x1="${P}" x2="${W - P}" y1="${y(v)}" y2="${y(v)}"/><text x="0" y="${y(v) + 4}">${v}</text>`; });
  for (let c = 0; c < 10; c++) g += `<text x="${x(c) - 8}" y="${H - 6}">${pad(c + 1)}</text>`;
  const line = f => Array.from({ length: 10 }, (_, c) => `${c ? "L" : "M"}${x(c).toFixed(1)},${y(f(diffOf(c))).toFixed(1)}`).join(" ");
  g += `<path class="ln" stroke="#f4efe3" d="${line(d => d.time)}"/>`;
  g += `<path class="ln" stroke="#ff5c5c" d="${line(d => d.mistake)}" style="transition-delay:.4s"/>`;
  for (let c = 0; c < 10; c++) { const d = diffOf(c); g += `<circle cx="${x(c)}" cy="${y(d.time)}" r="4" fill="#f4efe3"/><circle cx="${x(c)}" cy="${y(d.mistake)}" r="4" fill="#ff5c5c"/>`; }
  $("#chart").innerHTML = g;
  $("#chart").setAttribute("aria-label", T("Bölümlere göre süre 140 saniyeden 75 saniyeye düşer, hata cezası 8 saniyeden 18 saniyeye çıkar.", "Across chapters, time drops from 140 to 75 seconds and the mistake penalty rises from 8 to 18 seconds."));
}
langHooks.push(renderChapters);

/* ================= locations (pinned horizontal) ================= */
const LOCS = [
  ["Apartman Girişi", "Apartment Entrance"], ["Sahil Tramvay Durağı", "Seaside Tram Stop"], ["Eski Otel", "The Old Hotel"],
  ["Adli Tıp Laboratuvarı", "Forensics Lab"], ["Kapalı Sinema", "The Closed Cinema"], ["Radyo Stüdyosu", "Radio Studio"],
  ["Liman Deposu", "Harbour Warehouse"], ["Arşiv", "The Archive"], ["Gece Vapuru", "The Night Ferry"],
];
const track = $("#hs-track"), hs = $("#mekanlar");
function renderLocs() {
  track.innerHTML = LOCS.map((n, i) => `<figure class="loc">
    <img src="assets/img/loc/${pad(i + 1)}@2x.webp" alt="${esc(T(n[0], n[1]))}" width="830" height="818" loading="lazy">
    <div class="loc-dark"></div>
    <figcaption><b>${esc(T(n[0], n[1]))}</b><span>${T("OLAY YERİ", "SCENE")} ${pad(i + 1)}</span></figcaption></figure>`).join("");
  $$(".loc", track).forEach(f => {
    f.addEventListener("pointermove", e => {
      const r = f.getBoundingClientRect();
      f.style.setProperty("--lx", (e.clientX - r.left) + "px");
      f.style.setProperty("--ly", (e.clientY - r.top) + "px");
    }, { passive: true });
    f.addEventListener("click", () => { f.classList.toggle("lit"); sfx.play("dokun", { vol: 0.4 }); });
  });
  sizeHs();
}
let hsMax = 0;
function sizeHs() {
  hsMax = Math.max(0, track.scrollWidth - innerWidth + Math.max(20, (innerWidth - 1180) / 2));
  hs.style.height = (innerHeight + hsMax) + "px";
  moveHs();
}
function moveHs() {
  const r = hs.getBoundingClientRect();
  const p = clamp(-r.top / Math.max(1, hsMax), 0, 1);
  track.style.transform = `translate3d(${-p * hsMax}px,0,0)`;
  $("#hs-bar").style.width = (p * 100) + "%";
  $("#hs-n").textContent = pad(Math.min(9, 1 + Math.round(p * 8)));
}
addEventListener("scroll", moveHs, { passive: true });
addEventListener("resize", sizeHs);
langHooks.push(renderLocs);

/* ================= ranks ================= */
function renderLadder() {
  const r = L(D.ranks), th = [0, 31, 80, 130, 170];
  $("#ladder").innerHTML = r.map((n, i) => `<div class="rung${i === 4 ? " top" : ""}">
    <i>${["I", "II", "III", "IV", "V"][i]}</i><b>${esc(n)}</b><span>${th[i]}+ ★</span>
    <div class="meter-row"><em style="--w:${Math.max(4, th[i] / 180 * 100)}%"></em></div></div>`).reverse().join("");
  const sd = $(".streak");
  const days = T(["P", "S", "Ç", "P", "C", "C", "P"], ["M", "T", "W", "T", "F", "S", "S"]);
  sd.innerHTML = days.map((d, i) => `<i class="${i < 4 ? "on" : ""}">${d}</i>`).join("");
}
langHooks.push(renderLadder);

/* ================= languages ================= */
const langsEl = $("#langs");
let langIdx = 0, langAuto = true, langInView = false;
langsEl.innerHTML = D.langs.map((l, i) =>
  `<button type="button" class="flag" role="tab" aria-selected="false" data-i="${i}" aria-label="${esc(l.name)}"><img src="assets/img/flags/${l.code}.svg" alt="" width="60" height="45" loading="lazy"></button>`).join("");
function showLang(i) {
  langIdx = i;
  const l = D.langs[i];
  $$(".flag", langsEl).forEach((f, k) => { f.classList.toggle("on", k === i); f.setAttribute("aria-selected", String(k === i)); });
  $("#lo-name").textContent = l.name;
  const p = $("#lo-text");
  p.textContent = l.tag;
  p.lang = l.code;
  p.dir = l.code === "ar" ? "rtl" : "ltr";
  $("#lo-game").textContent = l.game;
  $("#lo-game").dir = l.code === "ar" ? "rtl" : "ltr";
}
$$(".flag", langsEl).forEach(f => {
  f.addEventListener("click", () => { langAuto = false; showLang(+f.dataset.i); sfx.play("dokun", { vol: 0.5 }); });
  if (finePointer) f.addEventListener("pointerenter", () => { langAuto = false; showLang(+f.dataset.i); });
});
new IntersectionObserver(es => { langInView = es[0].isIntersecting; }).observe(langsEl);
setInterval(() => { if (langAuto && langInView && !document.hidden) showLang((langIdx + 1) % D.langs.length); }, 3200);
showLang(0);

/* ================= counters ================= */
const countIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  countIO.unobserve(e.target);
  const el = e.target, to = +el.dataset.count, t0 = performance.now(), ms = reduced ? 1 : 1400;
  const step = t => {
    const k = clamp((t - t0) / ms, 0, 1);
    el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}), { threshold: 0.5 });
$$("[data-count]").forEach(el => countIO.observe(el));

/* ================= go ================= */
applyLang();
addEventListener("load", sizeHs);
})();
