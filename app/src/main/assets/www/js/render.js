/* render.js — ВЕКТОРНЫЙ HD-рендер: кэшированные чанки земли, спрайты деревьев/зданий (offscreen),
   анимированная вода, костёр, освещение день/ночь, частицы, облака, туман, маркеры, мини-карта, фон меню */
(function () {
  const C = G.C, U = G.U, TS = C.TILE, T = C.T, CH = 256; // CH — размер чанка земли в px мира
  const SP = 2; // множитель разрешения спрайтов

  // Ключевые кадры тонировки по времени суток: [час, r, g, b, alpha]
  const TOD = [[0, 8, 14, 40, .72], [4.5, 10, 18, 50, .68], [6, 255, 150, 90, .25], [7.5, 255, 200, 150, .08], [9, 255, 255, 255, 0],
    [16, 255, 255, 240, 0], [18, 255, 170, 90, .15], [19.5, 255, 110, 90, .25], [21, 20, 28, 70, .55], [22.5, 8, 14, 40, .7], [24, 8, 14, 40, .72]];

  // Создать offscreen-спрайт: fn рисует в логических координатах w×h
  function mk(w, h, fx, fy, fn) {
    const cv = document.createElement('canvas'); cv.width = w * SP; cv.height = h * SP;
    const c = cv.getContext('2d'); c.scale(SP, SP); c.lineJoin = 'round'; c.lineCap = 'round'; fn(c);
    return { cv, w, h, fx, fy };
  }
  function blob(c, x, y, r, base, hi, lo) { // «облако» кроны с объёмной подсветкой сверху-слева
    const g = c.createRadialGradient(x - r * .3, y - r * .4, r * .1, x, y, r);
    g.addColorStop(0, hi); g.addColorStop(.55, base); g.addColorStop(1, lo);
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
  function shadow(c, x, y, rx, ry, a) { c.fillStyle = `rgba(0,0,0,${a || .28})`; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  const SPR = {};
  function buildSprites() {
    // --- Деревья: 4 лиственных + 2 хвойных ---
    const pal = [['#2f8f58', '#1d6a3f', '#6fd08e'], ['#4c9a3f', '#2f6f2a', '#92cf5a'], ['#2c7d7a', '#1a5559', '#5fc4b6'], ['#7ea03a', '#566f22', '#c0d865'], ['#1f5f45', '#123f2e', '#44a073'], ['#2a7a4a', '#17503a', '#66c68c']];
    SPR.tree = pal.map((p, v) => mk(84, 118, 42, 112, c => {
      shadow(c, 42, 110, 24, 7);
      const g = c.createLinearGradient(33, 0, 49, 0); g.addColorStop(0, '#4a3220'); g.addColorStop(.5, '#7a5634'); g.addColorStop(1, '#3a281a');
      c.fillStyle = g; c.beginPath(); c.moveTo(34, 111); c.bezierCurveTo(37, 94, 34, 80, 37, 62); c.lineTo(47, 62); c.bezierCurveTo(48, 80, 45, 94, 50, 111); c.closePath(); c.fill();
      // кора: вертикальные штрихи (шум) + корни + световой блик слева
      c.lineWidth = 1; for (let k = 0; k < 16; k++) { const rr_ = U.hash(k, v, 31), x = 36 + rr_ * 11, y0 = 66 + U.hash(k, v, 32) * 30, l = 6 + U.hash(k, v, 33) * 14; c.strokeStyle = k % 3 ? 'rgba(30,18,10,.45)' : 'rgba(210,170,120,.22)'; c.beginPath(); c.moveTo(x, y0); c.quadraticCurveTo(x + (rr_ - .5) * 3, y0 + l / 2, x + (rr_ - .5) * 2, y0 + l); c.stroke(); }
      c.fillStyle = '#4a3220'; c.beginPath(); c.moveTo(34, 111); c.quadraticCurveTo(28, 110, 25, 113); c.quadraticCurveTo(34, 108, 37, 100); c.fill();
      c.beginPath(); c.moveTo(50, 111); c.quadraticCurveTo(56, 110, 59, 113); c.quadraticCurveTo(50, 108, 47, 100); c.fill();
      if (v < 4) {
        c.fillStyle = 'rgba(8,30,18,.28)'; c.beginPath(); c.ellipse(42, 68, 34, 12, 0, 0, 7); c.fill();   // мягкая тень под кроной
        [[22, 64, 17], [62, 64, 18], [42, 56, 25], [30, 44, 18], [55, 44, 19], [42, 30, 21], [36, 18, 12]].forEach(b => blob(c, b[0], b[1], b[2], p[0], p[2], p[1]));
        c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 1.2; for (let k = 0; k < 14; k++) { const x = 18 + U.hash(k, v, 41) * 48, y = 20 + U.hash(k, v, 42) * 40; c.beginPath(); c.arc(x, y, 3 + U.hash(k, v, 43) * 3, 3.6, 5.3); c.stroke(); }   // листва: дуги-штрихи
        c.fillStyle = 'rgba(255,255,255,.12)'; [[34, 24, 5], [50, 34, 4], [24, 52, 4]].forEach(b => { c.beginPath(); c.arc(b[0], b[1], b[2], 0, 7); c.fill(); });
      } else {
        [[66, 34, 26], [46, 30, 28], [24, 26, 30]].forEach((t, i) => {
          const cx = 42, top = 4 + i * 20, hw = t[2], hh = t[0] > 40 ? 38 : 34;
          const gg = c.createLinearGradient(cx - hw, 0, cx + hw, 0); gg.addColorStop(0, p[2]); gg.addColorStop(.45, p[0]); gg.addColorStop(1, p[1]);
          c.fillStyle = gg; c.beginPath(); c.moveTo(cx, top); c.quadraticCurveTo(cx + hw * .35, top + hh * .5, cx + hw, top + hh); c.quadraticCurveTo(cx, top + hh + 8, cx - hw, top + hh); c.quadraticCurveTo(cx - hw * .35, top + hh * .5, cx, top); c.fill();
        });
      }
    }));
    // --- Палатки ---
    SPR.tent = ['#d9663a', '#3f8fb5', '#e0b43a', '#7a5ab0', '#4aa070', '#c24a6a'].map(col => mk(104, 84, 52, 78, c => {
      shadow(c, 52, 76, 46, 7);
      const g = c.createLinearGradient(0, 8, 0, 76); g.addColorStop(0, U.shade(col, .3)); g.addColorStop(1, U.shade(col, -.25));
      c.fillStyle = g; c.beginPath(); c.moveTo(6, 74); c.quadraticCurveTo(26, 40, 52, 6); c.quadraticCurveTo(78, 40, 98, 74); c.quadraticCurveTo(52, 84, 6, 74); c.fill();
      c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.moveTo(52, 6); c.quadraticCurveTo(36, 36, 16, 70); c.quadraticCurveTo(40, 40, 52, 6); c.fill();
      c.fillStyle = '#20161a'; c.beginPath(); c.moveTo(40, 77); c.quadraticCurveTo(46, 50, 52, 34); c.quadraticCurveTo(58, 50, 64, 77); c.quadraticCurveTo(52, 80, 40, 77); c.fill();
      c.strokeStyle = U.shade(col, -.4); c.lineWidth = 1.6; c.beginPath(); c.moveTo(52, 34); c.lineTo(40, 77); c.moveTo(52, 34); c.lineTo(64, 77); c.stroke();
      c.strokeStyle = 'rgba(240,230,200,.55)'; c.lineWidth = 1; [[10, 74, 2, 80], [94, 74, 102, 80]].forEach(l => { c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(l[2], l[3]); c.stroke(); });
    }));
    // --- Столовая ---
    SPR.canteen = [mk(304, 200, 152, 192, c => {
      shadow(c, 152, 188, 144, 10, .3);
      c.fillStyle = '#6a4a3a'; rr(c, 222, 0, 16, 30, 3); c.fill(); c.fillStyle = '#4a3226'; rr(c, 219, 0, 22, 6, 2); c.fill();   // дымоход
      const wall = c.createLinearGradient(0, 80, 0, 190); wall.addColorStop(0, '#c99a62'); wall.addColorStop(1, '#8a5c34');
      c.fillStyle = wall; rr(c, 12, 78, 280, 110, 10); c.fill();
      c.strokeStyle = 'rgba(60,30,10,.25)'; c.lineWidth = 1.5; for (let y = 92; y < 188; y += 14) { c.beginPath(); c.moveTo(14, y); c.lineTo(290, y); c.stroke(); }
      const roof = c.createLinearGradient(0, 8, 0, 86); roof.addColorStop(0, '#c4583a'); roof.addColorStop(1, '#7c2f26');
      c.fillStyle = roof; c.beginPath(); c.moveTo(0, 88); c.quadraticCurveTo(10, 40, 70, 14); c.lineTo(234, 14); c.quadraticCurveTo(294, 40, 304, 88); c.quadraticCurveTo(152, 98, 0, 88); c.fill();
      c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.moveTo(20, 80); c.quadraticCurveTo(30, 46, 80, 22); c.lineTo(224, 22); c.quadraticCurveTo(160, 40, 20, 80); c.fill();
      [[38, 100], [206, 100]].forEach(w => { const g = c.createLinearGradient(0, w[1], 0, w[1] + 46); g.addColorStop(0, '#ffe9a8'); g.addColorStop(1, '#f2b24a'); c.fillStyle = g; rr(c, w[0], w[1], 62, 46, 8); c.fill(); c.strokeStyle = '#5a3a20'; c.lineWidth = 4; c.stroke(); c.beginPath(); c.moveTo(w[0] + 31, w[1]); c.lineTo(w[0] + 31, w[1] + 46); c.moveTo(w[0], w[1] + 23); c.lineTo(w[0] + 62, w[1] + 23); c.lineWidth = 2.5; c.stroke(); });
      c.fillStyle = '#4a2c18'; rr(c, 128, 112, 48, 76, 8); c.fill(); c.fillStyle = '#f2b24a'; c.beginPath(); c.arc(166, 152, 2.6, 0, 7); c.fill();
      c.fillStyle = '#6a4224'; rr(c, 116, 184, 72, 8, 3); c.fill();
      c.fillStyle = '#f4e6c4'; rr(c, 118, 84, 68, 22, 6); c.fill(); c.strokeStyle = '#7c2f26'; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#7c2f26'; c.beginPath(); c.arc(138, 95, 5, 0, 7); c.fill(); c.fillRect(146, 93, 30, 3); c.fillRect(146, 98, 22, 3);
    })];
    // --- Сторожка ---
    SPR.lodge = [mk(196, 184, 98, 176, c => {
      shadow(c, 98, 172, 90, 9, .32);
      c.fillStyle = '#5a5a5e'; rr(c, 142, 2, 14, 34, 3); c.fill(); c.fillStyle = '#3e3e44'; rr(c, 139, 2, 20, 6, 2); c.fill();   // дымоход
      const wall = c.createLinearGradient(0, 70, 0, 172); wall.addColorStop(0, '#6a5036'); wall.addColorStop(1, '#3e2c1c');
      c.fillStyle = wall; rr(c, 12, 70, 172, 102, 8); c.fill();
      c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 1.4; for (let y = 84; y < 172; y += 12) { c.beginPath(); c.moveTo(14, y); c.lineTo(182, y); c.stroke(); }
      const roof = c.createLinearGradient(0, 8, 0, 80); roof.addColorStop(0, '#5a6a44'); roof.addColorStop(1, '#2f3a26');
      c.fillStyle = roof; c.beginPath(); c.moveTo(0, 84); c.quadraticCurveTo(14, 30, 70, 10); c.lineTo(126, 10); c.quadraticCurveTo(182, 30, 196, 84); c.quadraticCurveTo(98, 94, 0, 84); c.fill();
      c.fillStyle = 'rgba(160,200,110,.25)'; [[40, 40, 14], [110, 26, 10], [150, 52, 12]].forEach(m => { c.beginPath(); c.arc(m[0], m[1], m[2], 0, 7); c.fill(); });
      c.fillStyle = '#1c130c'; rr(c, 76, 108, 44, 64, 6); c.fill(); c.fillStyle = '#9a8a60'; c.beginPath(); c.arc(112, 140, 2.4, 0, 7); c.fill();
      const wg = c.createLinearGradient(0, 94, 0, 128); wg.addColorStop(0, '#d7b66a'); wg.addColorStop(1, '#8a6a30');
      c.fillStyle = wg; rr(c, 24, 94, 34, 30, 5); c.fill(); c.strokeStyle = '#2a1c10'; c.lineWidth = 3; c.stroke();
      c.beginPath(); c.moveTo(41, 94); c.lineTo(41, 124); c.stroke();
    })];
    // --- Радиовышка ---
    SPR.tower = [mk(104, 244, 52, 236, c => {
      shadow(c, 52, 230, 34, 7, .3);
      c.strokeStyle = '#6e7480'; c.lineWidth = 5;
      c.beginPath(); c.moveTo(18, 232); c.lineTo(40, 40); c.moveTo(86, 232); c.lineTo(64, 40); c.stroke();
      c.lineWidth = 2.4; c.strokeStyle = '#8b92a0';
      for (let i = 0; i < 7; i++) { const y1 = 60 + i * 26, y2 = y1 + 26, k1 = (y1 - 40) / 192, k2 = (y2 - 40) / 192; const l1 = 40 - 22 * k1, r1 = 64 + 22 * k1, l2 = 40 - 22 * k2, r2 = 64 + 22 * k2; c.beginPath(); c.moveTo(l1, y1); c.lineTo(r2, y2); c.moveTo(r1, y1); c.lineTo(l2, y2); c.moveTo(l2, y2); c.lineTo(r2, y2); c.stroke(); }
      const g = c.createLinearGradient(0, 28, 0, 56); g.addColorStop(0, '#9aa2b0'); g.addColorStop(1, '#5a606c');
      c.fillStyle = g; rr(c, 32, 30, 40, 26, 6); c.fill(); c.fillStyle = '#243044'; rr(c, 38, 36, 28, 10, 3); c.fill();
      c.strokeStyle = '#aab0bc'; c.lineWidth = 3; c.beginPath(); c.moveTo(52, 30); c.lineTo(52, 6); c.moveTo(44, 16); c.lineTo(60, 16); c.stroke();
    })];
    // --- Фонарный столб, доска, брёвна, кусты, камни, основа костра ---
    SPR.lamp = [mk(30, 80, 15, 76, c => {
      shadow(c, 15, 75, 9, 3, .3); c.fillStyle = '#3a2a1e'; rr(c, 12.5, 14, 5, 62, 2.5); c.fill();
      c.fillStyle = '#26201c'; rr(c, 6, 4, 18, 14, 5); c.fill();
      const g = c.createRadialGradient(15, 11, 1, 15, 11, 9); g.addColorStop(0, '#fff6c8'); g.addColorStop(1, '#f2a842'); c.fillStyle = g; rr(c, 8.5, 6, 13, 10, 4); c.fill();
    })];
    SPR.board = [mk(58, 66, 29, 62, c => {
      shadow(c, 29, 61, 22, 4, .3); c.fillStyle = '#4a3220'; c.fillRect(12, 30, 5, 32); c.fillRect(41, 30, 5, 32);
      const g = c.createLinearGradient(0, 6, 0, 40); g.addColorStop(0, '#b08450'); g.addColorStop(1, '#7a5430'); c.fillStyle = g; rr(c, 4, 6, 50, 36, 6); c.fill(); c.strokeStyle = '#4a3220'; c.lineWidth = 3; c.stroke();
      [['#f4e6c4', 10, 12], ['#cfe6f0', 30, 14], ['#f4d6c4', 18, 26]].forEach(n => { c.fillStyle = n[0]; rr(c, n[1], n[2], 16, 12, 2); c.fill(); });
    })];
    SPR.log = [0, 1, 2].map(() => mk(74, 30, 37, 24, c => {
      shadow(c, 37, 24, 32, 4, .3); const g = c.createLinearGradient(0, 8, 0, 24); g.addColorStop(0, '#9a6e40'); g.addColorStop(1, '#5a3a20');
      c.fillStyle = g; rr(c, 4, 8, 66, 16, 8); c.fill(); c.fillStyle = '#d8b078'; c.beginPath(); c.ellipse(68, 16, 3.5, 7.5, 0, 0, 7); c.fill();
    }));
    SPR.bush = [['#2f8f58', '#6fd08e'], ['#4c9a3f', '#92cf5a'], ['#2c7d7a', '#5fc4b6']].map(p => mk(48, 36, 24, 32, c => {
      shadow(c, 24, 31, 18, 4, .25); [[24, 20, 13], [13, 24, 10], [35, 24, 10]].forEach(b => blob(c, b[0], b[1], b[2], p[0], p[1], U.shade(p[0], -.35)));
    }));
    SPR.rock = [0, 1, 2].map(v => mk(38, 28, 19, 24, c => {
      shadow(c, 19, 23, 15, 3.5, .25); const g = c.createLinearGradient(0, 4, 0, 24); g.addColorStop(0, '#a8aab0'); g.addColorStop(1, '#5a5c66');
      c.fillStyle = g; c.beginPath(); c.moveTo(4, 23); c.quadraticCurveTo(2 + v * 2, 8, 14, 5); c.quadraticCurveTo(28, 2, 33, 14); c.quadraticCurveTo(36, 22, 31, 24); c.closePath(); c.fill();
    }));
    SPR.fire = [mk(80, 44, 40, 34, c => { // камни-кольцо и поленья костра
      shadow(c, 40, 32, 30, 8, .3);
      for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28, x = 40 + Math.cos(a) * 26, y = 26 + Math.sin(a) * 8; blob(c, x, y, 5.5, '#8a8c94', '#c6c8d0', '#4a4c56'); }
      c.fillStyle = '#4a2c18'; c.save(); c.translate(40, 26); c.rotate(.5); rr(c, -22, -3.5, 44, 7, 3.5); c.fill(); c.rotate(-1); rr(c, -22, -3.5, 44, 7, 3.5); c.fill(); c.restore();
    })];
  }

  const R = G.R = {
    cv: null, c: null, W: 0, H: 0, dpr: 1, cs: 2, t: 0, cam: { x: 0, y: 0 }, chunks: new Map(), parts: [], list: [],
    lightCv: null, lightC: null, stars: null,

    init() {
      this.cv = document.getElementById('game'); this.c = this.cv.getContext('2d');
      this.lightCv = document.createElement('canvas'); this.lightC = this.lightCv.getContext('2d');
      const r = U.rng(77); this.stars = Array.from({ length: 160 }, () => ({ x: r(), y: r() * 0.62, r: 0.5 + r() * 1.4, p: r() * 6.28 }));
      buildSprites(); this.resize(); addEventListener('resize', () => this.resize());
    },
    resize() {
      const d = this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.W = innerWidth; this.H = innerHeight;
      [this.cv, this.lightCv].forEach(cv => { cv.width = this.W * d; cv.height = this.H * d; });
      this.cv.style.width = this.W + 'px'; this.cv.style.height = this.H + 'px';
      this.cs = Math.min(2.5, C.ZOOM * d); this.chunks.clear();
      this.c.imageSmoothingEnabled = true; this.c.imageSmoothingQuality = 'high';
    },
    snapCam() { this.cam.x = G.Player.x - this.W / C.ZOOM / 2; this.cam.y = G.Player.y - this.H / C.ZOOM / 2; this.clampCam(); },
    clampCam() {
      const vw = this.W / C.ZOOM, vh = this.H / C.ZOOM, ww = C.MW * TS, wh = C.MH * TS;
      this.cam.x = vw >= ww ? (ww - vw) / 2 : U.clamp(this.cam.x, 0, ww - vw);
      this.cam.y = vh >= wh ? (wh - vh) / 2 : U.clamp(this.cam.y, 0, wh - vh);
    },
    tod() { // интерполированная тонировка
      const h = G.Game.hour(); let i = 0; while (i < TOD.length - 2 && h >= TOD[i + 1][0]) i++;
      const a = TOD[i], b = TOD[i + 1], k = U.clamp((h - a[0]) / (b[0] - a[0]), 0, 1);
      return [0, 1, 2, 3, 4].map(n => n === 0 ? h : U.lerp(a[n], b[n], k));
    },

    // ---------- Земля (кэшируется чанками) ----------
    chunk(cx, cy) {
      const key = cx + ',' + cy; let cv = this.chunks.get(key);
      if (cv) { this.chunks.delete(key); this.chunks.set(key, cv); return cv; }
      cv = document.createElement('canvas'); cv.width = cv.height = Math.ceil(CH * this.cs);
      const c = cv.getContext('2d'); c.scale(this.cs, this.cs); c.translate(-cx * CH, -cy * CH); c.lineJoin = 'round'; c.lineCap = 'round';
      this.paintGround(c, cx * CH, cy * CH);
      this.chunks.set(key, cv);
      if (this.chunks.size > 36) this.chunks.delete(this.chunks.keys().next().value);
      return cv;
    },
    paintGround(c, x0, y0) {
      const W = G.World;
      c.fillStyle = '#3d7a44'; c.fillRect(x0 - 2, y0 - 2, CH + 4, CH + 4);
      for (let gy = Math.floor((y0 - 64) / 64); gy <= Math.ceil((y0 + CH + 64) / 64); gy++) for (let gx = Math.floor((x0 - 64) / 64); gx <= Math.ceil((x0 + CH + 64) / 64); gx++) {
        const h = U.hash(gx, gy, 1), r = 26 + h * 44, x = gx * 64 + U.hash(gx, gy, 2) * 64, y = gy * 64 + U.hash(gx, gy, 3) * 64;
        const g = c.createRadialGradient(x, y, 0, x, y, r); const col = U.hash(gx, gy, 4) < .5 ? '110,176,92' : '28,78,50';
        g.addColorStop(0, `rgba(${col},.34)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
      }
      const tx0 = Math.floor(x0 / TS) - 1, ty0 = Math.floor(y0 / TS) - 1, tx1 = tx0 + CH / TS + 2, ty1 = ty0 + CH / TS + 2;
      // песчаный берег озера: два слоя обводки
      c.strokeStyle = '#c8b27a'; c.lineWidth = 64; c.stroke(W.lake.path);
      c.strokeStyle = '#a89462'; c.lineWidth = 40; c.stroke(W.lake.path);
      // тропы — сглаженные «кляксы» с тёмной каймой
      for (let pass = 0; pass < 2; pass++) for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
        if (W.tile(tx, ty) !== T.PATH) continue;
        const x = (tx + .5) * TS, y = (ty + .5) * TS;
        if (pass === 0) { c.fillStyle = '#8a7448'; c.beginPath(); c.arc(x, y, 23, 0, 7); c.fill(); }
        else { const g = c.createRadialGradient(x - 4, y - 4, 2, x, y, 20.5); g.addColorStop(0, '#c4a974'); g.addColorStop(1, '#b09462'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 20.5, 0, 7); c.fill(); }
      }
      // камешки и мелкая галька на тропах (мягкие эллипсы)
      for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
        if (W.tile(tx, ty) !== T.PATH) continue;
        for (let k = 0; k < 3; k++) { const hh = U.hash(tx, ty, 60 + k); if (hh < .55) continue; const x = (tx + U.hash(tx, ty, 70 + k)) * TS, y = (ty + U.hash(tx, ty, 80 + k)) * TS, rr_ = 1.2 + hh * 2; c.fillStyle = 'rgba(70,56,36,.35)'; c.beginPath(); c.ellipse(x + 1, y + 1, rr_ + .5, rr_ * .7, 0, 0, 7); c.fill(); c.fillStyle = k % 2 ? 'rgba(220,205,170,.85)' : 'rgba(150,140,125,.9)'; c.beginPath(); c.ellipse(x, y, rr_, rr_ * .7, 0, 0, 7); c.fill(); }
      }
      // травинки, цветы, камешки
      for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
        const v = W.tile(tx, ty); if (v === T.PATH || v === T.WATER || v === T.WOOD) continue;
        const h = U.hash(tx, ty, 9), x = (tx + U.hash(tx, ty, 10)) * TS, y = (ty + U.hash(tx, ty, 11)) * TS;
        if (h < .45) { c.strokeStyle = 'rgba(150,210,110,.55)'; c.lineWidth = 1.3; c.beginPath(); for (let k = -1; k <= 1; k++) { c.moveTo(x + k * 3, y + 4); c.quadraticCurveTo(x + k * 4, y, x + k * 5, y - 5); } c.stroke(); }
        else if (h < .49) { const fc = ['#f4e46a', '#f0f0ff', '#ff9ab8', '#b8a0ff'][(U.hash(tx, ty, 12) * 4) | 0]; c.fillStyle = fc; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.26) * 2.4, y + Math.sin(k * 1.26) * 2.4, 1.6, 0, 7); c.fill(); } c.fillStyle = '#f2b24a'; c.beginPath(); c.arc(x, y, 1.3, 0, 7); c.fill(); }
      }
    },

    // ---------- Основной рендер мира ----------
    drawWorld(dt) {
      const c = this.c, Z = C.ZOOM, d = this.dpr, W = G.World, S = G.settings, reduce = S.reduceAnim;
      this.t += dt;
      const vw = this.W / Z, vh = this.H / Z, pl = G.Player;
      const k = 1 - Math.exp(-dt * 6);
      this.cam.x += (pl.x - vw / 2 - this.cam.x) * k; this.cam.y += (pl.y - 8 - vh / 2 - this.cam.y) * k; this.clampCam();
      const cam = this.cam, step = 1 / (d * Z);
      cam.x = Math.round(cam.x / step) * step; cam.y = Math.round(cam.y / step) * step;
      const x0 = cam.x, y0 = cam.y, x1 = cam.x + vw, y1 = cam.y + vh;
      c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#1c3a2a'; c.fillRect(0, 0, this.cv.width, this.cv.height);
      c.setTransform(d * Z, 0, 0, d * Z, -cam.x * d * Z, -cam.y * d * Z);
      c.lineJoin = 'round'; c.lineCap = 'round';
      // земля
      for (let cy = Math.max(0, Math.floor(y0 / CH)); cy <= Math.min(C.MH * TS / CH - 1, Math.floor(y1 / CH)); cy++)
        for (let cx = Math.max(0, Math.floor(x0 / CH)); cx <= Math.min(C.MW * TS / CH - 1, Math.floor(x1 / CH)); cx++)
          c.drawImage(this.chunk(cx, cy), cx * CH, cy * CH, CH + .6, CH + .6);
      this.drawWater(c, x0, y0, x1, y1);
      this.drawPlanks(c, x0, y0, x1, y1);
      // объекты + сущности, сортировка по Y
      const list = this.list; list.length = 0; const objs = W.objs;
      let lo = 0, hi = objs.length; while (lo < hi) { const m = (lo + hi) >> 1; if (objs[m].y < y0) lo = m + 1; else hi = m; }
      for (let i = lo; i < objs.length; i++) { const o = objs[i]; if (o.y > y1 + 250) break; if (o.x < x0 - 160 || o.x > x1 + 160) continue; list.push(o); }
      const ents = G.NPCs.list.concat([pl]);
      ents.forEach(e => { if (e.x > x0 - 60 && e.x < x1 + 60 && e.y > y0 - 60 && e.y < y1 + 120) list.push({ k: 'ent', y: e.y, e }); });
      list.sort((a, b) => a.y - b.y);
      for (let i = 0; i < list.length; i++) {
        const o = list[i];
        if (o.k === 'ent') { this.drawChar(c, o.e); continue; }
        if (o.k === 'fire') { this.drawFire(c, o.x, o.y - 6, 1, this.t); continue; }
        const arr = SPR[o.k]; if (!arr) continue;
        const s = arr[o.v % arr.length];
        if (o.k === 'tree' && !reduce) { c.save(); c.translate(o.x, o.y); c.rotate(Math.sin(this.t * 1.1 + o.ph) * .013); c.drawImage(s.cv, -s.fx, -s.fy, s.w, s.h); c.restore(); }
        else c.drawImage(s.cv, o.x - s.fx, o.y - s.fy, s.w, s.h);
        if (o.k === 'tower' && Math.floor(this.t * 1.4) % 2 === 0) { c.fillStyle = '#ff3b3b'; c.shadowColor = '#ff3b3b'; c.shadowBlur = 14; c.beginPath(); c.arc(o.x, o.y - 226, 3.4, 0, 7); c.fill(); c.shadowBlur = 0; }
      }
      this.drawPicks(c); this.drawMarkers(c);
      this.updateParticles(c, dt, x0, y0, x1, y1);
      // всплывающие тексты
      const fl = G.Game.floats;
      for (let i = fl.length - 1; i >= 0; i--) {
        const f = fl[i]; f.t += dt; if (f.t > 1.8) { fl.splice(i, 1); continue; }
        c.globalAlpha = Math.min(1, (1.8 - f.t) * 1.5); c.font = 'bold 18px system-ui,sans-serif'; c.textAlign = 'center';
        c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,.6)'; c.strokeText(f.text, f.x, f.y - f.t * 26); c.fillStyle = f.col; c.fillText(f.text, f.x, f.y - f.t * 26); c.globalAlpha = 1;
      }
      // экранные эффекты
      c.setTransform(d, 0, 0, d, 0, 0);
      if (!reduce) this.drawClouds(c);
      this.drawLight(c);
      if (!reduce) { this.drawFog(c); this.drawHaze(c); }
      this.drawVignette(c); this.drawArrow(c);
    },

    drawWater(c, x0, y0, x1, y1) {
      const L = G.World.lake, t = this.t, night = this.tod()[4] > .3;
      c.save(); c.clip(L.path);
      const g = c.createLinearGradient(0, (L.cy - L.ry) * TS, 0, (L.cy + L.ry) * TS); g.addColorStop(0, '#2a86a8'); g.addColorStop(.5, '#1b6384'); g.addColorStop(1, '#0f3f5e');
      c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0);
      const rg = c.createRadialGradient(L.cx * TS, L.cy * TS, 10, L.cx * TS, L.cy * TS, L.rx * TS); rg.addColorStop(0, 'rgba(8,30,50,.35)'); rg.addColorStop(1, 'rgba(8,30,50,0)'); c.fillStyle = rg; c.fillRect(x0, y0, x1 - x0, y1 - y0);
      c.lineWidth = 2;
      const ya = Math.max(y0, (L.cy - L.ry - 1) * TS), yb = Math.min(y1, (L.cy + L.ry + 1) * TS);
      for (let y = Math.floor(ya / 22) * 22; y < yb; y += 22) {
        c.strokeStyle = `rgba(255,255,255,${.07 + .05 * Math.sin(y * .1 + t)})`; c.beginPath();
        for (let x = Math.floor(x0 / 14) * 14; x <= x1 + 14; x += 14) { const yy = y + Math.sin(x * .03 + t * 1.2 + y * .2) * 3 + Math.sin(x * .07 - t) * 1.4; x === Math.floor(x0 / 14) * 14 ? c.moveTo(x, yy) : c.lineTo(x, yy); }
        c.stroke();
      }
      if (!G.settings.reduceAnim) for (let i = 0; i < 40; i++) { // блики
        const bx = (L.cx - L.rx) * TS + U.hash(i, 1, 5) * L.rx * 2 * TS, by = (L.cy - L.ry) * TS + U.hash(i, 2, 5) * L.ry * 2 * TS, a = Math.max(0, Math.sin(t * 1.6 + i * 2.3));
        if (bx < x0 || bx > x1 || by < y0 || by > y1) continue;
        c.fillStyle = `rgba(255,255,255,${a * .5})`; c.beginPath(); c.ellipse(bx, by, 5 * a + 1, 1.3, 0, 0, 7); c.fill();
      }
      if (night) { const mg = c.createLinearGradient(0, y0, 0, y1); mg.addColorStop(0, 'rgba(180,210,255,.12)'); mg.addColorStop(1, 'rgba(180,210,255,0)'); c.fillStyle = mg; c.fillRect(x0, y0, x1 - x0, y1 - y0); }
      c.restore();
      // пена у берега: две волнистые полосы с разной фазой
      c.lineCap = 'round'; c.strokeStyle = `rgba(255,255,255,${.35 + .15 * Math.sin(t * 1.3)})`; c.lineWidth = 3.5; c.setLineDash([22, 9]); c.lineDashOffset = -t * 7; c.stroke(L.path);
      c.strokeStyle = `rgba(235,248,255,${.22 + .12 * Math.sin(t * 1.3 + 2)})`; c.lineWidth = 7; c.setLineDash([4, 26]); c.lineDashOffset = t * 5; c.stroke(L.path); c.setLineDash([]);
    },
    drawPlanks(c, x0, y0, x1, y1) {
      const W = G.World, t = this.t;
      for (let ty = Math.max(0, Math.floor(y0 / TS)); ty <= Math.min(C.MH - 1, Math.floor(y1 / TS)); ty++) for (let tx = Math.max(0, Math.floor(x0 / TS)); tx <= Math.min(C.MW - 1, Math.floor(x1 / TS)); tx++) {
        if (W.tile(tx, ty) !== T.WOOD) continue;
        const x = tx * TS, y = ty * TS, horiz = tx < 47;
        c.fillStyle = 'rgba(0,0,0,.22)'; rr(c, x + 2, y + 6, TS, TS, 5); c.fill();
        const g = c.createLinearGradient(x, y, x, y + TS); g.addColorStop(0, '#b0834c'); g.addColorStop(1, '#7c5530');
        c.fillStyle = g; c.fillRect(x - .4, y - .4, TS + .8, TS + .8);
        c.strokeStyle = 'rgba(40,22,10,.45)'; c.lineWidth = 1.4; c.beginPath();
        if (horiz) { c.moveTo(x, y + 8); c.lineTo(x + TS, y + 8); c.moveTo(x, y + 16); c.lineTo(x + TS, y + 16); c.moveTo(x, y + 24); c.lineTo(x + TS, y + 24); c.moveTo(x + 16 + (ty % 2) * 6, y); c.lineTo(x + 16 + (ty % 2) * 6, y + TS); }
        else { c.moveTo(x + 8, y); c.lineTo(x + 8, y + TS); c.moveTo(x + 16, y); c.lineTo(x + 16, y + TS); c.moveTo(x + 24, y); c.lineTo(x + 24, y + TS); c.moveTo(x, y + 16 + (tx % 2) * 6); c.lineTo(x + TS, y + 16 + (tx % 2) * 6); }
        c.stroke();
        if (W.tile(tx, ty - 1) !== T.WOOD && W.tile(tx - 1, ty) !== T.WOOD || (horiz && tx === 46) || (!horiz && ty === 49)) { c.fillStyle = '#4a2c18'; c.beginPath(); c.arc(x + 4, y + 4, 2.4, 0, 7); c.fill(); }
      }
    },
    drawFire(c, x, y, s, t) {
      const spr = SPR.fire[0]; c.drawImage(spr.cv, x - spr.fx * s, y - spr.fy * s + 4 * s, spr.w * s, spr.h * s);
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        const dx = (i - 1.5) * 7 * s, h = (30 + Math.sin(t * 9 + i * 2.1) * 6 + Math.sin(t * 15 + i) * 3 - Math.abs(i - 1.5) * 6) * s, w = 9 * s, sw = Math.sin(t * 6 + i * 1.7) * 3 * s;
        const g = c.createLinearGradient(0, y, 0, y - h); g.addColorStop(0, 'rgba(255,90,20,.85)'); g.addColorStop(.5, 'rgba(255,170,40,.75)'); g.addColorStop(1, 'rgba(255,240,150,0)');
        c.fillStyle = g; c.beginPath(); c.moveTo(x + dx - w, y); c.bezierCurveTo(x + dx - w, y - h * .5, x + dx + sw - w * .3, y - h * .7, x + dx + sw, y - h); c.bezierCurveTo(x + dx + w * .4, y - h * .6, x + dx + w, y - h * .4, x + dx + w, y); c.closePath(); c.fill();
      }
      const gl = c.createRadialGradient(x, y - 10 * s, 2, x, y - 10 * s, 70 * s); gl.addColorStop(0, 'rgba(255,170,60,.35)'); gl.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = gl; c.beginPath(); c.arc(x, y - 10 * s, 70 * s, 0, 7); c.fill();
      c.restore();
    },

    // Персонаж: гладкий SVG-спрайт + покачивание и шаг
    drawChar(c, e) {
      const img = G.Char.image(e.app || G.custom, e.emo === 'neutral' ? '' : e.emo || ''), sc = e.scale || 1, w = 46 * sc, h = 64.4 * sc;
      shadow(c, e.x, e.y + 1, 13 * sc, 4.5 * sc, .3);
      if (!(img.complete && img.naturalWidth)) return;
      c.save(); c.translate(e.x, e.y);
      const mv = e.moving, ph = (e.anim || 0) * 11;
      c.translate(0, mv ? -Math.abs(Math.sin(ph)) * 3 : 0); c.rotate(mv ? Math.sin(ph) * .06 : 0);
      c.scale((e.dir < 0 ? -1 : 1) * (1 + (mv ? 0 : Math.sin(this.t * 2 + e.x) * .01)), 1 + (mv ? Math.sin(ph * 2) * .025 : Math.sin(this.t * 2 + e.x) * .014));
      c.drawImage(img, -w / 2, -h * 0.935, w, h); c.restore();
    },

    drawPicks(c) {
      G.Game.visiblePicks().forEach(p => {
        const x = p.x * TS, y = p.y * TS, b = Math.sin(this.t * 3 + x) * 2.5;
        const g = c.createRadialGradient(x, y - 6, 1, x, y - 6, 22); g.addColorStop(0, 'rgba(255,230,140,.8)'); g.addColorStop(1, 'rgba(255,200,80,0)');
        c.fillStyle = g; c.beginPath(); c.arc(x, y - 6, 22, 0, 7); c.fill();
        c.font = '18px system-ui,"Segoe UI Emoji",sans-serif'; c.textAlign = 'center'; c.fillText(C.ICON[p.item] || '✨', x, y - 4 + b);
        if (!G.settings.reduceAnim) { const a = this.t * 2 + x; c.fillStyle = 'rgba(255,245,190,.9)'; c.beginPath(); c.arc(x + Math.cos(a) * 14, y - 8 + Math.sin(a) * 8, 1.6, 0, 7); c.fill(); }
      });
      const n = G.Game.near; // кольцо подсветки ближайшей цели
      if (n && n.x != null) { c.strokeStyle = 'rgba(255,225,140,.85)'; c.lineWidth = 2; c.setLineDash([5, 5]); c.lineDashOffset = -this.t * 12; c.beginPath(); c.ellipse(n.x, n.y + 2, 16, 6, 0, 0, 7); c.stroke(); c.setLineDash([]); }
    },
    drawMarkers(c) { // ❗ ❓ ✅ над NPC и прыгающий маркер активной цели
      c.font = '20px system-ui,"Segoe UI Emoji",sans-serif'; c.textAlign = 'center';
      G.NPCs.list.forEach(n => { const m = G.Quests.npcMarker(n.id); if (m) c.fillText(m, n.x, n.y - 76 + Math.sin(this.t * 4 + n.x) * 3); });
      G.Quests.targets().forEach(t => { if (t.k === 'obj' && this.inView(t.x, t.y)) c.fillText(t.main ? '❗' : '❓', t.x, t.y - 46 + Math.sin(this.t * 4 + t.x) * 3); });   // маркеры над объектами и локациями
      const tg = G.Quests.primary();
      if (tg && this.inView(tg.x, tg.y)) { c.fillStyle = '#ffd36a'; c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 2; const y = tg.y - 90 + Math.sin(this.t * 4) * 5; c.beginPath(); c.moveTo(tg.x, y + 12); c.lineTo(tg.x - 9, y); c.lineTo(tg.x + 9, y); c.closePath(); c.stroke(); c.fill(); }
    },
    inView(x, y) { const cam = this.cam; return x > cam.x && x < cam.x + this.W / C.ZOOM && y > cam.y && y < cam.y + this.H / C.ZOOM; },
    drawArrow(c) { // стрелка-указатель к цели, если она за экраном
      const tg = G.Quests.primary(); if (!tg || this.inView(tg.x, tg.y)) return;
      const Z = C.ZOOM, px = (G.Player.x - this.cam.x) * Z, py = (G.Player.y - 30 - this.cam.y) * Z, a = Math.atan2(tg.y - G.Player.y, tg.x - G.Player.x);
      const r = 74 + Math.sin(this.t * 5) * 4; c.save(); c.translate(px + Math.cos(a) * r, py + Math.sin(a) * r); c.rotate(a);
      c.fillStyle = 'rgba(255,211,106,.95)'; c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(14, 0); c.lineTo(-8, -10); c.lineTo(-3, 0); c.lineTo(-8, 10); c.closePath(); c.stroke(); c.fill(); c.restore();
    },

    // ---------- Освещение ----------
    drawLight(c) {
      const td = this.tod(), a = td[4]; if (a < .01) return;
      const L = this.lightC, d = this.dpr, Z = C.ZOOM, cam = this.cam, cw = this.cv.width, ch = this.cv.height;
      L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = 'source-over'; L.clearRect(0, 0, cw, ch);
      L.fillStyle = `rgba(${td[1] | 0},${td[2] | 0},${td[3] | 0},${a})`; L.fillRect(0, 0, cw, ch);
      L.globalCompositeOperation = 'destination-out';
      const hole = (x, y, r, s) => { const sx = (x - cam.x) * Z * d, sy = (y - cam.y) * Z * d, rr_ = r * Z * d; if (sx < -rr_ || sy < -rr_ || sx > cw + rr_ || sy > ch + rr_) return; const g = L.createRadialGradient(sx, sy, rr_ * .05, sx, sy, rr_); g.addColorStop(0, `rgba(0,0,0,${s})`); g.addColorStop(1, 'rgba(0,0,0,0)'); L.fillStyle = g; L.beginPath(); L.arc(sx, sy, rr_, 0, 7); L.fill(); };
      const dark = a > .3, fl = 1 + Math.sin(this.t * 11) * .04 + Math.sin(this.t * 17) * .03;
      if (dark) hole(G.Player.x, G.Player.y - 20, 170, .8);
      G.World.lights.forEach(l => { if (l.k === 'beacon') return; hole(l.x, l.y, l.r * (l.k === 'fire' ? fl : 1), l.k === 'fire' ? .95 : .75); });
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(this.lightCv, 0, 0); c.setTransform(d, 0, 0, d, 0, 0);
      if (a > .12) { // тёплое аддитивное свечение костра и окон
        c.save(); c.globalCompositeOperation = 'lighter';
        G.World.lights.forEach(l => { if (l.k === 'beacon' || l.k === 'lamp' && !dark) return; const sx = (l.x - cam.x) * Z, sy = (l.y - cam.y) * Z, r = l.r * Z * .8 * (l.k === 'fire' ? fl : 1); const g = c.createRadialGradient(sx, sy, 0, sx, sy, r); const k = l.k === 'fire' ? .3 : .16; g.addColorStop(0, `rgba(255,170,70,${k * Math.min(1, a * 1.4)})`); g.addColorStop(1, 'rgba(255,130,40,0)'); c.fillStyle = g; c.beginPath(); c.arc(sx, sy, r, 0, 7); c.fill(); });
        c.restore();
      }
    },
    drawClouds(c) { // параллакс теней облаков (днём)
      const a = this.tod()[4]; if (a > .2) return; const Z = C.ZOOM;
      for (let i = 0; i < 6; i++) {
        const sp = 8 + i * 3, x = ((U.hash(i, 1, 3) * 2400 + this.t * sp - this.cam.x * .3) % 2400 + 2400) % 2400 - 400, y = ((U.hash(i, 2, 3) * 1400 - this.cam.y * .3) % 1400 + 1400) % 1400 - 200, r = 140 + U.hash(i, 3, 3) * 120;
        const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(10,30,30,.09)'); g.addColorStop(1, 'rgba(10,30,30,0)'); c.fillStyle = g; c.save(); c.translate(x, y); c.scale(1.6, 1); c.translate(-x, -y); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore();
      }
    },
    drawFog(c) { // туман на рассвете/ночью
      const h = G.Game.hour(), k = (h < 8 ? (8 - h) / 3 : 0) + (h > 21 || h < 5 ? .6 : 0); if (k <= 0) return;
      for (let i = 0; i < 5; i++) {
        const x = ((U.hash(i, 5, 3) * 1800 + this.t * (6 + i * 2) - this.cam.x * .5) % 1800 + 1800) % 1800 - 300, y = this.H * (.2 + i * .16);
        const g = c.createRadialGradient(x, y, 0, x, y, 280); g.addColorStop(0, `rgba(190,210,225,${.08 * Math.min(1, k)})`); g.addColorStop(1, 'rgba(190,210,225,0)'); c.fillStyle = g; c.save(); c.translate(x, y); c.scale(2.2, .7); c.translate(-x, -y); c.beginPath(); c.arc(x, y, 280, 0, 7); c.fill(); c.restore();
      }
    },
    drawHaze(c) { // атмосферная дымка у верхнего края: дальний план мягче и светлее
      const a = this.tod()[4], g = c.createLinearGradient(0, 0, 0, this.H * .38); const col = a > .3 ? '40,70,110' : '220,235,245';
      g.addColorStop(0, `rgba(${col},${a > .3 ? .16 : .13})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(0, 0, this.W, this.H * .38);
    },
    drawVignette(c) { const g = c.createRadialGradient(this.W / 2, this.H / 2, Math.min(this.W, this.H) * .45, this.W / 2, this.H / 2, Math.max(this.W, this.H) * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,10,20,.38)'); c.fillStyle = g; c.fillRect(0, 0, this.W, this.H); },

    // ---------- Частицы: листья, светлячки, искры ----------
    updateParticles(c, dt, x0, y0, x1, y1) {
      const P = this.parts, night = this.tod()[4] > .3;
      if (!G.settings.reduceAnim) {
        if (P.length < 90 && Math.random() < dt * 8) {
          if (night) P.push({ k: 'ff', x: x0 + Math.random() * (x1 - x0), y: y0 + Math.random() * (y1 - y0), vx: 0, vy: 0, l: 0, m: 6 + Math.random() * 5, ph: Math.random() * 6 });
          else P.push({ k: 'leaf', x: x0 + Math.random() * (x1 - x0), y: y0 - 10, vx: 10 + Math.random() * 14, vy: 14 + Math.random() * 12, l: 0, m: 14, ph: Math.random() * 6, col: ['#8cc75a', '#c4d45a', '#e0a040'][(Math.random() * 3) | 0] });
        }
        // дым из труб столовой и сторожки (днём и ночью)
        if (Math.random() < dt * 5) { [[32.5 * TS + 77, 19 * TS - 192], [11.5 * TS + 52, 49 * TS - 174]].forEach(ch => { if (this.inView(ch[0], ch[1])) P.push({ k: 'smoke', x: ch[0], y: ch[1], vx: 6 + Math.random() * 6, vy: -16 - Math.random() * 8, l: 0, m: 3 + Math.random() * 2 }); }); }
        // пылинки в лучах дневного света
        if (!night && P.length < 110 && Math.random() < dt * 4) P.push({ k: 'dust', x: x0 + Math.random() * (x1 - x0), y: y0 + Math.random() * (y1 - y0), vx: 0, vy: 0, l: 0, m: 5 + Math.random() * 4, ph: Math.random() * 6 });
        if (Math.random() < dt * 14) { const fx = 32.5 * TS, fy = 32.6 * TS; if (this.inView(fx, fy)) P.push({ k: 'sp', x: fx + (Math.random() - .5) * 14, y: fy - 8, vx: (Math.random() - .5) * 16, vy: -30 - Math.random() * 30, l: 0, m: 1 + Math.random() }); }
      }
      c.save();
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i]; p.l += dt; if (p.l > p.m || p.y > y1 + 40 || p.x > x1 + 60) { P.splice(i, 1); continue; }
        if (p.k === 'ff') { p.x += Math.sin(this.t * .8 + p.ph) * 12 * dt; p.y += Math.cos(this.t * .6 + p.ph) * 9 * dt; const a = Math.sin(p.l / p.m * Math.PI) * (.5 + .5 * Math.sin(this.t * 4 + p.ph)); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, 7); g.addColorStop(0, `rgba(220,255,120,${a})`); g.addColorStop(1, 'rgba(220,255,120,0)'); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, 7, 0, 7); c.fill(); }
        else if (p.k === 'smoke') { p.x += (p.vx + Math.sin(this.t + p.y * .05) * 5) * dt; p.y += p.vy * dt; const a = (1 - p.l / p.m) * .22, rad = 4 + p.l * 5; c.globalCompositeOperation = 'source-over'; const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad); g.addColorStop(0, `rgba(200,205,210,${a})`); g.addColorStop(1, 'rgba(200,205,210,0)'); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, rad, 0, 7); c.fill(); }
        else if (p.k === 'dust') { p.x += Math.sin(this.t * .5 + p.ph) * 5 * dt; p.y += Math.cos(this.t * .4 + p.ph) * 3 * dt - 1 * dt; const a = Math.sin(p.l / p.m * Math.PI) * .55; c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,244,210,${a})`; c.beginPath(); c.arc(p.x, p.y, 1.3, 0, 7); c.fill(); }
        else if (p.k === 'leaf') { p.x += (p.vx + Math.sin(this.t + p.ph) * 8) * dt; p.y += p.vy * dt; c.globalCompositeOperation = 'source-over'; c.fillStyle = p.col; c.globalAlpha = .75; c.beginPath(); c.ellipse(p.x, p.y, 3.4, 1.7, this.t * 2 + p.ph, 0, 7); c.fill(); c.globalAlpha = 1; }
        else { p.x += p.vx * dt; p.y += p.vy * dt; c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,${150 + (p.l / p.m * 80) | 0},60,${1 - p.l / p.m})`; c.beginPath(); c.arc(p.x, p.y, 1.5, 0, 7); c.fill(); }
      }
      c.restore();
    },

    // ---------- Мини-карта и полная карта ----------
    mapMarks(c, sc, big) {
      const mk_ = (x, y, col, r) => { c.fillStyle = col; c.beginPath(); c.arc(x * sc, y * sc, r, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1.5; c.stroke(); };
      G.NPCs.list.forEach(n => { mk_(n.x, n.y, '#ffd36a', big ? 5 : 3); if (big) { c.fillStyle = '#fff'; c.font = '11px system-ui'; c.textAlign = 'center'; c.fillText(G.I18n.npcName(n.id), n.x * sc, n.y * sc - 9); } });
      G.Quests.targets().forEach(t => { c.font = (big ? 18 : 12) + 'px system-ui,"Segoe UI Emoji"'; c.textAlign = 'center'; c.fillText(t.main ? '❗' : '❓', t.x * sc, t.y * sc - 2 + Math.sin(this.t * 4) * 2); });
      mk_(G.Player.x, G.Player.y, '#4de0ff', big ? 6 : 4);
    },
    drawMini(cv) {
      const c = cv.getContext('2d'), s = cv.width, sc = s / (C.MW * TS);
      c.clearRect(0, 0, s, s); c.save(); c.beginPath(); c.arc(s / 2, s / 2, s / 2 - 1, 0, 7); c.clip();
      c.drawImage(G.World.mini, 0, 0, s, s);
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.5; c.strokeRect(this.cam.x * sc, this.cam.y * sc, this.W / C.ZOOM * sc, this.H / C.ZOOM * sc);
      this.mapMarks(c, sc, false); c.restore();
    },
    drawFull(cv) {
      const c = cv.getContext('2d'), s = cv.width, sc = s / (C.MW * TS);
      c.clearRect(0, 0, s, s); c.drawImage(G.World.mini, 0, 0, s, s);
      c.font = 'bold 13px system-ui'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,.7)'; c.fillStyle = '#fff';
      Object.keys(C.LOC).forEach(k => { const l = C.LOC[k], nm = G.I18n.t('loc.' + k); c.strokeText(nm, l.x * TS * sc, l.y * TS * sc - 14); c.fillText(nm, l.x * TS * sc, l.y * TS * sc - 14); });
      this.mapMarks(c, sc, true);
    },

    // ---------- Анимированный фон главного меню ----------
    drawMenu(dt) {
      const c = this.c, d = this.dpr, W = this.W, H = this.H, t = this.t += dt;
      c.setTransform(d, 0, 0, d, 0, 0);
      let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#040a1c'); g.addColorStop(.55, '#0b2a4a'); g.addColorStop(1, '#0d3b46'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      this.stars.forEach(s => { c.fillStyle = `rgba(255,255,240,${.35 + .65 * Math.abs(Math.sin(t * .8 + s.p))})`; c.beginPath(); c.arc(s.x * W, s.y * H, s.r, 0, 7); c.fill(); });
      const mx = W * .78, my = H * .2; g = c.createRadialGradient(mx, my, 10, mx, my, 160); g.addColorStop(0, 'rgba(255,248,210,.5)'); g.addColorStop(1, 'rgba(255,248,210,0)'); c.fillStyle = g; c.beginPath(); c.arc(mx, my, 160, 0, 7); c.fill();
      c.fillStyle = '#fff6d0'; c.beginPath(); c.arc(mx, my, 34, 0, 7); c.fill();
      [['#0c2438', .58, 70, .004], ['#081a2b', .64, 50, .006]].forEach(h => { c.fillStyle = h[0]; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 12) c.lineTo(x, H * h[1] - Math.sin(x * h[3] + 1) * h[2] * .5 - Math.sin(x * h[3] * 2.3) * h[2] * .3); c.lineTo(W, H); c.fill(); });
      const wy = H * .68; g = c.createLinearGradient(0, wy, 0, H); g.addColorStop(0, '#0d3550'); g.addColorStop(1, '#06182a'); c.fillStyle = g; c.fillRect(0, wy, W, H - wy);
      for (let i = 0; i < 18; i++) { const y = wy + 6 + i * (H - wy) / 18; c.strokeStyle = `rgba(200,230,255,${.05 + .04 * Math.sin(t + i)})`; c.lineWidth = 1.5; c.beginPath(); for (let x = 0; x <= W; x += 16) { const yy = y + Math.sin(x * .02 + t * 1.3 + i) * 2.5; x ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke(); }
      for (let i = 0; i < 12; i++) { const y = wy + 8 + i * 14, w = 40 - i * 2 + Math.sin(t * 2 + i) * 8; c.fillStyle = `rgba(255,248,210,${.2 - i * .014})`; c.fillRect(mx - w / 2 + Math.sin(t + i) * 4, y, w, 3); }
      const pine = (x, y, h, col) => { c.fillStyle = col; for (let i = 0; i < 4; i++) { const ty = y - h + i * h * .22, hw = h * (.14 + i * .07); c.beginPath(); c.moveTo(x, ty); c.quadraticCurveTo(x + hw * .4, ty + h * .12, x + hw, ty + h * .26); c.quadraticCurveTo(x, ty + h * .32, x - hw, ty + h * .26); c.quadraticCurveTo(x - hw * .4, ty + h * .12, x, ty); c.fill(); } c.fillRect(x - 4, y - 8, 8, 14); };
      [[.04, .98, 380], [.12, 1.02, 300], [.2, .96, 230], [.9, 1, 360], [.97, .98, 420], [.82, 1.03, 260]].forEach(p => pine(W * p[0] + Math.sin(t * .6 + p[0] * 9) * 2, H * p[1], p[2] * Math.min(1, H / 800), '#03101a'));
      const fx = W * .62, fy = H * .86; this.drawFire(c, fx, fy, Math.min(2.2, H / 420), t);
      for (let i = 0; i < 30; i++) { const a = (t * .5 + i / 30) % 1; c.fillStyle = `rgba(255,${160 + i * 2},70,${1 - a})`; c.beginPath(); c.arc(fx + Math.sin(i * 7 + t) * 22 * a, fy - 20 - a * 160, 1.6, 0, 7); c.fill(); }
      for (let i = 0; i < 4; i++) { const x = ((t * (12 + i * 5) + i * 420) % (W + 700)) - 350, y = H * (.52 + i * .1); g = c.createRadialGradient(x, y, 0, x, y, 300); g.addColorStop(0, 'rgba(170,200,220,.12)'); g.addColorStop(1, 'rgba(170,200,220,0)'); c.fillStyle = g; c.save(); c.translate(x, y); c.scale(2.2, .55); c.translate(-x, -y); c.beginPath(); c.arc(x, y, 300, 0, 7); c.fill(); c.restore(); }
      this.drawVignette(c);
    }
  };
})();
