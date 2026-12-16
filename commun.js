// Outils partagés par les trois jeux.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const hasard = g => () => { g |= 0; g = g + 0x6D2B79F5 | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const borne = (v, a, b) => Math.max(a, Math.min(b, v));
function boucle(f) { let on = true, t0 = performance.now(); const g = t => { if (!on) return; const dt = borne((t - t0) / 1000, 0, .05); t0 = t; f(dt, t / 1000); if (on) requestAnimationFrame(g); }; requestAnimationFrame(g); return () => { on = false; }; }
let sonActif = true, audio = null;
function son(n = 'ok') {
  if (!sonActif) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume();
    const notes = { ok: [660, 880], saut: [300, 520], aie: [220, 140], coup: [180], gagne: [523, 659, 784, 1047], pop: [740] }[n];
    notes.forEach((hz, i) => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .09; o.type = 'triangle'; o.frequency.value = hz; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .16); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .18); });
  } catch { /* pas de son : le jeu continue */ }
}
// Manette : stick à gauche, vue à droite, boutons. Le clavier marche aussi (flèches ou ZQSD, espace, E).
function manette(boite, { stick, boutons }) {
  const e = { x: 0, y: 0, saut: false, act: false, vue: 0 }, touches = new Set(), fin = new AbortController(), o = { signal: fin.signal };
  const zone = document.createElement('div'); zone.className = 'manette';
  zone.innerHTML = (stick === 'fleches' ? '<div class="fleches"><button data-dir="-1" aria-label="Gauche"><svg viewBox="0 0 24 24"><path d="M16 4 6 12l10 8z"/></svg></button><button data-dir="1" aria-label="Droite"><svg viewBox="0 0 24 24"><path d="M8 4l10 8-10 8z"/></svg></button></div>' : '<div class="zone-stick"><div class="stick"><i></i></div></div><div class="zone-vue"></div>')
    + `<div class="actions">${boutons.map(([k, t]) => `<button data-k="${k}">${t}</button>`).join('')}</div>`;
  boite.append(zone);
  let sx = 0, sy = 0, dir = 0;
  const maj = () => { const t = (...l) => l.some(x => touches.has(x)); e.x = borne(sx + dir + (t('ArrowRight', 'KeyD') ? 1 : 0) - (t('ArrowLeft', 'KeyA') ? 1 : 0), -1, 1); e.y = borne(sy + (t('ArrowUp', 'KeyW') ? 1 : 0) - (t('ArrowDown', 'KeyS') ? 1 : 0), -1, 1); e.saut = t('Space', 'b-saut'); e.act = t('KeyE', 'b-act'); };
  addEventListener('keydown', v => { if (/^(Arrow|Space)/.test(v.code)) v.preventDefault(); touches.add(v.code); maj(); }, o);
  addEventListener('keyup', v => { touches.delete(v.code); maj(); }, o);
  addEventListener('blur', () => { touches.clear(); sx = sy = dir = 0; maj(); }, o);
  const tenir = (b, oui, non) => { b.addEventListener('pointerdown', v => { v.preventDefault(); try { b.setPointerCapture(v.pointerId); } catch { /* sans capture */ } oui(v); maj(); }, o); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => { non(); maj(); }, o); };
  for (const b of $$('[data-k]', zone)) tenir(b, () => touches.add('b-' + b.dataset.k), () => touches.delete('b-' + b.dataset.k));
  for (const b of $$('[data-dir]', zone)) tenir(b, () => { dir = +b.dataset.dir; }, () => { if (dir === +b.dataset.dir) dir = 0; });
  const zs = $('.zone-stick', zone);
  if (zs) {
    const st = $('.stick', zone), bille = $('i', st); let o0 = null;
    tenir(zs, v => { const r = zs.getBoundingClientRect(); o0 = [v.clientX, v.clientY]; st.style.left = v.clientX - r.left + 'px'; st.style.top = v.clientY - r.top + 'px'; }, () => { o0 = null; sx = sy = 0; bille.style.transform = ''; st.style.left = st.style.top = ''; });
    zs.addEventListener('pointermove', v => { if (!o0) return; let dx = (v.clientX - o0[0]) / 46, dy = (v.clientY - o0[1]) / 46; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } sx = dx; sy = -dy; bille.style.transform = `translate(${dx * 34}px,${dy * 34}px)`; maj(); }, o);
    const zv = $('.zone-vue', zone); let px = null; tenir(zv, v => { px = v.clientX; }, () => { px = null; });
    zv.addEventListener('pointermove', v => { if (px == null) return; e.vue += (v.clientX - px) * .008; px = v.clientX; }, o);
  }
  return { e, stop: () => fin.abort() };
}
function toile(boite) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); boite.prepend(c); const v = { c, x, l: 0, h: 0 };
  const ajuster = () => { const r = boite.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); v.l = r.width; v.h = r.height; c.width = r.width * d; c.height = r.height * d; x.setTransform(d, 0, 0, d, 0, 0); };
  const oeil = new ResizeObserver(ajuster); oeil.observe(boite); ajuster(); v.stop = () => oeil.disconnect(); return v;
}
const rond = (x, a, b, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
const boiteR = (x, a, b, l, h, r, c) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, l, h, r); x.fill(); };
const ombrer = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = s => borne(Math.round((n >> s & 255) * k), 0, 255); return `rgb(${f(16)},${f(8)},${f(0)})`; };
// Pixo, le héros. Rond pour les petits, avec des jambes et une écharpe ensuite.
function pixo(x, a, b, r, coul, t, { jambes = 0, sens = 1, content = true } = {}) {
  x.save(); x.translate(a, b); x.scale(sens, 1);
  if (jambes) { const p = Math.sin(t * 14) * r * .4 * jambes; x.fillStyle = '#26324a'; x.beginPath(); x.ellipse(-r * .35 + p, r * 1.12, r * .34, r * .2, 0, 0, 7); x.ellipse(r * .4 - p, r * 1.12, r * .34, r * .2, 0, 0, 7); x.fill(); }
  x.strokeStyle = ombrer(coul, .7); x.lineWidth = r * .13; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, -r * .9); x.quadraticCurveTo(r * .1, -r * 1.4, r * .4 + Math.sin(t * 4) * r * .12, -r * 1.5); x.stroke(); rond(x, r * .42 + Math.sin(t * 4) * r * .12, -r * 1.52, r * .17, '#ffd23f');
  rond(x, 0, 0, r, coul); x.save(); x.beginPath(); x.arc(0, 0, r, 0, 7); x.clip(); rond(x, -r * .5, r * .75, r * 1.02, 'rgba(0,20,60,.12)'); rond(x, r * .35, -r * .5, r * .5, 'rgba(255,255,255,.2)'); x.restore();
  if (jambes !== 0) { x.fillStyle = '#ff5d3b'; x.beginPath(); x.roundRect(-r * .86, r * .42, r * 1.72, r * .3, r * .15); x.fill(); x.beginPath(); x.moveTo(-r * .7, r * .5); x.lineTo(-r * 1.6, r * (.45 + Math.sin(t * 9) * .15)); x.lineTo(-r * 1.45, r * .85); x.lineTo(-r * .7, r * .72); x.fill(); }
  const cli = t % 3.4 < .12 ? .12 : 1;
  for (const s of [-.14, .5]) { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(r * s, -r * .14, r * .25, r * .31 * cli, 0, 0, 7); x.fill(); if (cli === 1) { rond(x, r * (s + .06), -r * .1, r * .13, '#1b2438'); rond(x, r * (s + .1), -r * .16, r * .045, '#fff'); } }
  x.strokeStyle = '#1b2438'; x.lineWidth = r * .09; x.beginPath(); content ? x.arc(r * .2, r * .2, r * .22, .2, 2.9) : x.arc(r * .2, r * .46, r * .18, 3.5, 5.9); x.stroke(); x.restore();
}
const etoile = (x, a, b, r, c, rot = 0) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .48 : r, g = rot - Math.PI / 2 + i * Math.PI / 5; x.lineTo(a + Math.cos(g) * q, b + Math.sin(g) * q); } x.closePath(); x.fill(); };
