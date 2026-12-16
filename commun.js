// Outils partagés par les trois jeux.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const hasard = g => () => { g |= 0; g = g + 0x6D2B79F5 | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const borne = (v, a, b) => Math.max(a, Math.min(b, v));
function boucle(f) { let on = true, t0 = performance.now(); const g = t => { if (!on) return; const dt = borne((t - t0) / 1000, 0, .05); t0 = t; f(dt, t / 1000); if (on) requestAnimationFrame(g); }; requestAnimationFrame(g); return () => { on = false; }; }
/* ---------- sons et musique, fabriqués par le téléphone ---------- */
let sonActif = true, audio = null, sortie = null, orchestre = null; try { sonActif = localStorage.getItem('levelup-son') !== 'non'; } catch { /* son allumé */ }
const hz = n => 440 * 2 ** ((n - 69) / 12); // numéro de note vers fréquence
// Les instruments : marche en direct, et aussi pour enregistrer la musique dans un fichier.
function instruments(c, vers) {
  const bruit = c.createBuffer(1, c.sampleRate, c.sampleRate), d = bruit.getChannelData(0), h = hasard(7); for (let i = 0; i < d.length; i++) d[i] = h() * 2 - 1;
  const echo = c.createDelay(1), retour = c.createGain(), doux = c.createBiquadFilter(); echo.delayTime.value = .31; retour.gain.value = .32; doux.frequency.value = 2400; echo.connect(doux).connect(retour).connect(echo); retour.connect(vers);
  const env = (t, v, a, l) => { const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + l); return g; };
  const note = (f, t, l, v, type = 'triangle', { a = .005, vers: f2, filtre, loin, ecart = 0 } = {}) => {
    const g = env(t, v, a, l); let fin = g; if (filtre) { const q = c.createBiquadFilter(); q.Q.value = 3; q.frequency.setValueAtTime(filtre, t); q.frequency.exponentialRampToValueAtTime(Math.max(120, filtre * .25), t + l); q.connect(g); fin = q; }
    for (const e of ecart ? [-ecart, ecart] : [0]) { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + l * .8); o.detune.value = e; o.connect(fin); o.start(t); o.stop(t + l + .03); }
    g.connect(vers); if (loin) { const s = c.createGain(); s.gain.value = loin; g.connect(s).connect(echo); }
  };
  const souffle = (t, l, v, f, type = 'highpass', f2) => { const n = c.createBufferSource(), q = c.createBiquadFilter(), g = env(t, v, .003, l); n.buffer = bruit; n.loop = true; q.type = type; q.frequency.setValueAtTime(f, t); if (f2) q.frequency.exponentialRampToValueAtTime(f2, t + l); n.connect(q).connect(g).connect(vers); n.start(t, (t * 7.3) % .8); n.stop(t + l + .03); };
  return { note, souffle };
}
const BRUITAGES = {
  // Deux gestes courts de clé à cliquet, sans musique en boucle.
  atelier: (i,t) => {
    for (const delai of [0,.24]) {
      i.souffle(t+delai,.15,.058,1700,'bandpass',3800);
      for (let j=0;j<4;j++) i.note(870+j*70,t+delai+j*.033,.028,.044,'triangle',{vers:480});
    }
    i.note(1280,t+.38,.15,.037,'sine');
  },
  outil: (i,t) => {
    i.souffle(t,.045,.085,2400,'bandpass');
    i.note(430,t,.06,.076,'triangle',{vers:155});
    i.note(1520,t+.036,.096,.033,'sine');
  },
  ok: (i, t) => { i.note(hz(83), t, .1, .1, 'square'); i.note(hz(88), t + .07, .34, .1, 'square', { loin: .4 }); i.note(hz(100), t + .07, .25, .05, 'sine'); },
  saut: (i, t) => { i.note(230, t, .2, .16, 'triangle', { vers: 620 }); i.souffle(t, .1, .03, 1800); },
  pop: (i, t) => { i.note(420, t, .12, .2, 'sine', { vers: 1250 }); i.souffle(t, .05, .08, 3000); },
  coup: (i, t) => { i.note(150, t, .2, .34, 'sine', { vers: 48 }); i.souffle(t, .12, .16, 900, 'lowpass'); },
  laser: (i, t) => { i.note(980, t, .2, .07, 'sawtooth', { vers: 150, filtre: 4200, ecart: 14 }); i.note(140, t, .14, .22, 'sine', { vers: 60 }); i.souffle(t + .02, .12, .08, 2600, 'bandpass'); },
  turbo: (i, t) => { i.souffle(t, .55, .16, 500, 'bandpass', 5200); i.note(110, t, .5, .09, 'sawtooth', { vers: 440, filtre: 1800, ecart: 9 }); },
  aie: (i, t) => { i.note(330, t, .34, .14, 'square', { vers: 82, filtre: 1600 }); i.souffle(t, .14, .12, 700, 'lowpass'); },
  klaxon: (i, t) => { for (const k of [0, .17]) { i.note(392, t + k, .13, .09, 'square', { filtre: 2400 }); i.note(494, t + k, .13, .09, 'square', { filtre: 2400 }); } },
  alerte: (i, t) => { for (let k = 0; k < 4; k++) i.note(k % 2 ? 620 : 880, t + k * .22, .24, .12, 'square', { filtre: 2600 }); },
  perdu: (i, t) => [67, 64, 60].forEach((n, k) => i.note(hz(n), t + k * .16, .36, .13, 'triangle', { loin: .3 })),
  gagne: (i, t) => { [72, 76, 79, 84].forEach((n, k) => i.note(hz(n), t + k * .09, .24, .11, 'square', { loin: .3 })); [72, 76, 79, 88].forEach(n => i.note(hz(n), t + .4, .95, .08, 'triangle', { loin: .5 })); i.souffle(t + .4, .8, .05, 6500); }
};
// Une musique par monde. 16 pas par mesure, 8 mesures, puis ça recommence.
const MUSIQUES = {
  2: { bpm: 92, accords: [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60], [60, 64, 67], [55, 59, 62], [53, 57, 60], [55, 59, 62]], chant: '7.4.2...4.......6.4.2...1.......5.4.2.0.2.......3...2...0.......7.4.2...4...7...8.6.4...6.......5...4...2.0.....1...2.1.........', // la forêt : kalimba douce
    pas(i, m, p, t, d, n) { const a = this.accords[m]; if (p % 8 === 0) i.note(hz(a[0] - 12), t, d * 7, .13, 'sine'); if (p % 2 === 0) { const q = a[[0, 2, 1, 2][p / 2 % 4]] + 12; i.note(hz(q), t, .5, .06, 'sine', { loin: .35 }); i.note(hz(q) * 3, t, .08, .015, 'sine'); } if (p % 4 === 2) i.souffle(t, .05, .018, 6000); if (n != null) { i.note(hz(n), t, .75, .085, 'triangle', { loin: .5 }); i.note(hz(n + 12), t, .16, .025, 'sine'); } } },
  3: { bpm: 118, accords: [[57, 60, 64], [53, 57, 60], [60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 56, 59]], chant: '7...7.6.7...4...5...5.4.2.......4...4.5.6...8...6.......5.4.2...7...7.6.7...9...8...7.5.4.......5...4...5...6...4...........2...', // Cubéo : néons et synthés
    pas(i, m, p, t, d, n) { const a = this.accords[m]; if (p % 2 === 0) i.note(hz(a[0] - 24 + (p % 4 === 2 ? 12 : 0)), t, d * 1.8, .15, 'sawtooth', { filtre: 900 }); i.note(hz(a[p % 3] + 12), t, d * 1.3, .022, 'square', { loin: .3 }); if (p === 0) a.forEach(q => i.note(hz(q), t, d * 15, .022, 'sawtooth', { a: .12, filtre: 1500, ecart: 8 })); if (p % 8 === 0) i.note(150, t, .24, .32, 'sine', { vers: 42 }); if (p % 8 === 4) { i.souffle(t, .16, .12, 1500, 'bandpass'); i.note(210, t, .1, .08, 'triangle', { vers: 120 }); } if (p % 4 === 2) i.souffle(t, .05, .045, 8000); if (n != null) i.note(hz(n), t, .42, .05, 'square', { filtre: 3600, loin: .45 }); } },
  4: { bpm: 134, accords: [[52, 55, 59], [52, 55, 59], [48, 52, 55], [50, 54, 57], [52, 55, 59], [55, 59, 62], [48, 52, 55], [47, 50, 54]], chant: '4.......7...6...4.......2...4...5.......4...2...3.......5...3...4...4...7.......9...8...6...4...5.......7...5...3.......3.2.1...', // Storm Rush : électro, plus sombre
    pas(i, m, p, t, d, n) { const a = this.accords[m]; if ('1..1..1.1..1..11'[p] === '1') i.note(hz(a[0] - 12), t, d * 1.6, .17, 'sawtooth', { filtre: 620 + 420 * Math.sin((m * 16 + p) / 10), ecart: 11 }); if (p % 4 === 0) i.note(165, t, .22, .38, 'sine', { vers: 40 }); if (p % 8 === 4) i.souffle(t, .2, .16, 1800, 'bandpass'); i.souffle(t, p % 4 === 2 ? .09 : .03, p % 4 === 2 ? .06 : .022, 9000); if (p === 0 || p === 6 || p === 10) a.forEach(q => i.note(hz(q + 12), t, .2, .024, 'sawtooth', { filtre: 3000, ecart: 10, loin: .4 })); if (n != null) i.note(hz(n + 12), t, .34, .042, 'sawtooth', { filtre: 4200, loin: .5, ecart: 6 }); } }
};
MUSIQUES[5] = { ...MUSIQUES[3], bpm: 132, accords: [[60, 64, 67], [67, 71, 74], [65, 69, 72], [67, 71, 74], [60, 64, 67], [57, 60, 64], [65, 69, 72], [67, 71, 74]], chant: '4...4.5.7...4...6...6.7.8.......5...5.6.7...5...6.4.2...........4...4.5.7...9...7...5.4.2.......5...7...5...4...2...4...........' }; // les voitures
MUSIQUES[6] = { ...MUSIQUES[3], bpm: 108, accords: [[65, 69, 72], [67, 71, 74], [64, 67, 71], [69, 72, 76], [65, 69, 72], [67, 71, 74], [60, 64, 67], [60, 64, 67]], chant: '2.4...5.4.2.....4.5...6.5.4.....4...7...6...4...5.4.2...........2.4...5.4.2.....6...7...9...7...7...5...4...2...3...............' }; // la mode
const GAMME = { 5: [67, 69, 72, 74, 76, 77, 79, 81, 84, 86], 6: [69, 71, 72, 74, 76, 77, 79, 81, 83, 84], 2: [60, 62, 64, 65, 67, 69, 71, 72, 74, 76], 3: [69, 71, 72, 74, 76, 77, 79, 81, 83, 84], 4: [64, 66, 67, 69, 71, 72, 74, 76, 78, 79] };
function jouerPas(inst, k, pas, t) { const z = MUSIQUES[k], x = z.chant[pas % 128]; z.pas(inst, (pas >> 4) % 8, pas % 16, t, 15 / z.bpm, /\d/.test(x) && (pas / 128 | 0) % 2 === 0 ? GAMME[k][+x] : null); }
function preparerSon() {
  if (!audio) { audio = new (window.AudioContext || window.webkitAudioContext)(); const c = audio.createDynamicsCompressor(); c.connect(audio.destination); sortie = audio.createGain(); sortie.connect(c); orchestre = instruments(audio, sortie); }
  if (audio.state !== 'running') audio.resume(); return audio;
}
function son(n = 'ok') { if (!sonActif) return; try { const c = preparerSon(); BRUITAGES[n](orchestre, c.currentTime + .005); } catch { /* pas de son : le jeu continue */ } }
let morceau = null, monde = 0;
function musique(k) {
  arreterMusique(); monde = k; if (!sonActif || !MUSIQUES[k]) return;
  try {
    const c = preparerSon(), g = c.createGain(); g.gain.value = .62; g.connect(sortie); const inst = instruments(c, g), d = 15 / MUSIQUES[k].bpm; let pas = 0, t = c.currentTime + .12;
    const avance = () => { if (c.state !== 'running') return; if (t < c.currentTime - .1) t = c.currentTime + .05; while (t < c.currentTime + .3) { jouerPas(inst, k, pas++, t); t += d; } };
    avance(); morceau = { g, minuteur: setInterval(avance, 80) };
  } catch { /* sans musique */ }
}
function arreterMusique() { monde = 0; if (!morceau) return; const { g, minuteur } = morceau; morceau = null; clearInterval(minuteur); g.gain.setTargetAtTime(0, audio.currentTime, .08); setTimeout(() => g.disconnect(), 700); }
function reglerSon(oui) { sonActif = oui; try { localStorage.setItem('levelup-son', oui ? 'oui' : 'non'); } catch { /* non retenu */ } const k = monde; if (oui) { if (k) musique(k); } else { arreterMusique(); monde = k; } }
document.addEventListener('visibilitychange', () => { if (!audio) return; if (document.hidden) audio.suspend(); else audio.resume(); });
// Manette : stick à gauche, vue à droite, boutons. Le clavier marche aussi (flèches ou ZQSD, espace, E).
function manette(boite, { stick, boutons }) {
  const e = { x: 0, y: 0, saut: false, act: false, vue: 0 }, touches = new Set(), fin = new AbortController(), o = { signal: fin.signal };
  const zone = document.createElement('div'); zone.className = 'manette';
  zone.innerHTML = (stick === 'fleches' ? '<div class="fleches"><button data-dir="-1" aria-label="Gauche"><svg viewBox="0 0 24 24"><path d="M16 4 6 12l10 8z"/></svg></button><button data-dir="1" aria-label="Droite"><svg viewBox="0 0 24 24"><path d="M8 4l10 8-10 8z"/></svg></button></div>' : '<div class="zone-stick"><div class="stick"><i></i></div></div><div class="zone-vue"></div>')
    + `<div class="actions">${boutons.map(([k, t]) => `<button data-k="${k}">${t}</button>`).join('')}</div>`;
  boite.append(zone);
  let sx = 0, sy = 0, dir = 0;
  const maj = () => { const t = (...l) => l.some(x => touches.has(x)); e.x = borne(sx + dir + (t('ArrowRight', 'KeyD') ? 1 : 0) - (t('ArrowLeft', 'KeyA') ? 1 : 0), -1, 1); e.y = borne(sy + (t('ArrowUp', 'KeyW') ? 1 : 0) - (t('ArrowDown', 'KeyS') ? 1 : 0), -1, 1); e.saut = t('Space', 'b-saut') || (stick === 'fleches' && t('ArrowUp','KeyW')); e.act = t('KeyE', 'b-act'); };
  addEventListener('keydown', v => { if (/^(Arrow|Space)/.test(v.code)) v.preventDefault(); if (stick === 'fleches' && !v.repeat && ['ArrowUp','KeyW','Space'].includes(v.code)) e.bondDemande = true; touches.add(v.code); maj(); }, o);
  addEventListener('keyup', v => { touches.delete(v.code); maj(); }, o);
  addEventListener('blur', () => { touches.clear(); e.bondDemande = false; sx = sy = dir = 0; maj(); }, o);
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
