// 6 à 8 ans : courir, sauter, attraper les lucioles et atteindre la lanterne.
const CIELS = [['#39b8c9', '#fde6a8', '#2b8f88', '#1d6b67', '#ff9f43'], ['#f58a5b', '#ffe0a3', '#b9543f', '#8a3a36', '#ffd23f'], ['#4b8fe0', '#d9f1ff', '#4c7bb5', '#345c93', '#ff6b6b'], ['#26346b', '#7c6fb0', '#34407a', '#222a58', '#ffd23f']];
function jeuPlateforme(boite, n, cfg, hud, fin) {
  const v = toile(boite), x = v.x, al = hasard(n * 131 + 7), T = 46, G = 1900, dif = cfg.diff, pal = CIELS[(n - 1) % 4], sol = [], lucioles = [], betes = [];
  let c = 0; const bloc = (a, b, l, h = 12) => sol.push({ a: a * T, b: b * T, l: l * T, h: h * T, fin_: h < 2 });
  bloc(0, 0, 8); c = 8; const morceaux = 3 + Math.min(n, 6) + dif, calme = dif === 0 && n < 3; // pas de piquants dans les deux premiers niveaux faciles
  for (let i = 0; i < morceaux; i++) {
    const k = al() * 4 | 0, trou = dif ? 2 + (al() * dif | 0) : 1.6, bas = -(al() * 2 | 0);
    if (k === 0) { bloc(c + trou, bas, 7); for (let j = 0; j < 3; j++) lucioles.push({ a: (c + trou + 2 + j * 1.4) * T, b: (bas - 1.3) * T }); if (!calme) betes.push({ a0: (c + trou + 1) * T, a1: (c + trou + 6) * T, b: bas * T, p: al() * 4 }); c += trou + 7; }
    else if (k === 1) { for (let j = 0; j < 3; j++) { bloc(c + 1.7 + j * 3.4, -j, 2, .6); lucioles.push({ a: (c + 2.7 + j * 3.4) * T, b: (-j - 1.3) * T }); } bloc(c + 12, -1, 5); c += 17; }
    else if (k === 2) { bloc(c, 0, 9); bloc(c + 3, -2, 4, .6); for (let j = 0; j < 3; j++) lucioles.push({ a: (c + 3.8 + j * 1.2) * T, b: -3.2 * T }); if (!calme) betes.push({ a0: (c + 2) * T, a1: (c + 8) * T, b: 0, p: al() * 4 }); c += 9; }
    else { bloc(c + trou, -1, 3); bloc(c + trou + 3 + 1.8, -2, 3); bloc(c + trou + 8 + 1, 0, 5); lucioles.push({ a: (c + trou + 1.5) * T, b: -2.3 * T }, { a: (c + trou + 3.9) * T, b: -3.7 * T }, { a: (c + trou + 6.3) * T, b: -3.3 * T }); c += trou + 14; }
  }
  bloc(c, 0, 12); const but = (c + 5) * T, total = lucioles.length, requis = Math.max(3, Math.floor(total * (dif ? .5 : .3))), m = manette(boite, { stick: 'fleches', boutons: [['saut', 'Saute']] }), e = m.e;
  const p = { a: 120, b: -60, vx: 0, vy: 0, sol: false, sens: 1, bond: 0, auto: false }; let sur = [120, -60], coeurs = dif ? 3 : 5, invul = 0, pris = 0, appui = false, fini = false, temps = cfg.duree, cam = 0, marge = 0;
  hud.consigne(`Attrape ${requis} lucioles et va jusqu'à la lanterne`); hud.score(0, requis); hud.vies(coeurs);
  const aie = () => { if (invul > 0 || fini) return; coeurs--; invul = 1.4; hud.vies(coeurs); son('aie'); if (coeurs <= 0) { fini = true; setTimeout(() => fin(false, 'Plus de cœurs.'), 400); } };
  const arret = boucle((dt, t) => {
    const { l, h } = v, base = h * .66;
    if (!fini) {
      temps -= dt; hud.temps(temps); if (temps <= 0) { fini = true; fin(false, 'Le temps est écoulé.'); }
      p.vx += (e.x * (dif ? 270 : 230) - p.vx) * Math.min(1, dt * 22); if (Math.abs(e.x) > .1) p.sens = Math.sign(e.x);
      if (e.saut && !appui) p.bond = .13; appui = e.saut; p.bond -= dt;
      if (!dif && p.sol && Math.abs(e.x) > .1) { // facile : il saute tout seul devant un trou, une marche ou un piquant
        const a = p.a + p.sens * 34, pied = p.b + 24; const vide = !sol.some(s => a > s.a && a < s.a + s.l && Math.abs(s.b - pied) < 6), mur = sol.some(s => !s.fin_ && a > s.a && a < s.a + s.l && s.b < pied - 8 && s.b + s.h > pied - 8), pique = betes.some(b => !b.ko && b.a != null && Math.abs(b.b - pied) < 20 && (b.a - p.a) * p.sens > 0 && (b.a - p.a) * p.sens < 86);
        if (vide || mur || pique) { p.vy = -590; p.sol = false; p.auto = true; son('saut'); } } marge = p.sol ? .1 : marge - dt;
      if (p.bond > 0 && marge > 0) { p.vy = -760; p.sol = false; p.auto = false; p.bond = marge = 0; son('saut'); } if (!e.saut && !p.auto && p.vy < -300) p.vy = -300;
      p.vy = Math.min(900, p.vy + G * dt); p.a = Math.max(20, p.a + p.vx * dt);
      for (const s of sol) if (!s.fin_ && p.b + 22 > s.b + 6 && p.b - 18 < s.b + s.h && p.a + 17 > s.a && p.a - 17 < s.a + s.l) p.a = p.a < s.a + s.l / 2 ? s.a - 17 : s.a + s.l + 17;
      const av = p.b + 24; p.b += p.vy * dt; p.sol = false;
      for (const s of sol) if (p.vy >= 0 && av <= s.b + 8 && p.b + 24 >= s.b && p.a + 14 > s.a && p.a - 14 < s.a + s.l) { p.b = s.b - 24; p.vy = 0; p.sol = true; if (!s.fin_ && p.a > s.a + 20 && p.a < s.a + s.l - 20) sur = [p.a, p.b]; }
      if (p.b > T * 6) { if (dif === 2) aie(); p.a = sur[0]; p.b = sur[1] - 30; p.vx = p.vy = 0; }
      invul -= dt;
      for (const u of lucioles) if (!u.ok && Math.hypot(u.a - p.a, u.b - p.b) < 42) { u.ok = true; pris++; son('ok'); hud.score(Math.min(pris, requis), requis); }
      for (const b of betes) { if (b.ko) continue; const q = (b.a1 - b.a0) / 2; b.a = b.a0 + q + Math.sin(t * (.45 + dif * .3) + b.p) * q; if (Math.abs(b.a - p.a) < 36 && Math.abs(b.b - 16 - p.b) < 38) { if (p.vy > 60 && p.b < b.b - 24) { b.ko = true; p.vy = -520; son('pop'); } else aie(); } }
      if (p.a > but - 10 && p.a < but + 60) { if (pris >= requis) { fini = true; son('gagne'); setTimeout(() => fin(true), 600); } else hud.consigne(`Encore ${requis - pris} lucioles ! Retourne en chercher.`); }
    }
    cam += (p.a - l * .38 - cam) * Math.min(1, dt * 6); cam = Math.max(0, cam);
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, pal[0]); g.addColorStop(.75, pal[1]); x.fillStyle = g; x.fillRect(0, 0, l, h); rond(x, l * .72, h * .26, 58, '#ffffff33'); rond(x, l * .72, h * .26, 42, '#fff4cf');
    for (const [f, y, q, k] of [[.15, .62, pal[2], 190], [.35, .76, pal[3], 150]]) { x.fillStyle = q; x.beginPath(); x.moveTo(0, h); for (let a = 0; a <= l + 12; a += 12) { const w = a + cam * f; x.lineTo(a, h * y - Math.abs(Math.sin(w / k)) * 54 - Math.sin(w / 71) * 14); } x.lineTo(l, h); x.fill(); }
    x.save(); x.translate(-cam, base);
    for (const s of sol) { if (s.a + s.l < cam - 60 || s.a > cam + l + 60) continue; boiteR(x, s.a, s.b, s.l, s.h, s.fin_ ? 14 : 12, s.fin_ ? '#9a5b34' : '#7a4630'); if (!s.fin_) { x.fillStyle = '#5f3426'; for (let j = 30; j < s.l - 16; j += 62) { x.beginPath(); x.ellipse(s.a + j, s.b + 58 + j % 40, 13, 8, .3, 0, 7); x.fill(); } }
      boiteR(x, s.a - 4, s.b - 5, s.l + 8, 17, 9, '#57b947'); x.fillStyle = '#8fdb5a'; x.fillRect(s.a + 4, s.b - 4, s.l - 8, 5); x.fillStyle = '#57b947'; for (let j = 10; j < s.l - 6; j += 24) { x.beginPath(); x.arc(s.a + j, s.b + 11, 8, 0, 3.15); x.fill(); } }
    for (let j = 0; j < c + 12; j += 7) { const a = j * T + 160, s = sol.find(q => !q.fin_ && a > q.a + 30 && a < q.a + q.l - 30); if (!s || a < cam - 60 || a > cam + l + 60) continue; x.strokeStyle = '#2f8a45'; x.lineWidth = 5; x.beginPath(); x.moveTo(a, s.b); x.quadraticCurveTo(a + 8, s.b - 26, a + 4, s.b - 42); x.stroke(); for (let k = 0; k < 5; k++) rond(x, a + 4 + Math.cos(k * 1.26) * 9, s.b - 46 + Math.sin(k * 1.26) * 9, 7, j % 2 ? '#ff7aa8' : '#fff1b8'); rond(x, a + 4, s.b - 46, 6, pal[4]); }
    for (const u of lucioles) if (!u.ok) { const b = u.b + Math.sin(t * 3 + u.a) * 5; rond(x, u.a, b, 20, '#fff2a050'); rond(x, u.a, b, 10, '#ffe14d'); rond(x, u.a - 3, b - 3, 3.5, '#fff'); x.fillStyle = '#ffffffb0'; x.beginPath(); x.ellipse(u.a - 11, b - 8, 8, 4, .6 + Math.sin(t * 30) * .3, 0, 7); x.ellipse(u.a + 11, b - 8, 8, 4, -.6 - Math.sin(t * 30) * .3, 0, 7); x.fill(); }
    for (const b of betes) if (!b.ko && b.a != null) { x.fillStyle = '#3a2350'; x.beginPath(); for (let k = 0; k <= 6; k++) { const q = Math.PI + k * Math.PI / 6; x.lineTo(b.a + Math.cos(q) * 22, b.b - 8 + Math.sin(q) * 24); x.lineTo(b.a + Math.cos(q + .26) * 33, b.b - 10 + Math.sin(q + .26) * 34); } x.fill(); boiteR(x, b.a - 24, b.b - 18, 48, 18, 9, '#e8664f'); rond(x, b.a - 8, b.b - 13, 5, '#fff'); rond(x, b.a + 8, b.b - 13, 5, '#fff'); rond(x, b.a - 7, b.b - 12, 2.5, '#111'); rond(x, b.a + 9, b.b - 12, 2.5, '#111'); }
    const allume = pris >= requis; x.fillStyle = '#4a2f27'; x.fillRect(but + 18, -118, 9, 118); boiteR(x, but + 18, -124, 46, 8, 4, '#4a2f27'); if (allume) rond(x, but + 56, -92, 46, '#ffe14d55'); boiteR(x, but + 40, -114, 32, 42, 10, allume ? '#ffe14d' : '#8d97a5'); boiteR(x, but + 44, -120, 24, 8, 3, '#2d1d18');
    if (invul <= 0 || t * 12 % 2 > 1) squishy(x, p.a, p.b - 2, 21, cfg.perso, cfg.couleur, t, { vy: p.vy, jambes: p.sol ? Math.abs(p.vx) / 300 || .01 : .6, sens: p.sens, content: invul <= 0 });
    x.restore();
  });
  return () => { arret(); m.stop(); v.stop(); };
}
