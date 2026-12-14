/* world.js — карта 64×64, тайлы, коллизии AABB, объекты, озеро, интерактивные точки, поиск пути */
G.World = {
  tiles: null, objs: [], inter: [], lights: [], lake: null, mini: null, protect: null,

  tile(x, y) { if (x < 0 || y < 0 || x >= G.C.MW || y >= G.C.MH) return G.C.T.TREE; return this.tiles[y * G.C.MW + x]; },
  solidT(x, y) { return !!G.C.SOLID[this.tile(x, y)]; },
  solidAt(px, py) { const T = G.C.TILE; return this.solidT(Math.floor(px / T), Math.floor(py / T)); },
  // Проверка AABB (центр x,y; полуразмеры hw,hh)
  hit(x, y, hw, hh) { return this.solidAt(x - hw, y - hh) || this.solidAt(x + hw, y - hh) || this.solidAt(x - hw, y + hh) || this.solidAt(x + hw, y + hh); },
  // Движение по осям раздельно — скольжение вдоль стен
  move(e, dx, dy, hw, hh) {
    if (!this.hit(e.x + dx, e.y, hw, hh)) e.x += dx;
    if (!this.hit(e.x, e.y + dy, hw, hh)) e.y += dy;
  },

  lakeR(th) { return 1 + 0.06 * Math.sin(3 * th + 1) + 0.04 * Math.sin(5 * th + 2); },
  inLake(tx, ty) {
    const L = this.lake, dx = (tx - L.cx) / L.rx, dy = (ty - L.cy) / L.ry;
    return Math.hypot(dx, dy) < this.lakeR(Math.atan2(dy, dx)) * 0.97;
  },

  build() {
    const C = G.C, T = C.T, MW = C.MW, MH = C.MH, TS = C.TILE, U = G.U;
    const tiles = this.tiles = new Uint8Array(MW * MH);
    const rnd = U.rng(20260713);
    this.objs = []; this.inter = []; this.lights = [];
    const set = (x, y, v) => { if (x >= 0 && y >= 0 && x < MW && y < MH) tiles[y * MW + x] = v; };
    const get = (x, y) => (x < 0 || y < 0 || x >= MW || y >= MH) ? T.TREE : tiles[y * MW + x];

    // --- Озеро: гладкий контур (Path2D) + тайлы воды ---
    const L = this.lake = { cx: 51, cy: 38, rx: 10, ry: 14 };
    const pts = [];
    for (let i = 0; i < 72; i++) {
      const th = i / 72 * Math.PI * 2, r = this.lakeR(th);
      pts.push({ x: (L.cx + L.rx * r * Math.cos(th)) * TS, y: (L.cy + L.ry * r * Math.sin(th)) * TS });
    }
    const p = new Path2D(), mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    let m0 = mid(pts[pts.length - 1], pts[0]); p.moveTo(m0.x, m0.y);
    for (let i = 0; i < pts.length; i++) { const m = mid(pts[i], pts[(i + 1) % pts.length]); p.quadraticCurveTo(pts[i].x, pts[i].y, m.x, m.y); }
    p.closePath(); L.path = p; L.pts = pts;
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (this.inLake(x + 0.5, y + 0.5)) set(x, y, T.WATER);

    // --- Пирс и причал (дерево поверх воды) ---
    for (let x = 38; x <= 46; x++) { set(x, 37, T.WOOD); set(x, 38, T.WOOD); }
    for (let y = 49; y <= 55; y++) { set(50, y, T.WOOD); set(51, y, T.WOOD); }

    // --- Тропы: толстые ломаные ---
    const carve = (pl, w) => {
      for (let i = 0; i < pl.length - 1; i++) {
        const a = pl[i], b = pl[i + 1], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2);
        for (let k = 0; k <= n; k++) {
          const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n;
          for (let dy = -w; dy <= w; dy++) for (let dx = -w; dx <= w; dx++) {
            if (Math.hypot(dx, dy) <= w) { const tx = Math.floor(x + dx), ty = Math.floor(y + dy); if (get(tx, ty) === T.GRASS) set(tx, ty, T.PATH); }
          }
        }
      }
    };
    // Площадь — диск
    for (let y = 26; y <= 40; y++) for (let x = 26; x <= 40; x++) if (Math.hypot(x + 0.5 - 32.5, y + 0.5 - 32.5) <= 5.2 && get(x, y) === T.GRASS) set(x, y, T.PATH);
    carve([[28, 33], [20, 33], [15, 33]], 1);
    carve([[32.5, 28], [32.5, 19.5]], 1);
    carve([[37, 33], [39, 37.5], [40, 38]], 1);
    carve([[28, 29], [22, 24], [17, 19], [13, 14], [9, 10]], 1);
    carve([[15, 38], [13, 43], [11.5, 49.5]], 1);
    carve([[36, 19], [44, 16], [50, 14.5], [53, 14.5]], 1);
    carve([[33, 38], [34, 48], [40, 55], [49, 55.5]], 1);
    // Расширим площадки у локаций
    Object.keys(C.LOC).forEach(k => { const l = C.LOC[k]; if (k !== 'plaza') carve([[l.x - 1.5, l.y], [l.x + 1.5, l.y]], 1); });

    // --- Здания и объекты (solid BLDG) ---
    const bld = (x0, y0, w, h) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) set(x, y, T.BLDG); };
    const obj = (k, x, y, v) => this.objs.push({ k, x, y, v: v || 0, ph: rnd() * 6.28 });
    bld(28, 14, 9, 5); obj('canteen', 32.5 * TS, 19 * TS - 2);
    bld(9, 44, 5, 5); obj('lodge', 11.5 * TS, 49 * TS - 2);
    bld(51, 11, 2, 2); obj('tower', 52 * TS, 13 * TS - 2);
    [[9, 29], [13, 29], [17, 29], [9, 36], [13, 36], [17, 36]].forEach((t, i) => { bld(t[0], t[1], 3, 2); obj('tent', (t[0] + 1.5) * TS, (t[1] + 2) * TS - 2, i); });
    set(32, 32, T.BLDG); obj('fire', 32.5 * TS, 33 * TS - 4);
    [[27, 29], [38, 29], [27, 37], [38, 37]].forEach(l => { set(l[0], l[1], T.BLDG); obj('lamp', (l[0] + 0.5) * TS, (l[1] + 1) * TS - 2); this.lights.push({ x: (l[0] + 0.5) * TS, y: (l[1] + 0.2) * TS, r: 120, k: 'lamp' }); });
    set(36, 30, T.BLDG); obj('board', 36.5 * TS, 31 * TS - 2);
    obj('log', 29.5 * TS, 33.5 * TS, 0); obj('log', 35.5 * TS, 33.5 * TS, 1); obj('log', 32.5 * TS, 36.3 * TS, 2);

    // --- Защита от деревьев: расширяем тропы/здания/воду/точки интереса ---
    const prot = this.protect = new Uint8Array(MW * MH);
    const mark = (cx, cy, r) => { for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) if (Math.hypot(dx, dy) <= r) { const x = Math.floor(cx) + dx, y = Math.floor(cy) + dy; if (x >= 0 && y >= 0 && x < MW && y < MH) prot[y * MW + x] = 1; } };
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      const v = tiles[y * MW + x];
      if (v === T.PATH || v === T.BLDG || v === T.WOOD) mark(x, y, 2);
      if (v === T.WATER) mark(x, y, 2.5);
    }
    Object.keys(C.LOC).forEach(k => mark(C.LOC[k].x, C.LOC[k].y, C.LOC[k].r - 1));
    C.PICKS.forEach(pk => mark(pk.x, pk.y, 1.8));

    // --- Интерактивные объекты (px) ---
    const I = (id, x, y, r) => this.inter.push({ id, x: x * TS, y: y * TS, r: r || 40 });
    I('fire', 32.5, 34.4, 38); I('bed', 14.5, 31.4, 38); I('board', 36.5, 31.6, 36); I('tower', 52, 13.7, 42);
    I('lodge_door', 11.5, 49.6, 40); I('pier_end', 46.3, 38, 46); I('canteen_door', 32.5, 19.6, 40);
    // Источники света
    this.lights.push({ x: 32.5 * TS, y: 32.8 * TS, r: 260, k: 'fire' });
    this.lights.push({ x: 30.5 * TS, y: 17.5 * TS, r: 90, k: 'window' }, { x: 34.5 * TS, y: 17.5 * TS, r: 90, k: 'window' });
    this.lights.push({ x: 11 * TS, y: 47 * TS, r: 70, k: 'lodge' }, { x: 52 * TS, y: 9.3 * TS, r: 60, k: 'beacon' });

    // --- Деревья ---
    const vn = (x, y) => { // сглаженный value-noise для «густоты леса»
      const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, s = t => t * t * (3 - 2 * t);
      const a = U.hash(xi, yi, 7), b = U.hash(xi + 1, yi, 7), c = U.hash(xi, yi + 1, 7), d = U.hash(xi + 1, yi + 1, 7);
      return U.lerp(U.lerp(a, b, s(xf)), U.lerp(c, d, s(xf)), s(yf));
    };
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      if (tiles[y * MW + x] !== T.GRASS) continue;
      const border = x < 3 || y < 3 || x >= MW - 3 || y >= MH - 3;
      if (!border && prot[y * MW + x]) continue;
      const dens = 0.06 + 0.42 * Math.pow(vn(x * 0.13, y * 0.13), 1.5) + (x < 22 && (y < 22 || y > 40) ? 0.16 : 0);
      if (border || rnd() < dens) { set(x, y, T.TREE); obj('tree', (x + 0.5) * TS + (rnd() - 0.5) * 6, (y + 1) * TS - 2, (rnd() * 6) | 0); }
    }
    // --- Декор (кусты/камни) ---
    for (let i = 0; i < 160; i++) {
      const x = 3 + ((rnd() * (MW - 6)) | 0), y = 3 + ((rnd() * (MH - 6)) | 0);
      if (get(x, y) !== T.GRASS) continue;
      obj(rnd() < 0.6 ? 'bush' : 'rock', (x + rnd()) * TS, (y + 0.9) * TS, (rnd() * 3) | 0);
    }
    this.objs.sort((a, b) => a.y - b.y);
    this.buildMini();
  },

  // Предрендер мини-карты (6 px на тайл)
  buildMini() {
    const C = G.C, T = C.T, S = 6, cv = document.createElement('canvas'); cv.width = C.MW * S; cv.height = C.MH * S;
    const c = cv.getContext('2d');
    c.fillStyle = '#3d7a44'; c.fillRect(0, 0, cv.width, cv.height);
    const col = { [T.PATH]: '#b59a68', [T.WOOD]: '#8a5a32', [T.BLDG]: '#7a5230' };
    for (let y = 0; y < C.MH; y++) for (let x = 0; x < C.MW; x++) {
      const v = this.tiles[y * C.MW + x];
      if (v === T.TREE) { c.fillStyle = '#245a38'; c.beginPath(); c.arc(x * S + S / 2, y * S + S / 2, S * 0.62, 0, 7); c.fill(); }
      else if (col[v]) { c.fillStyle = col[v]; c.fillRect(x * S, y * S, S, S); }
    }
    c.save(); c.scale(S / C.TILE, S / C.TILE); c.fillStyle = '#2a7fa6'; c.strokeStyle = '#d8c690'; c.lineWidth = 14; c.stroke(this.lake.path); c.fill(this.lake.path); c.restore();
    c.fillStyle = '#8a5a32'; [[38, 37], [50, 49]].forEach(() => 0);
    for (let y = 0; y < C.MH; y++) for (let x = 0; x < C.MW; x++) if (this.tiles[y * C.MW + x] === T.WOOD) { c.fillStyle = '#8a5a32'; c.fillRect(x * S, y * S, S, S); }
    this.mini = cv;
  },

  // BFS по проходимым тайлам: возвращает массив точек (px)
  nearestWalk(x, y) {
    x = G.U.clamp(x, 0, G.C.MW - 1); y = G.U.clamp(y, 0, G.C.MH - 1);
    if (!this.solidT(x, y)) return [x, y];
    for (let r = 1; r < 9; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      if (!this.solidT(x + dx, y + dy) && x + dx >= 0 && y + dy >= 0 && x + dx < G.C.MW && y + dy < G.C.MH) return [x + dx, y + dy];
    }
    return [x, y];
  },
  findPath(sx, sy, tx, ty) {
    const MW = G.C.MW, TS = G.C.TILE;
    const s = this.nearestWalk(Math.floor(sx), Math.floor(sy)), g = this.nearestWalk(Math.floor(tx), Math.floor(ty));
    const start = s[1] * MW + s[0], goal = g[1] * MW + g[0];
    const prev = new Int32Array(MW * G.C.MH).fill(-2), q = new Int32Array(MW * G.C.MH);
    let qh = 0, qt = 0; q[qt++] = start; prev[start] = -1;
    while (qh < qt) {
      const cur = q[qh++]; if (cur === goal) break;
      const cx = cur % MW, cy = (cur / MW) | 0;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => {
        const nx = cx + d[0], ny = cy + d[1];
        if (nx < 0 || ny < 0 || nx >= MW || ny >= G.C.MH || this.solidT(nx, ny)) return;
        const ni = ny * MW + nx; if (prev[ni] !== -2) return;
        prev[ni] = cur; q[qt++] = ni;
      });
    }
    if (prev[goal] === -2) return [];
    const path = []; for (let c = goal; c !== -1; c = prev[c]) path.push({ x: (c % MW + 0.5) * TS, y: (((c / MW) | 0) + 0.5) * TS });
    return path.reverse();
  }
};
