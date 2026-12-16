// 6 à 8 ans : courir, sauter, attraper les lucioles et atteindre la lanterne.
const CIELS = [['#39b8c9', '#fde6a8', '#2b8f88', '#1d6b67', '#ff9f43'], ['#f58a5b', '#ffe0a3', '#b9543f', '#8a3a36', '#ffd23f'], ['#4b8fe0', '#d9f1ff', '#4c7bb5', '#345c93', '#ff6b6b'], ['#26346b', '#7c6fb0', '#34407a', '#222a58', '#ffd23f']];
// Le décor dépend du niveau, sans modifier la graine des plateformes.
const paysages = [
  ['Clairière', ...CIELS[0], '#7a4630','#57b947','#8fdb5a'],
  ['Bois du couchant', ...CIELS[1], '#542d46','#cf4b38','#ffc067'],
  ['Grotte de cristal','#0b1236','#36579a','#32396c','#191d49','#90fcff','#19224e','#3488bc','#9ffbff'],
  ['Château de minuit', ...CIELS[3], '#312c50','#786599','#d2cafa'],
  ['Cimes enneigées', ...CIELS[2], '#39466a','#699ed1','#efffff'],
  ['Lagune boréale','#08173c','#087c91','#1c5673','#123149','#6dfff2','#152c49','#149893','#81ffdc']
];
function horizonForet(x,l,h,cam,t,n,pris,requis) {
  const monde=(n-1)%paysages.length, base=h*.62;
  x.save();
  const forme=(c,...pts)=>{x.beginPath();for(let i=0;i<pts.length;i+=2)x.lineTo(pts[i],pts[i+1]);x.closePath();x.fillStyle=c;x.fill()};
  if(monde===5){
    for(let i=0;i<5;i++){
      x.beginPath();
      for(let j=0;j<=l+15;j+=15)x.lineTo(j,h*(.2+.026*i+.07*Math.sin(j/130+t*.45+i*.25)));
      x.strokeStyle=['#7bfff64a','#61ffb54a','#43f4ff4a','#be7aff52','#949aff44'][i];x.lineWidth=16;x.stroke();
    }
  }
  for(let j=-1;j<l/140+2;j++){
    const i=j+Math.floor(cam*.23/140),a=j*140-(cam*.23)%140,z=62+33*Math.sin(i*42+n);
    if(monde===1||monde===4){
      const neige=monde===4;
      for(let k=0;k<3;k++){
        const y=base-z-45*k,w=74-13*k;
        forme(neige?'#275078':'#8c3949',a-w,y+72,a,y-32,a+w,y+72);
        forme(neige?'#eefaff':'#f38540',a-w*.46,y+16,a,y-32,a+w*.46,y+16,a+6,y+5,a-10,y+19);
      }
    }else if(monde===2){
      for(const d of [0,1]){
        const y=d?0:base+36,b=y+(d?1:-1)*z*1.65;
        forme('#233263',a-57,y,a+12,b,a+48,y);
        forme('#71d8f677',a+12,b,a+48,y,a+20,y);
      }
    }else if(monde===3){
      const b=base-z-37;
      x.fillStyle='#191932';x.fillRect(a-40,b,80,base-b+40);x.fillRect(a-70,base-42,140,75);
      forme('#593970',a-52,b,a,b-72,a+52,b);
      x.fillStyle='#ffa4cb';x.fillRect(a,b-90,2,20);forme('#ff6d9e',a,b-90,a+25,b-85,a,b-80);
      for(let k=-1;k<=1;k++){const u=a+21*k;x.fillStyle=(i+k+300)%3<3*pris/requis?'#ffde87':'#54598a';x.fillRect(u-4,b+20,8,17);rond(x,u,b+20,4,x.fillStyle)}
    }else if(monde===5){
      for(let k=0;k<7;k++){x.fillStyle='#9cfff855';x.fillRect(a+22*Math.sin(t+i+k),base+5*k,10+4*k,2)}
    }
  }
  if(monde===4||monde===1)for(let i=0;i<45;i++){
    const a=(i*173+cam*.05+24*Math.sin(i+t)+l)%l,b=(i*97+t*(25+i%16))%h;
    x.fillStyle=monde===4?'#fff9':'#ffd88f99';x.beginPath();x.ellipse(a,b,monde===4?2:5,2,t+i,0,7);x.fill();
  }
  x.restore();
}
function jeuPlateforme(boite, n, cfg, hud, fin) {
  const v = toile(boite), x = v.x, al = hasard(n * 131 + 7), T = 46, G = 1900, dif = cfg.diff, theme = paysages[(n-1)%paysages.length], pal = theme.slice(1), sol = [], lucioles = [], betes = [];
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
      if (e.bondDemande || (e.saut && !appui)) p.bond = .17; e.bondDemande = false; appui = e.saut; p.bond -= dt;
      if (!dif && p.sol && p.bond <= 0 && Math.abs(e.x) > .1) { // facile : il saute tout seul devant un trou, une marche ou un piquant
        const a = p.a + p.sens * 34, pied = p.b + 24; const vide = !sol.some(s => a > s.a && a < s.a + s.l && Math.abs(s.b - pied) < 6), mur = sol.some(s => !s.fin_ && a > s.a && a < s.a + s.l && s.b < pied - 8 && s.b + s.h > pied - 8), pique = betes.some(b => !b.ko && b.a != null && Math.abs(b.b - pied) < 20 && (b.a - p.a) * p.sens > 0 && (b.a - p.a) * p.sens < 86);
        if (vide || mur || pique) { p.vy = -590; p.sol = false; p.auto = true; son('saut'); } } marge = p.sol ? .1 : marge - dt;
      if (p.bond > 0 && (marge > 0 || (p.auto && p.vy < -270))) { p.vy = -790; p.sol = false; p.auto = false; p.bond = marge = 0; son('saut'); }
      const ancienVy = p.vy; p.vy = Math.min(900, p.vy + G * dt); p.a = Math.max(20, p.a + p.vx * dt);
      for (const s of sol) if (!s.fin_ && p.b + 22 > s.b + 6 && p.b - 18 < s.b + s.h && p.a + 17 > s.a && p.a - 17 < s.a + s.l) p.a = p.a < s.a + s.l / 2 ? s.a - 17 : s.a + s.l + 17;
      const av = p.b + 24; p.b += (ancienVy + p.vy) * .5 * dt; p.sol = false;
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
    horizonForet(x,l,h,cam,t,n,pris,requis);
    x.save(); x.translate(-cam, base);
    for (const s of sol) { if (s.a + s.l < cam - 60 || s.a > cam + l + 60) continue; boiteR(x, s.a, s.b, s.l, s.h, s.fin_ ? 14 : 12, s.fin_ && theme === paysages[0] ? '#9a5b34' : pal[5]); if (!s.fin_) { x.fillStyle = theme === paysages[0] ? '#5f3426' : '#00000024'; for (let j = 30; j < s.l - 16; j += 62) { x.beginPath(); x.ellipse(s.a + j, s.b + 58 + j % 40, 13, 8, .3, 0, 7); x.fill(); } }
      boiteR(x, s.a - 4, s.b - 5, s.l + 8, 17, 9, pal[6]); x.fillStyle = pal[7]; x.fillRect(s.a + 4, s.b - 4, s.l - 8, 5); x.fillStyle = pal[6]; for (let j = 10; j < s.l - 6; j += 24) { x.beginPath(); x.arc(s.a + j, s.b + 11, 8, 0, 3.15); x.fill(); } }
    if (theme === paysages[0] || theme === paysages[1]) for (let j = 0; j < c + 12; j += 7) { const a = j * T + 160, s = sol.find(q => !q.fin_ && a > q.a + 30 && a < q.a + q.l - 30); if (!s || a < cam - 60 || a > cam + l + 60) continue; x.strokeStyle = '#2f8a45'; x.lineWidth = 5; x.beginPath(); x.moveTo(a, s.b); x.quadraticCurveTo(a + 8, s.b - 26, a + 4, s.b - 42); x.stroke(); for (let k = 0; k < 5; k++) rond(x, a + 4 + Math.cos(k * 1.26) * 9, s.b - 46 + Math.sin(k * 1.26) * 9, 7, j % 2 ? '#ff7aa8' : '#fff1b8'); rond(x, a + 4, s.b - 46, 6, pal[4]); }
    for (const u of lucioles) if (!u.ok) { const b = u.b + Math.sin(t * 3 + u.a) * 5; rond(x, u.a, b, 20, '#fff2a050'); rond(x, u.a, b, 10, '#ffe14d'); rond(x, u.a - 3, b - 3, 3.5, '#fff'); x.fillStyle = '#ffffffb0'; x.beginPath(); x.ellipse(u.a - 11, b - 8, 8, 4, .6 + Math.sin(t * 30) * .3, 0, 7); x.ellipse(u.a + 11, b - 8, 8, 4, -.6 - Math.sin(t * 30) * .3, 0, 7); x.fill(); }
    for (const b of betes) if (!b.ko && b.a != null) { x.fillStyle = '#3a2350'; x.beginPath(); for (let k = 0; k <= 6; k++) { const q = Math.PI + k * Math.PI / 6; x.lineTo(b.a + Math.cos(q) * 22, b.b - 8 + Math.sin(q) * 24); x.lineTo(b.a + Math.cos(q + .26) * 33, b.b - 10 + Math.sin(q + .26) * 34); } x.fill(); boiteR(x, b.a - 24, b.b - 18, 48, 18, 9, '#e8664f'); rond(x, b.a - 8, b.b - 13, 5, '#fff'); rond(x, b.a + 8, b.b - 13, 5, '#fff'); rond(x, b.a - 7, b.b - 12, 2.5, '#111'); rond(x, b.a + 9, b.b - 12, 2.5, '#111'); }
    const allume = pris >= requis; x.fillStyle = '#4a2f27'; x.fillRect(but + 18, -118, 9, 118); boiteR(x, but + 18, -124, 46, 8, 4, '#4a2f27'); if (allume) rond(x, but + 56, -92, 46, '#ffe14d55'); boiteR(x, but + 40, -114, 32, 42, 10, allume ? '#ffe14d' : '#8d97a5'); boiteR(x, but + 44, -120, 24, 8, 3, '#2d1d18');
    if (theme === paysages[2] || theme === paysages[3]) { const rayon = 42 + 68*Math.min(1,pris/requis), lumiere = x.createRadialGradient(p.a,p.b,4,p.a,p.b,rayon); lumiere.addColorStop(0,'#ffec8670'); lumiere.addColorStop(1,'#ffde6400'); rond(x,p.a,p.b,rayon,lumiere); }
    if (invul <= 0 || t * 12 % 2 > 1) squishy(x, p.a, p.b - 2, 21, cfg.perso, cfg.couleur, t, { vy: p.vy, jambes: p.sol ? Math.abs(p.vx) / 300 || .01 : .6, sens: p.sens, content: invul <= 0 });
    x.restore();
  });
  return () => { arret(); m.stop(); v.stop(); };
}

