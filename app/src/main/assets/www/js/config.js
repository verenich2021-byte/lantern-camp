/* config.js — константы, баланс, палитры, утилиты */
window.G = window.G || {};
G.lang = {};
G.ln = (w, e, t, b) => ({ w, e, t, b });   // строка диалога: говорящий, эмоция, текст, ветка
G.ch = (...c) => ({ c });                  // блок выбора: {t,r,rel,f,say,fn,echo}
G.If = (cond, then, els) => ({ if: cond, then: then || [], els: els || [] }); // ветвление по условию

G.C = {
  TILE: 32, MW: 64, MH: 64, ZOOM: 1.5,
  SEC_PER_HOUR: 30, START_T: 8, LAST_DAY: 7,
  PLAYER_SPEED: 128, NPC_SPEED: 68, AUTOSAVE_SEC: 60,
  T: { GRASS: 0, PATH: 1, WATER: 2, TREE: 3, SAND: 4, WOOD: 5, BLDG: 6 },
  SOLID: { 2: 1, 3: 1, 6: 1 },
  DIFF: { easy: 1.5, normal: 1, hard: 0.6 },
  TEXT_CPS: [18, 36, 70, 0],   // символов/сек: медленно, нормально, быстро, мгновенно
  // Точки локаций (в тайлах) и радиус «посещения»
  LOC: {
    plaza:   { x: 32.5, y: 36.5, r: 6 },
    tents:   { x: 15.5, y: 33.5, r: 6 },
    canteen: { x: 32.5, y: 21,   r: 4 },
    pier:    { x: 43,   y: 38,   r: 3.5 },
    trail:   { x: 14,   y: 14,   r: 5 },
    lodge:   { x: 11.5, y: 51,   r: 4 },
    tower:   { x: 53,   y: 14.5, r: 4 },
    dock:    { x: 50.5, y: 53.5, r: 3.5 }
  },
  // Предметы, лежащие в мире (видны, когда активен нужный этап квеста)
  PICKS: [
    { id: 'reel', item: 'reel', x: 54, y: 14 },
    { id: 'rusty_key', item: 'rusty_key', x: 16, y: 16 },
    { id: 'lantern', item: 'lantern', x: 51.5, y: 53.5 },
    { id: 'photo', item: 'photo', x: 38, y: 35 },
    { id: 'diary_page', item: 'diary_page', x: 27, y: 21 },
    { id: 'lost_cap', item: 'lost_cap', x: 38.5, y: 43 },
    { id: 'sketchbook', item: 'sketchbook', x: 22, y: 22.5 },
    { id: 'letter', item: 'letter', x: 21, y: 34.5 },
    { id: 'recipe', item: 'recipe', x: 34.5, y: 22 },
    { id: 'shard1', item: 'shard', x: 26, y: 40 }, { id: 'shard2', item: 'shard', x: 36, y: 45 }, { id: 'shard3', item: 'shard', x: 28, y: 53 },
    { id: 'note1', item: 'note', x: 40, y: 22 }, { id: 'note2', item: 'note', x: 45, y: 19 }, { id: 'note3', item: 'note', x: 58, y: 20 },
    { id: 'fw1', item: 'firewood', x: 30.5, y: 27.4 }, { id: 'fw2', item: 'firewood', x: 35.5, y: 27.6 }, { id: 'fw3', item: 'firewood', x: 26.5, y: 35.5 },
    { id: 'fl1', item: 'flower', x: 29, y: 23.5 }, { id: 'fl2', item: 'flower', x: 36.5, y: 24 }, { id: 'fl3', item: 'flower', x: 24, y: 29.5 },
    { id: 'br1', item: 'berries', x: 20.5, y: 22.5 }, { id: 'br2', item: 'berries', x: 15.5, y: 17.5 }, { id: 'br3', item: 'berries', x: 24.5, y: 26.5 },
    { id: 'fe1', item: 'feather', x: 43.5, y: 17.5 },
    { id: 'stone1', item: 'stone', x: 22, y: 44 }, { id: 'stone2', item: 'stone', x: 30, y: 50 }, { id: 'stone3', item: 'stone', x: 40, y: 56 }
  ],
  ICON: { reel: '📼', rusty_key: '🗝️', logbook: '📒', lantern: '🏮', photo: '🖼️', diary_page: '📄', lost_cap: '🧢', sketchbook: '🎨', letter: '✉️', recipe: '📜', shard: '🔹', note: '📝', stone: '🪨', firewood: '🪵', flower: '🌼', berries: '🫐', feather: '🪶', coin: '🪙', shell: '🐚' },
  // Палитры кастомизации
  SKIN: ['#ffe0c7', '#f7cfa9', '#eab88a', '#d79d6c', '#bb7d4f', '#97603a', '#6f4527', '#4a2c1a'],
  HAIR: ['#1b1510', '#3a2616', '#6a4425', '#a8702f', '#d9a441', '#c9c9c9', '#b4361f', '#e8e0c5', '#3b5fb0', '#8a4fc2'],
  EYE: ['#2b1b10', '#5a3a1a', '#2f6f4a', '#2b5fa8', '#5a7a8a', '#6b4a9a', '#8a8a8a', '#b0762a'],
  TOP: ['#e4572e', '#f3a712', '#8cb369', '#2e86ab', '#3d5a80', '#6a4c93', '#d8315b', '#f4f1de', '#2f3e46', '#ef8354'],
  BOT: ['#2b2d42', '#3d405b', '#4a6fa5', '#6b705c', '#7f5539', '#8d99ae', '#355070', '#a05a2c']
};

G.U = {
  clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
  lerp: (a, b, t) => a + (b - a) * t,
  dist: (a, b, c, d) => Math.hypot(c - a, d - b),
  pad: n => String(n).padStart(2, '0'),
  rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; },
  hash(x, y, s) { let h = (x * 374761393 + y * 668265263 + (s || 0) * 982451653) | 0; h = Math.imul(h ^ (h >> 13), 1274126177); return ((h ^ (h >> 16)) >>> 0) / 4294967296; },
  shade(hex, amt) { // amt −1..1: затемнить/осветлить
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const tg = amt < 0 ? 0 : 255, p = Math.abs(amt);
    r = Math.round(r + (tg - r) * p); g = Math.round(g + (tg - g) * p); b = Math.round(b + (tg - b) * p);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  },
  esc: s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
};
