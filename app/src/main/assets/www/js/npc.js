/* npc.js — 6 NPC: внешность, расписания, перемещение по BFS-пути, состояния, отношения */
G.NPCs = {
  // sched: [час_начала, час_конца, локация]; w — веса тонов [добрый, шутка, честный, любопытный, смелый, робкий]
  DEFS: {
    viktor: { age: 27, off: [0, 0], scale: 1.04, app: { body: 2, skin: 2, hair: 0, hairC: 1, eyes: 0, eyeC: 1, top: 3, topC: 8, bottom: 0, botC: 1, cap: false, glasses: false, phones: false, mouth: 1, brow: 1, eyeHl: 0 },
      sched: [[6, 9, 'plaza'], [9, 13, 'canteen'], [13, 17, 'plaza'], [17, 19, 'pier'], [19, 22, 'plaza'], [22, 30, 'tents']], w: [2, 0, 2, 1, -1, 1], fav: ['lake', 'mystery'], arc: 'p_viktor' },
    lena: { age: 16, off: [1.5, -1], scale: 0.96, app: { body: 0, skin: 1, hair: 1, hairC: 0, eyes: 1, eyeC: 3, top: 1, topC: 5, bottom: 2, botC: 6, cap: false, glasses: true, phones: false, mouth: 0, brow: 1, eyeHl: 1 },
      sched: [[6, 8, 'tents'], [8, 12, 'canteen'], [12, 14, 'plaza'], [14, 17, 'tower'], [17, 19, 'plaza'], [19, 22, 'pier'], [22, 30, 'tents']], w: [0, -1, 2, 2, -1, 1], fav: ['mystery', 'dreams'], arc: 'p_lena' },
    artem: { age: 15, off: [-1.5, 1], scale: 0.94, app: { body: 1, skin: 2, hair: 5, hairC: 4, eyes: 2, eyeC: 2, top: 0, topC: 1, bottom: 1, botC: 4, cap: true, glasses: false, phones: false, mouth: 1, brow: 2, eyeHl: 0 },
      sched: [[7, 10, 'plaza'], [10, 13, 'tents'], [13, 17, 'plaza'], [17, 20, 'canteen'], [20, 22, 'plaza'], [22, 31, 'tents']], w: [1, 2, 0, 1, 1, -1], fav: ['food', 'music'], arc: 'p_artem' },
    sonya: { age: 16, off: [1, 2], scale: 0.95, app: { body: 0, skin: 5, hair: 6, hairC: 9, eyes: 2, eyeC: 5, top: 2, topC: 7, bottom: 3, botC: 3, cap: false, glasses: false, phones: false, mouth: 0, brow: 0, eyeHl: 2 },
      sched: [[7, 10, 'tents'], [10, 14, 'trail'], [14, 17, 'pier'], [17, 19, 'canteen'], [19, 22, 'plaza'], [22, 31, 'tents']], w: [2, 0, 1, 2, -1, 1], fav: ['dreams', 'music'], arc: 'p_sonya' },
    kirill: { age: 17, off: [-2, -1], scale: 1.02, app: { body: 2, skin: 4, hair: 0, hairC: 0, eyes: 3, eyeC: 6, top: 4, topC: 0, bottom: 3, botC: 5, cap: false, glasses: false, phones: true, mouth: 2, brow: 2, eyeHl: 1 },
      sched: [[7, 12, 'trail'], [12, 14, 'canteen'], [14, 18, 'lodge'], [18, 21, 'plaza'], [21, 31, 'tents']], w: [0, 0, 2, -1, 2, -2], fav: ['weather', 'fears'], arc: 'p_kirill' },
    dasha: { age: 14, off: [2, 1], scale: 0.9, app: { body: 0, skin: 3, hair: 7, hairC: 6, eyes: 0, eyeC: 7, top: 0, topC: 9, bottom: 0, botC: 2, cap: false, glasses: false, phones: false, mouth: 1, brow: 0, eyeHl: 2 },
      sched: [[6, 14, 'canteen'], [14, 17, 'plaza'], [17, 20, 'canteen'], [20, 22, 'plaza'], [22, 30, 'tents']], w: [1, 2, 0, 2, 1, 0], fav: ['food', 'camp'], arc: 'p_dasha' }
  },
  ORDER: ['viktor', 'lena', 'artem', 'sonya', 'kirill', 'dasha'],
  list: [],

  get(id) { return this.list.find(n => n.id === id); },
  // Целевая локация NPC в данный момент
  locFor(id) {
    const g = G.Game, h = g.hour(), d = this.DEFS[id];
    if (id === 'viktor' && g.day() >= 7 && (h >= 20 || h < 5)) return 'pier';   // финал: Виктор ждёт на пирсе
    const hh = h < 6 ? h + 24 : h;
    for (const s of d.sched) if (hh >= s[0] && hh < s[1]) return s[2];
    return 'tents';
  },
  target(id, loc) {
    const l = G.C.LOC[loc], o = this.DEFS[id].off;
    return { x: l.x + o[0], y: l.y + o[1] };
  },
  reset() {
    this.list = this.ORDER.map(id => {
      const d = this.DEFS[id], n = { id, app: d.app, scale: d.scale, x: 0, y: 0, dir: 1, moving: false, anim: 0, emo: 'neutral', loc: null, path: [], talking: false };
      return n;
    });
    this.snap();
  },
  // Мгновенно расставить NPC по расписанию (старт/загрузка/сон)
  snap() {
    this.list.forEach(n => {
      n.loc = this.locFor(n.id); const t = this.target(n.id, n.loc), p = G.World.nearestWalk(Math.floor(t.x), Math.floor(t.y));
      n.x = (p[0] + 0.5) * G.C.TILE; n.y = (p[1] + 0.5) * G.C.TILE; n.path = []; n.moving = false;
    });
  },
  update(dt) {
    const TS = G.C.TILE;
    this.list.forEach(n => {
      if (n.talking) { n.moving = false; return; }
      const loc = this.locFor(n.id);
      if (loc !== n.loc) { // расписание сменилось — строим путь
        n.loc = loc; const t = this.target(n.id, loc);
        n.path = G.World.findPath(n.x / TS, n.y / TS, t.x, t.y);
      }
      if (n.path.length) {
        const p = n.path[0], dx = p.x - n.x, dy = p.y - n.y, dist = Math.hypot(dx, dy), st = G.C.NPC_SPEED * dt;
        if (dist <= st) { n.x = p.x; n.y = p.y; n.path.shift(); }
        else { n.x += dx / dist * st; n.y += dy / dist * st; if (Math.abs(dx) > 0.5) n.dir = dx < 0 ? -1 : 1; }
        n.moving = true; n.anim += dt;
      } else { n.moving = false; n.anim = 0; }
    });
  },
  animate(dt) { this.list.forEach(n => { if (n.moving) n.anim += dt; }); },
  // Повернуть NPC к игроку и остановить на время разговора
  faceTo(n, x) { n.dir = x < n.x ? -1 : 1; }
};
