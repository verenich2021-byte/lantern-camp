/* game.js — главный цикл, состояния игры, время, взаимодействие, сон, концовки, переходы */
G.Game = {
  mode: 'menu', prev: 'play', S: null, floats: [], near: null, last: 0, tAcc: 0, autoAcc: 0, lastDay: 1,
  picks: [], fps: 0, fpsN: 0, fpsT: 0, started: false, locKey: null,

  newState() {
    const rel = {}; G.NPCs.ORDER.forEach(k => rel[k] = 20);
    return { t: 0, px: 32.5 * G.C.TILE, py: 35.5 * G.C.TILE, rel, flags: {}, quests: {}, inv: {}, picked: {}, seen: {}, daily: {}, talks: {}, topicSeen: {}, ending: null };
  },
  hour() { return (8 + this.S.t) % 24; },
  day() { return 1 + Math.floor((8 + this.S.t - 6) / 24); },
  timeStr() { const h = this.hour(), H = Math.floor(h), M = Math.floor((h - H) * 6) * 10; return G.U.pad(H) + ':' + G.U.pad(M); },
  isNight() { const h = this.hour(); return h >= 20 || h < 5; },

  // ---------- Старт / загрузка ----------
  begin(data) {
    G.Dialogue.abort(); G.Voice.stop();
    this.S = data ? data.S : this.newState();
    if (data && data.custom) { G.custom = Object.assign(G.Char.defaults(), data.custom); G.Save.saveCustom(); G.Char.cache = {}; }   // миграция: новые поля кастомизации — дефолтами
    ['rel', 'flags', 'quests', 'inv', 'picked', 'seen', 'daily', 'talks', 'topicSeen'].forEach(k => { if (!this.S[k]) this.S[k] = {}; });
    G.NPCs.ORDER.forEach(k => { if (this.S.rel[k] == null) this.S.rel[k] = 20; });
    this.floats = []; G.Quests.init(); G.NPCs.reset();
    G.Player.x = this.S.px; G.Player.y = this.S.py; G.Player.moving = false;
    G.R.snapCam(); this.lastDay = this.day(); this.started = true; this.near = null;
    this.refreshPicks(); this.mode = 'play'; this.locKey = null;
    G.Quests.check(); this.refreshPicks();   // выдать стартовые квесты сразу (активная цель есть с первой секунды)
    G.UI.hideAll(); G.UI.showHud(true); G.UI.refreshAvatar(); G.Audio.ensure();
    this.updateMusic(true);
    if (!data) { this.dayStart(); this.runScene('intro'); }
  },
  newGame() { this.begin(null); },
  snapshot() { this.S.px = G.Player.x; this.S.py = G.Player.y; return JSON.parse(JSON.stringify(this.S)); },
  autosave() { if (this.started && this.S && !this.S.ending) G.Save.write('auto'); },
  toMenu() {
    G.Dialogue.abort(); G.Voice.stop(); this.started = false; this.mode = 'menu';
    G.UI.showHud(false); G.UI.hideAll(); G.UI.show('main'); G.Audio.resume(); G.Audio.play('menu');
  },

  // ---------- Пауза ----------
  openUI(name, p) {
    if (this.mode === 'menu' || this.mode === 'trans') return;
    if (this.mode !== 'ui') { this.prev = this.mode; this.mode = 'ui'; G.Audio.pause(); G.Voice.pause(); }
    G.UI.stack = []; G.UI.show(name, p);
  },
  resume() {
    if (this.mode !== 'ui') return;
    G.UI.hideAll(); this.mode = this.prev; G.Audio.resume(); G.Voice.resume();
  },
  togglePause() { if (this.mode === 'ui') G.UI.back(); else this.openUI('pause'); },

  // ---------- Сцены ----------
  runScene(id, cb, npcId) {
    const S = this.S; S.seen[id] = 1;
    const n = npcId ? G.NPCs.get(npcId) : null;
    if (n) { n.talking = true; G.NPCs.faceTo(n, G.Player.x); G.Player.dir = n.x < G.Player.x ? -1 : 1; }
    G.Voice.stop();
    G.Dialogue.play(G.I18n.scene(id), { npc: npcId, onEnd: () => { if (n) n.talking = false; if (cb) cb(); } });
  },

  // ---------- Отношения / предметы ----------
  addRel(npc, amt) {
    const S = this.S, df = G.C.DIFF[G.settings.difficulty] || 1;
    let v = amt > 0 ? amt * df : amt / df; v = Math.round(v); if (!v) v = amt > 0 ? 1 : -1;
    const old = S.rel[npc]; S.rel[npc] = G.U.clamp(old + v, 0, 100); const real = S.rel[npc] - old;
    if (!real) return;
    const n = G.NPCs.get(npc), x = n ? n.x : G.Player.x, y = n ? n.y - 60 : G.Player.y - 60;
    this.floats.push({ x, y, t: 0, text: real > 0 ? '+' + real + ' ♥' : real + ' 💔', col: real > 0 ? '#ff8fb0' : '#9fb4ff' });
    G.Audio.sfx(real > 0 ? 'rel_up' : 'rel_down'); G.UI.relPulse(real > 0);
  },
  addItem(it) { this.S.inv[it] = (this.S.inv[it] || 0) + 1; },
  hasItem(it) { return (this.S.inv[it] || 0) > 0; },
  refreshPicks() {
    const S = this.S, M = { reel: 'm2', rusty_key: 'm3', lantern: 'm4' }, out = [], Q = G.Quests;
    const need = {}; Q.actives().forEach(d => { const st = Q.cur(d.id); if (st && st.t === 'pickup') need[st.item] = 1; });
    G.C.PICKS.forEach(p => {
      if (S.picked[p.id]) return;
      const vis = M[p.item] ? (S.quests[M[p.item]].st !== 'locked' && !S.inv[p.item]) : !!need[p.item];
      if (vis) out.push(p);
    });
    this.picks = out;
  },
  visiblePicks() { return this.picks; },

  // ---------- Взаимодействие ----------
  findNear() {
    const P = G.Player, TS = G.C.TILE; let best = null;
    const cand = c => { if (!best || c.d < best.d) best = c; };
    G.NPCs.list.forEach(n => { const d = G.U.dist(P.x, P.y, n.x, n.y); if (d < 50) cand({ kind: 'npc', id: n.id, x: n.x, y: n.y, d }); });
    G.World.inter.forEach(i => { const d = G.U.dist(P.x, P.y, i.x, i.y); if (d < i.r) cand({ kind: 'obj', id: i.id, x: i.x, y: i.y, d: d - 8 }); });
    this.picks.forEach(p => { const d = G.U.dist(P.x, P.y, p.x * TS, p.y * TS); if (d < 34) cand({ kind: 'pick', id: p.id, pick: p, x: p.x * TS, y: p.y * TS, d: d - 12 }); });
    this.near = best;
  },
  interact() {
    if (this.mode !== 'play' || !this.near) return;
    const n = this.near, I = G.I18n; G.Audio.sfx('click');
    if (n.kind === 'npc') return G.Story.talkNpc(n.id);
    if (n.kind === 'pick') {
      const p = n.pick; this.S.picked[p.id] = 1; this.addItem(p.item); this.refreshPicks();
      G.Audio.sfx('pickup'); G.UI.toast('+ ' + I.t('items.' + p.item) + ' ' + (G.C.ICON[p.item] || ''));
      G.Quests.event('pickup', p.item); this.refreshPicks(); return;
    }
    const id = n.id, Q = G.Quests, m = Q.matchUse(id);
    if (m) {
      const st = m.st;
      if (st.hr && !Q.hrOk(st.hr)) return G.UI.toast(I.t('hint.time'));
      if (st.night && !this.isNight()) return this.runScene('hint_night');
      if (st.item && !this.hasItem(st.item)) return G.UI.toast(I.t('hint.need', { item: I.t('items.' + st.item) }));
      const fin = () => { if (st.give) this.addItem(st.give); Q.event('use', id); this.refreshPicks(); };
      if (st.scene) return this.runScene(st.scene, fin);
      if (id === 'fire') this.sitFire();
      return fin();
    }
    if (id === 'bed') return this.isNight() || this.hour() < 5 ? this.sleep() : this.runScene('hint_bed');
    if (id === 'fire') return this.sitFire();
    if (id === 'board') return this.runScene('board');
    this.runScene('look_' + id);
  },
  sitFire() {
    const arr = G.I18n.raw('scenes.fire_sit'); this.S.t += 0.5;
    G.NPCs.snap();
    G.Dialogue.play([G.ln('n', 'neutral', arr[Math.floor(Math.random() * arr.length)])], {});
  },
  sleep(forced) {
    if (this.mode === 'trans') return;
    const prev = this.day();
    if (prev >= 7) return this.startEnding();
    this.mode = 'trans';
    G.UI.fade(() => {
      this.S.t = prev * 24 + 7 - 8;   // следующее утро, 07:00
      G.NPCs.snap(); G.Player.x = 14.5 * G.C.TILE; G.Player.y = 31.8 * G.C.TILE; G.R.snapCam();
      G.Audio.sfx('sleep'); this.lastDay = this.day(); this.dayStart(); this.autosave(); this.refreshPicks();
    }, () => { this.mode = 'play'; if (forced) G.UI.toast(G.I18n.t('ui.passedOut')); });
  },
  dayStart() { G.UI.dayBanner(this.day()); },

  // ---------- Концовка ----------
  startEnding() {
    if (this.S.ending || this.mode === 'trans') return;
    const id = this.S.ending = G.Story.endingId(); this.mode = 'trans'; G.Voice.stop();
    G.UI.fade(() => {
      this.S.t = 6 * 24 + 23.8 - 8;   // день 7, ~23:50
      const TS = G.C.TILE, xs = [41, 42, 43, 44, 45, 40];
      G.NPCs.ORDER.forEach((k, i) => { const n = G.NPCs.get(k); n.x = xs[i] * TS + 16; n.y = (i % 2 ? 38 : 37) * TS + 16; n.path = []; n.dir = 1; n.talking = false; });
      G.Player.x = 39 * TS; G.Player.y = 37.5 * TS; G.Player.dir = 1; G.R.snapCam();
      G.Audio.play(id === 'good' || id === 'secret' ? 'ending_good' : 'ending_sad');
    }, () => {
      this.mode = 'play';
      G.Dialogue.play(G.I18n.scene('end_' + id), { npc: 'viktor', onEnd: () => {
        try { const e = JSON.parse(localStorage.getItem('lst_endings') || '[]'); if (!e.includes(id)) { e.push(id); localStorage.setItem('lst_endings', JSON.stringify(e)); } } catch (er) {}
        G.Audio.sfx(id === 'good' || id === 'secret' ? 'fanfare' : 'sad'); this.mode = 'ui'; G.UI.stack = []; G.UI.show('ending', { id });
      } });
    });
  },

  // ---------- Музыка по локации ----------
  updateMusic(force) {
    const P = G.Player, L = G.C.LOC; let best = 'plaza', bd = 1e9;
    Object.keys(L).forEach(k => { const d = G.U.dist(P.x, P.y, L[k].x * G.C.TILE, L[k].y * G.C.TILE) / L[k].r; if (d < bd) { bd = d; best = k; } });
    if (best !== this.locKey || force) { this.locKey = best; G.Audio.play(best); G.UI.setLoc(best); }
  },

  // ---------- Главный цикл ----------
  frame(ts) {
    requestAnimationFrame(t => G.Game.frame(t));
    const dt = Math.min(0.05, (ts - this.last) / 1000 || 0.016); this.last = ts;
    this.fpsN++; this.fpsT += dt; if (this.fpsT >= 0.5) { this.fps = Math.round(this.fpsN / this.fpsT); this.fpsN = 0; this.fpsT = 0; }
    const m = this.mode;
    try {
      if (m === 'menu') G.R.drawMenu(dt);
      else {
        if (m === 'play') this.update(dt);
        else if (m === 'dialog') { G.Dialogue.update(dt); G.NPCs.animate(dt); }
        G.R.drawWorld(m === 'ui' ? 0 : dt);
        if (m !== 'ui') G.UI.updateHud(dt); else G.UI.updateHud(0);
      }
      G.UI.tick(dt);
    } catch (e) { console.error(e); }
  },
  update(dt) {
    const S = this.S;
    S.t += dt / G.C.SEC_PER_HOUR;
    G.Player.update(dt); G.NPCs.update(dt);
    this.tAcc += dt; this.autoAcc += dt;
    this.findNear();
    if (this.tAcc >= 0.25) {
      this.tAcc = 0; this.refreshPicks(); G.Quests.check(); this.updateMusic();
      const d = this.day();
      if (d !== this.lastDay) { this.lastDay = d; this.dayStart(); this.autosave(); }
      const h = this.hour();
      if (d >= 7 && h >= 23.5 && h < 24 && this.mode === 'play') this.startEnding();
      else if (h >= 2 && h < 3 && this.mode === 'play') this.sleep(true);
    }
    if (this.autoAcc >= G.C.AUTOSAVE_SEC) { this.autoAcc = 0; if (G.settings.autosave) this.autosave(); }
  }
};
