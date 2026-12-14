/* story.js — сюжет: встречи, личные арки, свободные («бесконечные») разговоры, 4 концовки */
G.Story = {
  TOPICS: ['camp', 'lake', 'mystery', 'dreams', 'food', 'music', 'weather', 'fears'],
  // Внешность призрачной девочки Веры (эхо озера)
  VERA: { body: 0, skin: 0, hair: 1, hairC: 7, eyes: 1, eyeC: 4, top: 2, topC: 7, bottom: 2, botC: 7, cap: false, glasses: false, phones: false },
  ARC_REL: [20, 45, 70],

  onQuestDone(id) {
    const S = G.Game.S, d = G.Quests.byId[id];
    S.flags[id + '_done'] = true;
    if (d.done) G.Game.runScene(d.done);
    if (id === 'm5') G.Game.runScene('m5_after');
  },

  // Следующая доступная сцена личной арки NPC (3 сцены + личный квест = 4)
  arcScene(npc) {
    const S = G.Game.S;
    for (let i = 1; i <= 3; i++) {
      const f = 'arc_' + npc + '_' + i;
      if (!S.flags[f]) { if (S.rel[npc] >= this.ARC_REL[i - 1]) return { id: f, flag: f }; return null; }
    }
    return null;
  },

  // Вход в разговор с NPC (E)
  talkNpc(id) {
    const g = G.Game, S = g.S;
    if (!S.flags['meet_' + id]) { S.flags['meet_' + id] = true; if (!G.Quests.pendingScene(id)) return g.runScene('meet_' + id, null, id); }   // знакомство; если есть сюжетная сцена — она заменяет его
    const sc = G.Quests.pendingScene(id);
    if (sc) return g.runScene(sc, () => G.Quests.event('talk', id), id);
    const arc = this.arcScene(id);
    if (arc) { S.flags[arc.flag] = true; return g.runScene(arc.id, null, id); }
    this.freeTalk(id);
  },

  // ---------- Свободный разговор ----------
  freeTalk(id) {
    const g = G.Game, S = g.S, I = G.I18n, n = G.NPCs.get(id), rel = S.rel[id];
    const tier = rel < 30 ? 0 : rel < 60 ? 1 : 2, lines = [];
    lines.push(G.ln(id, 'neutral', I.t('talk.greet.' + id)[tier]));
    const dk = id + '@' + g.day();
    if (!S.daily[dk]) {  // «особая реплика дня»
      S.daily[dk] = 1;
      const arr = I.raw('talk.daily.' + id);
      lines.push(G.ln('n', 'neutral', I.t('talk.dailyTag')));
      lines.push(G.ln(id, 'happy', arr[(g.day() - 1) % arr.length]));
    }
    lines.push(this.menu(id));
    n.talking = true; G.NPCs.faceTo(n, G.Player.x);
    G.Dialogue.play(lines, { npc: id, free: true });
  },
  menu(id) {
    const I = G.I18n, pool = this.TOPICS.slice().sort(() => Math.random() - 0.5);
    const fav = G.NPCs.DEFS[id].fav, pick = [];
    const f = pool.find(t => fav.includes(t)); if (f) pick.push(f);
    pool.forEach(t => { if (pick.length < 3 && !pick.includes(t)) pick.push(t); });
    const opts = pick.map(t => ({ t: I.t('talk.topics.' + t), echo: false, fn: () => this.ask(id, t) }));
    opts.push({ t: I.t('talk.bye'), echo: false, say: [G.ln(id, 'happy', I.t('talk.byeNpc.' + id))] });
    return { c: opts };
  },
  ask(id, topic) {
    const I = G.I18n, ans = I.raw('talk.ans.' + topic);
    const idx = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5).slice(0, 3);
    const opts = idx.map(i => ({ t: ans[i], fn: () => this.react(id, topic, i) }));
    opts.push({ t: I.t('talk.back'), echo: false, fn: () => [this.menu(id)] });
    return [G.ln('p', 'neutral', I.t('talk.ask.' + topic)), { c: opts }];
  },
  react(id, topic, tone) {
    const g = G.Game, S = g.S, I = G.I18n, d = G.NPCs.DEFS[id];
    let sc = d.w[tone] + (d.fav.includes(topic) ? 1 : 0) + (S.rel[id] > 60 ? 0.5 : 0) + (Math.random() * 2 - 1) * 0.8;
    const rk = id + '|' + topic + '@' + g.day();
    if (S.topicSeen[rk]) sc -= 1.2;     // та же тема сегодня — NPC уже слышал
    S.topicSeen[rk] = 1;
    const tier = sc >= 2.4 ? 0 : sc >= 1 ? 1 : sc >= -0.4 ? 2 : 3;
    const delta = [4, 2, 1, -3][tier], emo = ['happy', 'happy', 'neutral', Math.random() < 0.5 ? 'sad' : 'angry'][tier];
    const tk = g.day() + '|' + id; S.talks[tk] = (S.talks[tk] || 0) + 1;
    const mult = S.talks[tk] > 5 && delta > 0 ? 0.25 : 1;   // защита от фарма
    const take = I.t('talk.take.' + id + '.' + topic);
    const text = I.t('talk.react.' + id)[tier].replace('{take}', take);
    return [G.ln(id, emo, text), { do: () => { g.addRel(id, Math.round(delta * mult) || (delta > 0 ? 1 : delta)); G.Quests.event('chat', id, topic); } }, this.menu(id)];
  },

  // ---------- Концовки ----------
  avgRel() { const r = G.Game.S.rel; return G.NPCs.ORDER.reduce((a, k) => a + r[k], 0) / 6; },
  endingId() {
    const S = G.Game.S, f = S.flags, avg = this.avgRel();
    if (!f.ritual_done) return 'bad';
    const arcs = G.NPCs.ORDER.filter(k => f['arc_' + k]).length;
    if (f.clue1 && f.clue2 && f.clue3 && arcs >= 5 && f.viktor_confessed && f.viktor_forgiven && avg >= 65) return 'secret';
    if (f.viktor_confessed && avg >= 50) return 'good';
    return avg >= 25 ? 'neutral' : 'bad';
  }
};
