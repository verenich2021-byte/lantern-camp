/* quests.js — сюжетная квестовая линия как граф: главные (5), личные (6), побочные (3).
   Этапы: talk (поговорить), visit (посетить локацию), pickup (подобрать предмет), use (использовать объект) */
G.Quests = {
  // night:true — действие возможно только ночью; scene — сцена, проигрываемая при выполнении этапа
  DEF: [
    { id: 'm1', type: 'main', day: 1, dl: 2, stages: [{ t: 'talk', who: 'viktor', scene: 'm1_viktor' }, { t: 'visit', loc: 'canteen' }, { t: 'talk', who: 'dasha', scene: 'm1_dasha' }], reward: { rel: { viktor: 3, dasha: 3 } } },
    { id: 'm2', type: 'main', day: 2, dl: 4, req: 'm1', stages: [{ t: 'talk', who: 'lena', scene: 'm2_lena' }, { t: 'visit', loc: 'tower', scene: 'm2_tower' }, { t: 'pickup', item: 'reel', n: 1 }, { t: 'talk', who: 'lena', scene: 'm2_return' }], reward: { rel: { lena: 6 } } },
    { id: 'm3', type: 'main', day: 3, dl: 5, req: 'm2', stages: [{ t: 'talk', who: 'kirill', scene: 'm3_kirill' }, { t: 'pickup', item: 'rusty_key', n: 1 }, { t: 'use', obj: 'lodge_door', item: 'rusty_key', scene: 'm3_lodge', give: 'logbook' }], reward: { rel: { kirill: 6 } } },
    { id: 'm4', type: 'main', day: 4, dl: 6, req: 'm3', stages: [{ t: 'visit', loc: 'dock', scene: 'm4_dock' }, { t: 'pickup', item: 'lantern', n: 1 }, { t: 'talk', who: 'viktor', scene: 'm4_viktor' }], reward: { rel: { viktor: 8 }, flags: ['viktor_confessed'] } },
    { id: 'm5', type: 'main', day: 5, dl: 7, req: 'm4', stages: [{ t: 'use', obj: 'tower', item: 'reel', night: true, scene: 'm5_tower' }, { t: 'use', obj: 'pier_end', item: 'lantern', night: true, scene: 'm5_pier' }], reward: { flags: ['ritual_done'] } },
    { id: 'p_viktor', type: 'personal', who: 'viktor', stages: [{ t: 'pickup', item: 'photo', n: 1 }, { t: 'talk', who: 'viktor', scene: 'p_viktor' }], reward: { rel: { viktor: 12 }, flags: ['arc_viktor'] } },
    { id: 'p_lena', type: 'personal', who: 'lena', stages: [{ t: 'pickup', item: 'diary_page', n: 1 }, { t: 'talk', who: 'lena', scene: 'p_lena' }], reward: { rel: { lena: 12 }, flags: ['arc_lena'] } },
    { id: 'p_artem', type: 'personal', who: 'artem', stages: [{ t: 'pickup', item: 'lost_cap', n: 1 }, { t: 'visit', loc: 'pier' }, { t: 'talk', who: 'artem', scene: 'p_artem' }], reward: { rel: { artem: 12 }, flags: ['arc_artem'] } },
    { id: 'p_sonya', type: 'personal', who: 'sonya', stages: [{ t: 'pickup', item: 'sketchbook', n: 1 }, { t: 'talk', who: 'sonya', scene: 'p_sonya' }], reward: { rel: { sonya: 12 }, flags: ['arc_sonya'] } },
    { id: 'p_kirill', type: 'personal', who: 'kirill', stages: [{ t: 'pickup', item: 'letter', n: 1 }, { t: 'visit', loc: 'trail' }, { t: 'talk', who: 'kirill', scene: 'p_kirill' }], reward: { rel: { kirill: 12 }, flags: ['arc_kirill'] } },
    { id: 'p_dasha', type: 'personal', who: 'dasha', stages: [{ t: 'pickup', item: 'recipe', n: 1 }, { t: 'visit', loc: 'lodge' }, { t: 'talk', who: 'dasha', scene: 'p_dasha' }], reward: { rel: { dasha: 12 }, flags: ['arc_dasha'] } },
    { id: 's1', type: 'side', day: 2, stages: [{ t: 'pickup', item: 'shard', n: 3 }], reward: { flags: ['clue1'] }, done: 's1_done' },
    { id: 's2', type: 'side', day: 3, stages: [{ t: 'pickup', item: 'note', n: 3 }], reward: { flags: ['clue2'] }, done: 's2_done' },
    { id: 's3', type: 'side', day: 4, stages: [{ t: 'pickup', item: 'stone', n: 3 }], reward: { flags: ['clue3'] }, done: 's3_done' }
  ],
  byId: {},
  init() {
    const S = G.Game.S;
    this.DEF.forEach(d => { this.byId[d.id] = d; if (!S.quests[d.id]) S.quests[d.id] = { st: 'locked', s: 0, n: 0 }; });
  },
  q(id) { return G.Game.S.quests[id]; },
  cur(id) { const q = this.q(id); return q && q.st === 'active' ? this.byId[id].stages[q.s] : null; },
  actives() { return this.DEF.filter(d => this.q(d.id).st === 'active'); },
  isNight() { const h = G.Game.hour(); return h >= 20 || h < 5; },

  // Окно времени stage.hr = [от, до) в часах (с переходом через полночь)
  hrOk(r) { const h = G.Game.hour(); return r[0] <= r[1] ? h >= r[0] && h < r[1] : h >= r[0] || h < r[1]; },
  // Триггер квеста: {d: мин. день, dmax, hr: [от, до], rel: {npc: n}, flag: 'f', q: {id: 'done|failed|any'}}
  trigOk(t) {
    const g = G.Game, S = g.S, d = g.day();
    if (t.d != null && d < t.d) return false; if (t.dmax != null && d > t.dmax) return false;
    if (t.hr && !this.hrOk(t.hr)) return false;
    if (t.rel) for (const k in t.rel) if (S.rel[k] < t.rel[k]) return false;
    if (t.flag && !S.flags[t.flag]) return false;
    if (t.q) for (const k in t.q) { const st = this.q(k).st; if (t.q[k] === 'any' ? !['done', 'failed'].includes(st) : st !== t.q[k]) return false; }
    return true;
  },
  // Раз в ~0.25с: открытие, провал, посещения, гарантия активной цели
  check() {
    const g = G.Game, S = g.S, day = g.day();
    this.DEF.forEach(d => {
      const q = this.q(d.id);
      if (q.st === 'locked') {
        let ok = false;
        if (d.trig) ok = this.trigOk(d.trig);
        else if (d.type === 'main') ok = day >= d.day && (!d.req || ['done', 'failed'].includes(this.q(d.req).st));
        else if (d.type === 'personal') ok = S.rel[d.who] >= 30;
        else ok = day >= d.day;
        if (ok && !d.rep) this.start(d.id);
      } else if (q.st === 'active' && d.dl && day > d.dl) this.fail(d.id);
    });
    this.ensureActive();
    // этапы-посещения
    if (g.mode !== 'play') return;
    for (const d of this.actives()) {
      const st = this.cur(d.id);
      if (st && st.t === 'visit' && (!st.hr || this.hrOk(st.hr))) {
        const l = G.C.LOC[st.loc];
        if (G.U.dist(G.Player.x, G.Player.y, l.x * G.C.TILE, l.y * G.C.TILE) < l.r * G.C.TILE) {
          if (st.scene) g.runScene(st.scene, () => this.event('visit', st.loc)); else this.event('visit', st.loc);
          return;
        }
      }
    }
  },
  // Гарантия: в любой момент есть минимум 1 активный квест. Если нет — выдаём ближайший доступный по дню, иначе повторяемый «d_chat»
  ensureActive() {
    if (this.actives().length) return;
    const day = G.Game.day();
    let pool = this.DEF.filter(d => !d.rep && this.q(d.id).st === 'locked' && ['side', 'micro', 'insert'].includes(d.type) && (d.trig ? (d.trig.d || 1) <= day : (d.day || 1) <= day));
    if (!pool.length) pool = this.DEF.filter(d => d.rep && this.q(d.id).st !== 'active');
    if (pool.length) this.start(pool[0].id);
  },
  start(id) {
    const q = this.q(id); q.st = 'active'; q.s = 0; q.n = 0;
    G.UI.notify('new', this.title(id), this.stageText(id, 0)); G.Audio.sfx('quest_new');
  },
  fail(id) { const q = this.q(id); q.st = 'failed'; G.UI.notify('fail', this.title(id), ''); G.Audio.sfx('quest_fail'); },
  // Событие мира: проверяем текущие этапы всех активных квестов
  event(type, key, extra) {
    this.actives().forEach(d => {
      const q = this.q(d.id), st = d.stages[q.s]; if (!st || st.t !== type) return;
      if (st.hr && type !== 'pickup' && !this.hrOk(st.hr)) return;
      const hit = (type === 'chat' && (st.who === '*' || st.who === key) && (!st.topic || st.topic === extra)) || (type === 'talk' && st.who === key) || (type === 'visit' && st.loc === key) || (type === 'pickup' && st.item === key) || (type === 'use' && st.obj === key);
      if (!hit) return;
      q.last = key;
      if (type === 'pickup') { q.n++; if (q.n < (st.n || 1)) { G.UI.notify('stage', this.title(d.id), this.stageText(d.id, q.s) + ` (${q.n}/${st.n})`, true); return; } }
      this.advance(d.id);
    });
  },
  advance(id) {
    const q = this.q(id), d = this.byId[id]; q.s++; q.n = 0;
    if (q.s >= d.stages.length) this.complete(id);
    else { G.UI.notify('stage', this.title(id), this.stageText(id, q.s)); G.Audio.sfx('quest_step'); }
  },
  complete(id) {
    const q = this.q(id), d = this.byId[id], g = G.Game; q.st = 'done';
    const r = d.reward || {};
    if (r.rel) Object.keys(r.rel).forEach(n => g.addRel(n, r.rel[n], true));
    (r.flags || []).forEach(f => g.S.flags[f] = true);
    (r.items || []).forEach(it => { g.addItem(it); G.UI.toast('+ ' + G.I18n.t('items.' + it) + ' ' + (G.C.ICON[it] || '')); });
    if (d.onComplete) d.onComplete(q.last);
    if (d.rep) { q.cnt = (q.cnt || 0) + 1; q.st = 'locked'; }
    G.UI.notify('done', this.title(id), ''); G.Audio.sfx('quest_done');
    G.Story.onQuestDone(id);
  },
  // Сцена, которую нужно сыграть при разговоре с NPC (главные → личные → побочные)
  pendingScene(npc) {
    for (const ty of ['main', 'personal', 'side']) for (const d of this.actives()) {
      if (d.type !== ty) continue; const st = this.cur(d.id);
      if (st && st.t === 'talk' && st.who === npc && st.scene) return st.scene;
    }
    return null;
  },
  // Подходит ли объект под активный этап «use»
  matchUse(obj) {
    let best = null;
    for (const d of this.actives()) { const st = this.cur(d.id); if (st && st.t === 'use' && st.obj === obj && (!best || (st.scene && !best.st.scene))) best = { d, st }; }
    return best;
  },
  // Маркер над NPC: ❗ новый квест, ❓ в процессе, ✅ сдача
  npcMarker(id) {
    let best = null;
    this.actives().forEach(d => {
      const q = this.q(d.id), st = d.stages[q.s]; if (!st || st.t !== 'talk' || st.who !== id) return;
      const m = q.s === d.stages.length - 1 ? '✅' : q.s === 0 ? '❗' : '❓'; if (!best || d.type === 'main') best = m;
    });
    return best;
  },
  // Цели активных этапов в пикселях мира (для карты и стрелки)
  targets() {
    const out = [], TS = G.C.TILE;
    this.actives().forEach(d => {
      const st = this.cur(d.id); if (!st) return; const main = d.type === 'main';
      if (st.t === 'talk') { const n = G.NPCs.get(st.who); if (n) out.push({ x: n.x, y: n.y, main, q: d.id, k: 'npc' }); }
      else if (st.t === 'chat') { const n = st.who === '*' ? G.NPCs.list.slice().sort((a, b) => G.U.dist(G.Player.x, G.Player.y, a.x, a.y) - G.U.dist(G.Player.x, G.Player.y, b.x, b.y))[0] : G.NPCs.get(st.who); if (n) out.push({ x: n.x, y: n.y, main, q: d.id, k: 'npc' }); }
      else if (st.t === 'visit') { const l = G.C.LOC[st.loc]; out.push({ x: l.x * TS, y: l.y * TS, main, q: d.id, k: 'obj' }); }
      else if (st.t === 'pickup') G.Game.visiblePicks().filter(p => p.item === st.item).forEach(p => out.push({ x: p.x * TS, y: p.y * TS, main, q: d.id }));
      else if (st.t === 'use') { const i = G.World.inter.find(i => i.id === st.obj); if (i) out.push({ x: i.x, y: i.y, main, q: d.id, k: 'obj' }); }
    });
    return out;
  },
  // Основная цель для стрелки-указателя: главная линия, затем ближайшая
  primary() {
    const t = this.targets(); if (!t.length) return null;
    const m = t.filter(x => x.main), pool = m.length ? m : t, P = G.Player;
    return pool.reduce((a, b) => G.U.dist(P.x, P.y, a.x, a.y) <= G.U.dist(P.x, P.y, b.x, b.y) ? a : b);
  },
  title(id) { return G.I18n.t('q.' + id + '.t'); },
  desc(id) { return G.I18n.t('q.' + id + '.d'); },
  stageText(id, i) { const a = G.I18n.raw('q.' + id + '.s') || []; return a[i] || ''; },
  hint() { const m = this.actives().sort((a, b) => (a.type === 'main' ? 0 : 1) - (b.type === 'main' ? 0 : 1))[0]; return m ? this.title(m.id) + ': ' + this.stageText(m.id, this.q(m.id).s) : ''; }
};