// Flipper Pop : cibles chromatiques et palettes à impulsion.
function jeuFlipper(boite,n,cfg,hud,fin) {
  const v=toile(boite), x=v.x, random=hasard(779*n), couleurs=['#ff448b','#2aeaff','#ffbb38','#ab86ff'], formes=['♥','◆','★','✦'];
  const touches=new Map(), touchesClavier=new Set(), effets=[], cibles=[], barre=[0,0];
  const nb=3+(n>=4?1:0), objectif=2+Math.min(6,Math.floor((n-1)/2))+cfg.diff;
  let vies=5-cfg.diff, score=0, fini=false, pause=.65, impulsion=0;
  let X=200,Y=344,U=0,V=0;
  const lancer=()=>{X=200;Y=344;U=(random()-.5)*380;V=-590;pause=.55};
  for(let i=0;i<9;i++){
    const rang=i/3|0, col=i%3;
    cibles.push({a:90+110*col+(rang===1?20:-10)*(n%2?1:-1),b:102+87*rang+(col===1?17:0),teinte:(i+n)%nb,off:0});
  }
  const chaines=Array(nb).fill(0);
  const ligne=(a,b,c,d,e,f)=>{x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.lineWidth=e;x.strokeStyle=f;x.stroke()};
  const bille=(a,b,r,c)=>{const g=x.createRadialGradient(a-r*.35,b-r*.42,0,a,b,r);g.addColorStop(0,'#fff');g.addColorStop(.33,c);g.addColorStop(1,'#291956');rond(x,a,b,r,g)};
  const rebond=(a,b,c,d,r,k=0)=>{
    const dx=c-a,dy=d-b,l=dx*dx+dy*dy,t=l?borne(((X-a)*dx+(Y-b)*dy)/l,0,1):0;
    let u=X-a-t*dx,w=Y-b-t*dy,z=Math.hypot(u,w);
    if(z>=r+10||z<.0001)return false;
    u/=z;w/=z;X+=u*(r+10-z);Y+=w*(r+10-z);
    const p=U*u+V*w;if(p>=0&&!k)return false;
    U+=(-1.91*p+k)*u;V+=(-1.91*p+k)*w;
    return true;
  };
  const rails=[[18,408,98,480],[382,408,302,480],[18,116,76,45],[382,116,324,45]];
  const palette=i=>{const s=i?-1:1,a=i?302:98,ang=.42-barre[i]*.96;return [a,480,a+s*89*Math.cos(ang),480+89*Math.sin(ang)]};
  function avance(dt){
    if(fini)return;
    for(const c of cibles)c.off=Math.max(0,c.off-dt);
    const force=barre.map((b,i)=>{
      const actif=touchesClavier.has(i)||[...touches.values()].includes(i);
      barre[i]=borne(b+dt*(actif?14:-9),0,1);return barre[i]>b;
    });
    if(pause>0){pause-=dt;return}
    V+=730*dt;X+=U*dt;Y+=V*dt;impulsion+=dt;
    if(X<28||X>372){X=borne(X,28,372);U=X<200?Math.abs(U):-Math.abs(U)}
    if(Y<53){Y=53;V=Math.abs(V)}
    for(const rail of rails)rebond(...rail,6);
    for(let i=0;i<2;i++){
      if(rebond(...palette(i),10,force[i]?260:0)&&force[i]){
        V=-680;U=(200-X)*2.1+(random()-.5)*260;son('saut');
      }
    }
    for(const c of cibles)if(!c.off&&rebond(c.a,c.b,c.a,c.b,27,90)){
      c.off=.38;const j=c.teinte;chaines[j]++;son('pop');
      const triple=chaines[j]===3;
      if(triple){chaines[j]=0;score++;hud.score(score,objectif);son('ok')}
      for(let k=0;k<(triple?30:8);k++)effets.push({a:c.a,b:c.b,u:random()*360-180,w:random()*360-180,t:.4,j});
      if(score>=objectif){fini=true;son('gagne');fin(true);return}
    }
    const vitesse=Math.hypot(U,V);if(vitesse>790){U*=790/vitesse;V*=790/vitesse}
    if(impulsion>1.3&&vitesse<55){U+=X<200?95:-95;impulsion=0}
    if(Y>580){hud.vies(--vies);son('aie');if(!vies){fini=true;fin(false,'Plus de billes. À toi de retenter !')}else lancer()}
  }
  function dessine(dt){
    const e=Math.min(v.l/400,Math.max(1,v.h-94)/570);
    x.fillStyle='#090c26';x.fillRect(0,0,v.l,v.h);x.save();x.translate((v.l-400*e)/2,76+(v.h-94-570*e)/2);x.scale(e,e);
    x.lineCap='round';x.textAlign='center';x.textBaseline='middle';
    const fond=x.createLinearGradient(0,0,400,570);fond.addColorStop(0,'#232065');fond.addColorStop(.55,'#10173c');fond.addColorStop(1,'#480e52');x.fillStyle=fond;x.fillRect(12,40,376,520);
    for(let i=0;i<12;i++)ligne(18,60+i*38,382,60+i*38,1,'#ffffff14');
    for(let j=0;j<nb;j++){
      const a=200+(j-(nb-1)/2)*90;
      for(let k=0;k<3;k++){rond(x,a+k*17-17,20,7,couleurs[j]);if(k>=chaines[j])rond(x,a+k*17-17,20,5,'#121734')}
    }
    for(const p of [...rails,[18,113,18,408],[382,113,382,408],[76,45,324,45]]){
      ligne(...p,13,'#5364ac');ligne(...p,4,'#70f9ff')
    }
    for(const c of cibles){
      const col=couleurs[c.teinte];x.globalAlpha=c.off?.3:1;
      rond(x,c.a,c.b+4,30,'#090d2b');rond(x,c.a,c.b,29,col);bille(c.a,c.b,26,col);
      x.fillStyle='#191135';x.font='bold 24px sans-serif';x.fillText(formes[c.teinte],c.a,c.b+2);x.globalAlpha=1;
    }
    for(let i=0;i<2;i++){const p=palette(i);ligne(...p,23,'#0c1027');ligne(...p,18,i?'#ff3888':'#12cfff');ligne(...p,5,'#fff');bille(p[0],p[1],11,'#e3efff')}
    for(let i=effets.length-1;i>=0;i--){const f=effets[i];f.a+=f.u*dt;f.b+=f.w*dt;f.t-=dt;if(f.t<=0)effets.splice(i,1);else rond(x,f.a,f.b,9*f.t,couleurs[f.j])}
    bille(X,Y,11,'#d7faff');x.fillStyle='#fff';x.font='bold 15px sans-serif';x.fillText('◀  GAUCHE',82,536);x.fillText('DROITE  ▶',318,536);x.restore()
  }
  const controle=(ev,on)=>{if(!['ArrowLeft','ArrowRight'].includes(ev.key))return;ev.preventDefault();const i=+(ev.key==='ArrowRight');if(on)touchesClavier.add(i);else touchesClavier.delete(i)};
  const clavier=e=>controle(e,true),relache=e=>controle(e,false),reset=()=>{touches.clear();touchesClavier.clear()};
  v.c.style.touchAction='none';v.c.onpointerdown=e=>{v.c.setPointerCapture(e.pointerId);touches.set(e.pointerId,+(e.clientX-v.c.getBoundingClientRect().left>v.l/2))};
  v.c.onpointerup=v.c.onpointercancel=v.c.onlostpointercapture=e=>touches.delete(e.pointerId);
  window.addEventListener('keydown',clavier);window.addEventListener('keyup',relache);window.addEventListener('blur',reset);
  hud.consigne('Touche trois fois la même couleur');hud.vies(vies);hud.score(0,objectif);lancer();
  const stop=boucle(dt=>{for(let i=0;i<6;i++)avance(dt/6);if(!fini)dessine(dt)});
  return ()=>{stop();v.stop();v.c.remove();window.removeEventListener('keydown',clavier);window.removeEventListener('keyup',relache);window.removeEventListener('blur',reset)};
}
