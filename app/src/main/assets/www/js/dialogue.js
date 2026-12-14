/* dialogue.js — движок диалогов: печатная машинка, спрайт персонажа в позе (по эмоции/тегу [pose:x])+имя+эмоция, выборы 2–4, ветвление по флагам/отношениям/времени/квестам,
   память выборов (флаги), синхронизация с озвучкой */
G.Dialogue = {
  q: [], ctx: null, active: false, line: null, text: '', shown: 0, typing: false, choosing: false, el: {}, tick: 0, curPose: null, lastEmo: null, blipAcc: 0,

  init() {
    const root = document.getElementById('ui'), d = document.createElement('div');
    d.id = 'dlg'; d.className = 'dlg hidden';
    d.innerHTML = '<div class="dlg-slot L"></div><div class="dlg-box glass"><div class="dlg-head"><span class="dlg-name"></span><span class="dlg-emo"></span></div><div class="dlg-text"></div><div class="dlg-ch"></div><div class="dlg-hint">▶</div></div><div class="dlg-slot R"></div>';
    root.appendChild(d);
    const e = this.el = { root: d, slotL: d.querySelector('.dlg-slot.L'), slotR: d.querySelector('.dlg-slot.R'), name: d.querySelector('.dlg-name'), emo: d.querySelector('.dlg-emo'), text: d.querySelector('.dlg-text'), ch: d.querySelector('.dlg-ch'), hint: d.querySelector('.dlg-hint') };
    d.querySelector('.dlg-box').addEventListener('click', ev => { if (ev.target.closest('.dlg-ch')) return; this.advance(); });
    e.ch.addEventListener('click', ev => { const b = ev.target.closest('button'); if (b) this.pick(+b.dataset.i); });
    G.Input.on('advance', () => { if (G.Game.mode === 'dialog') this.advance(); });
    G.Input.on('num', i => { if (G.Game.mode === 'dialog' && this.choosing) this.pick(i); });
  },

  // ---------- Живой спрайт персонажа сбоку окна ----------
  // Спикер-NPC — на выбранной стороне, игрок — на противоположной. Смена позы — crossfade, смена спикера — «въезд» сбоку.
  setSprite(who, app, pose, emo) {
    const e = this.el, s = G.settings, other = s.dlgSide === 'left' ? 'right' : 'left';
    if (!app || !s.dlgSprite) { this.clearSprites(); return; }
    const side = who === 'p' ? other : s.dlgSide, slot = side === 'left' ? e.slotL : e.slotR, off = side === 'left' ? e.slotR : e.slotL;
    this.fadeOut(off);
    const key = who + '|' + JSON.stringify(app), svg = G.Char.svg(app, { pose, emo, noShadow: true });
    if (slot.dataset.key === key) {                       // тот же персонаж: плавная смена позы
      if (slot.dataset.pose === pose + emo) return;
      const old = slot.querySelector('.spr:last-child'); const nl = this.layer(svg, false);
      slot.appendChild(nl); requestAnimationFrame(() => nl.classList.add('in'));
      if (old) { old.classList.remove('in'); old.classList.add('outl'); setTimeout(() => old.remove(), 420); }
    } else {                                              // новый спикер: въезд сбоку
      slot.innerHTML = ''; const nl = this.layer(svg, true); slot.appendChild(nl); slot.dataset.key = key;
      requestAnimationFrame(() => requestAnimationFrame(() => nl.classList.add('in')));
    }
    slot.dataset.pose = pose + emo; slot.classList.add('on');
  },
  layer(svg, enter) { const d = document.createElement('div'); d.className = 'spr' + (enter ? ' enter' : ' fadein'); d.innerHTML = svg; return d; },
  fadeOut(slot) { if (!slot.dataset.key) return; slot.classList.remove('on'); delete slot.dataset.key; delete slot.dataset.pose; const l = slot.querySelectorAll('.spr'); l.forEach(x => { x.classList.remove('in'); x.classList.add('outl'); setTimeout(() => x.remove(), 420); }); },
  clearSprites() { this.lastEmo = null; this.fadeOut(this.el.slotL); this.fadeOut(this.el.slotR); },

  // Условия ветвления: flag, !flag, night, !night, rel.npc>=40, day>=3, q.m1=done
  cond(s) {
    const g = G.Game, S = g.S;
    return String(s).split('&').every(raw => {
      const c = raw.trim(); let m;
      if (c === 'night') return g.isNight(); if (c === '!night') return !g.isNight();
      if ((m = /^rel\.(\w+)(>=|<)(\d+)$/.exec(c))) return m[2] === '>=' ? S.rel[m[1]] >= +m[3] : S.rel[m[1]] < +m[3];
      if ((m = /^day(>=|<=|==)(\d+)$/.exec(c))) { const d = g.day(), n = +m[2]; return m[1] === '>=' ? d >= n : m[1] === '<=' ? d <= n : d === n; }
      if ((m = /^q\.(\w+)=(\w+)$/.exec(c))) return S.quests[m[1]] && S.quests[m[1]].st === m[2];
      if (c[0] === '!') return !S.flags[c.slice(1)];
      return !!S.flags[c];
    });
  },

  play(items, opts) {
    this.ctx = opts || {}; this.q = items.slice(); this.active = true; this.choosing = false;
    G.Game.mode = 'dialog'; this.el.root.classList.remove('hidden'); this.el.root.classList.add('show');
    G.Audio.sfx('dialog'); this.next();
  },
  next() {
    while (this.q.length) {
      const it = this.q.shift();
      if (it == null) continue;
      if (it.if !== undefined) { this.q.unshift(...(this.cond(it.if) ? it.then : it.els)); continue; }
      if (it.do) { it.do(); continue; }
      if (it.c) { this.showChoices(it.c); return; }
      this.showLine(it); return;
    }
    this.end();
  },
  who(id) { // отображаемое имя говорящего
    return id === 'vera' ? G.I18n.t('npc.vera.n') : id === 'n' ? G.I18n.t('ui.narrator') : G.I18n.npcName(id);
  },
  appFor(id) {
    if (id === 'p') return G.custom;
    if (id === 'vera') return G.Story.VERA;
    return G.NPCs.DEFS[id] ? G.NPCs.DEFS[id].app : null;
  },
  showLine(l) {
    const I = G.I18n, ctx = this.ctx, npcId = ctx.npc || (G.NPCs.DEFS[l.w] ? l.w : null);
    const rel = npcId && G.Game.S.rel[npcId] != null ? G.Game.S.rel[npcId] : 0;
    let txt = I.fmt(l.t, { npc: npcId ? I.npcName(npcId) : '', relation: Math.round(rel) });
    let tagPose = l.pose; txt = txt.replace(/\[pose:(\w+)\]/g, (m, p) => { tagPose = p; return ''; }).trim();   // тег [pose:happy] в тексте
    this.shown_n = 0; this.line = l; this.text = txt; this.shown = 0; this.typing = true; this.choosing = false; this.blipAcc = 0;
    const e = this.el, app = this.appFor(l.w), emo = l.e || 'neutral';
    const pose = G.Char.POSES.includes(tagPose) ? tagPose : G.Char.poseFor(emo, txt);
    e.root.classList.toggle('narr', l.w === 'n');
    e.name.textContent = this.who(l.w); e.emo.textContent = l.w === 'n' ? '' : '· ' + I.t('emo.' + emo);
    e.text.textContent = ''; e.ch.innerHTML = ''; e.ch.style.display = 'none'; e.hint.style.visibility = 'hidden';
    this.setSprite(l.w, app, pose, emo); e.root.classList.add('talking');
    // эмоция отражается и на спрайте в мире
    const sp = l.w === 'p' ? G.Player : G.NPCs.get(l.w); if (sp) sp.emo = emo;
    // озвучка: свободные реплики (ctx.free) — не «сюжетные»
    const free = !!ctx.free && l.w !== 'n';
    G.Voice.stop();
    if (this.lastEmo !== null && this.lastEmo !== emo + pose && l.w !== 'n') G.Audio.sfx('pose');   // 8-бит звук смены позы
    this.lastEmo = emo + pose;
    if (l.w === 'p' && l.choice) G.Voice.speak(txt, 'p', { choice: true, story: !free });
    else G.Voice.speak(txt, l.w === 'vera' ? 'vera' : l.w, { story: !free });
    if (G.settings.textSpeed === 3) this.finishTyping();
  },
  cps() {
    const s = G.settings, base = G.C.TEXT_CPS[s.textSpeed] || 36;
    const vm = G.Voice.mode();
    if (s.textSpeed >= 2 || (vm !== 'normal' && vm !== 'hybrid') || s.mute || !G.Voice.supported()) return base;
    const p = G.Voice.profile(this.line.w);
    return Math.min(base, 15 * p.rate * s.voiceRate);   // синхрон с темпом речи
  },
  update(dt) {
    if (!this.active || !this.typing) return;
    this.shown += this.cps() * dt;
    const n = Math.min(this.text.length, Math.floor(this.shown));
    if (n !== this.el.text.textContent.length) {
      this.el.text.textContent = this.text.slice(0, n);
      G.Voice.blips(this.text.slice(this.shown_n || 0, n), this.line.w, dt);   // 8-бит «бип» на символы (лимит 20/с)
      this.shown_n = n;
    }
    if (n >= this.text.length) this.finishTyping();
  },
  finishTyping() {
    this.typing = false; this.el.text.textContent = this.text; this.el.hint.style.visibility = 'visible'; this.el.root.classList.remove('talking');
  },
  advance() {
    if (!this.active || this.choosing) return;
    if (this.typing) { this.finishTyping(); return; }   // пропуск клика: дописать текст (озвучка продолжается)
    G.Voice.stop(); G.Audio.sfx('click'); this.next();
  },
  showChoices(opts) {
    this.choosing = true; this.curChoices = opts.filter(o => o.if === undefined || this.cond(o.if)).slice(0, 4);
    const e = this.el; e.hint.style.visibility = 'hidden'; e.ch.style.display = 'flex';
    e.ch.innerHTML = this.curChoices.map((o, i) => `<button class="choice" data-i="${i}"><b>${i + 1}</b><span>${G.U.esc(G.I18n.fmt(o.t, { npc: this.ctx.npc ? G.I18n.npcName(this.ctx.npc) : '' }))}</span></button>`).join('');
    G.Audio.sfx('open');
  },
  pick(i) {
    const o = this.curChoices && this.curChoices[i]; if (!o || !this.choosing) return;
    this.choosing = false; this.el.ch.style.display = 'none'; G.Audio.sfx('click');
    const g = G.Game, S = g.S, ctx = this.ctx;
    if (o.r && ctx.npc) g.addRel(ctx.npc, o.r);
    if (o.rel) Object.keys(o.rel).forEach(n => g.addRel(n, o.rel[n]));
    if (o.f) (Array.isArray(o.f) ? o.f : [o.f]).forEach(f => S.flags[f] = true);
    const add = [];
    if (o.echo !== false) add.push({ w: 'p', e: o.e || 'neutral', t: o.t, choice: true });
    if (o.say) add.push(...o.say);
    if (o.fn) { const r = o.fn(); if (r) add.push(...r); }
    this.q.unshift(...add); this.next();
  },
  end() {
    G.Voice.stop(); this.active = false; this.choosing = false; this.clearSprites();
    this.el.root.classList.remove('show'); this.el.root.classList.add('hidden');
    G.Player.emo = 'neutral'; G.NPCs.list.forEach(n => { n.emo = 'neutral'; n.talking = false; });
    const cb = this.ctx.onEnd; this.ctx = null;
    if (G.Game.mode === 'dialog') G.Game.mode = 'play';
    if (cb) cb();
  },
  // Принудительно закрыть (выход в меню)
  abort() {
    G.Voice.stop(); this.active = false; this.choosing = false; this.q = []; this.ctx = null; this.clearSprites();
    this.el.root.classList.remove('show'); this.el.root.classList.add('hidden');
  }
};
