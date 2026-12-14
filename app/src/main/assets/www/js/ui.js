/* ui.js — HUD, главное меню, пауза, настройки (аудио/игра/интерфейс/язык), сохранения, журнал, карта, отношения, уведомления */
G.UI = {
  el: {}, cur: null, stack: [], tab: { settings: 'audio', journal: 'active', chars: 'rel', save: null }, miniN: 0, relT: 0,

  init() {
    const $ = id => document.getElementById(id);
    this.el = { hud: $('hud'), day: $('hud-day'), time: $('hud-time'), av: $('hud-av'), quest: $('hud-quest'), mini: $('mini'), prompt: $('prompt'), fps: $('fps'), scr: $('screen'), toasts: $('toasts'), notes: $('notes'), fade: $('fade'), banner: $('banner'), loc: $('hud-loc'), rel: $('hud-rel') };
    // кнопки HUD
    $('hud-btns').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; G.Audio.sfx('click'); const a = b.dataset.a, g = G.Game;
      if (a === 'pause') g.togglePause();
      else if (a === 'save') g.openUI('saves', { mode: 'save' });
      else if (a === 'settings') g.openUI('settings');
      else if (a === 'map') g.openUI('map');
      else if (a === 'journal') g.openUI('journal');
      else if (a === 'mute') this.toggleMute();
      else if (a === 'lang') { G.I18n.set(G.I18n.lang === 'ru' ? 'en' : 'ru'); }
    });
    $('hud-rel').addEventListener('click', () => { G.Audio.sfx('click'); G.Game.openUI('chars'); });
    this.el.mini.addEventListener('click', () => G.Game.openUI('map'));
    // клики по экранам (делегирование)
    this.el.scr.addEventListener('click', e => this.onClick(e));
    this.el.scr.addEventListener('input', e => this.onInput(e));
    this.el.scr.addEventListener('change', e => this.onChange(e));
    document.addEventListener('mouseover', e => { const b = e.target.closest && e.target.closest('button'); if (b && b !== this._hb) { this._hb = b; G.Audio.sfx('hover'); } else if (!b) this._hb = null; });
    // горячие клавиши
    const I = G.Input;
    I.on('esc', () => { if (G.Game.mode === 'menu') { if (this.stack.length || (this.cur && this.cur.name !== 'main')) this.back(); } else if (G.Game.mode === 'play' || G.Game.mode === 'dialog' || G.Game.mode === 'ui') { if (G.Game.mode === 'ui' && this.cur && this.cur.name === 'ending') return; G.Game.togglePause(); } });
    I.on('map', () => this.hot('map')); I.on('journal', () => this.hot('journal')); I.on('chars', () => this.hot('chars'));
    I.on('mute', () => { if (G.Game.mode !== 'menu') this.toggleMute(); });
    I.on('interact', () => G.Game.interact());
    G.I18n.onChange(() => { this.refreshStatic(); if (this.cur) this.show(this.cur.name, this.cur.p, false); this.refreshAvatar(); });
    this.applySettings(); this.refreshStatic(); this.showHud(false);
  },
  hot(name) { const g = G.Game; if (g.mode === 'ui') { if (this.cur && this.cur.name === name) this.back(); else g.openUI(name); } else if (g.mode === 'play') g.openUI(name); },
  toggleMute() { const s = G.settings; s.mute = !s.mute; G.Save.saveSettings(); G.Audio.applyVolumes(); if (s.mute) G.Voice.stop(); this.refreshStatic(); },

  // ---------- Применение настроек на лету ----------
  applySettings() {
    const s = G.settings, r = document.documentElement, b = document.body;
    r.style.fontSize = (16 * s.uiScale / 100 * (s.lowVision ? 1.25 : 1)) + 'px';
    r.style.setProperty('--dlg-op', (s.dlgOpacity / 100).toFixed(2));
    r.style.setProperty('--dlg-fs', { S: '0.95rem', M: '1.15rem', L: '1.45rem' }[s.dlgFont] || '1.15rem');
    b.dataset.theme = s.theme; b.dataset.dlgpos = s.dlgPos; b.dataset.spr = s.sprSize || 'M';
    if (G.Dialogue.el && G.Dialogue.el.root) { G.Dialogue.el.root.classList.toggle('nospr', !s.dlgSprite); if (!s.dlgSprite) G.Dialogue.clearSprites(); }
    b.classList.toggle('hc', s.contrast === 'high'); b.classList.toggle('lowvis', !!s.lowVision); b.classList.toggle('reduce', !!s.reduceAnim);
    b.classList.toggle('no-mini', !s.showMinimap); b.classList.toggle('no-time', !s.hudTime); b.classList.toggle('no-btns', !s.hudButtons);
    b.classList.toggle('no-av', !s.hudAvatar); b.classList.toggle('no-quest', !s.hudQuest);
    this.el.fps.style.display = s.showFps ? 'block' : 'none';
    if (G.Audio.ctx) G.Audio.applyVolumes();
    if (G.R && G.R.cv) G.R.resize();
  },
  refreshStatic() {
    const t = k => G.I18n.t(k), s = G.settings;
    document.querySelectorAll('#hud-btns button').forEach(b => { const a = b.dataset.a; b.title = t('hud.' + a); if (a === 'mute') b.textContent = s.mute ? '🔇' : '🔊'; });
    this.el.rel.title = t('hud.rel'); document.title = t('ui.title');
  },
  showHud(v) { this.el.hud.style.display = v ? 'block' : 'none'; if (!v) this.el.prompt.style.display = 'none'; },
  refreshAvatar() { this.el.av.innerHTML = G.Char.svg(G.custom, { portrait: true, emo: 'happy', noShadow: true }); },
  setLoc(k) { this.el.loc.textContent = G.I18n.t('loc.' + k); this.el.loc.classList.remove('pop'); void this.el.loc.offsetWidth; this.el.loc.classList.add('pop'); },
  relPulse(up) { const r = this.el.rel; r.classList.remove('up', 'down'); void r.offsetWidth; r.classList.add(up ? 'up' : 'down'); },

  updateHud(dt) {
    const g = G.Game, e = this.el, I = G.I18n;
    if (!g.S) return;
    e.day.textContent = I.t('hud.day', { day: g.day() }) + ' / 7';
    e.time.textContent = (g.isNight() ? '🌙 ' : '☀ ') + g.timeStr();
    e.quest.textContent = G.Quests.hint() || I.t('hud.noquest');
    if (G.settings.showFps) e.fps.textContent = g.fps + ' FPS';
    if (G.settings.showMinimap && (this.miniN++ % 3 === 0)) G.R.drawMini(e.mini);
    // подсказка «E»
    const n = g.near, p = e.prompt;
    if (n && g.mode === 'play' && G.settings.hints) {
      const Z = G.C.ZOOM, sx = (n.x - G.R.cam.x) * Z, sy = (n.y - G.R.cam.y - (n.kind === 'npc' ? 74 : 34)) * Z;
      const label = n.kind === 'npc' ? I.npcName(n.id) : n.kind === 'pick' ? I.t('items.' + n.pick.item) : I.t('obj.' + n.id);
      p.style.display = 'block'; p.style.transform = `translate(${sx}px,${sy}px) translate(-50%,-100%)`;
      if (p._k !== label) { p._k = label; p.innerHTML = '<kbd>E</kbd> ' + G.U.esc(label); }
    } else p.style.display = 'none';
  },
  tick() { // анимированные экраны
    if (this.cur && this.cur.name === 'map') { const c = document.getElementById('bigmap'); if (c) G.R.drawFull(c); }
  },

  // ---------- Уведомления ----------
  toast(msg, ms) {
    const d = document.createElement('div'); d.className = 'toast glass'; d.textContent = msg; this.el.toasts.appendChild(d);
    setTimeout(() => d.classList.add('out'), ms || 2600); setTimeout(() => d.remove(), (ms || 2600) + 500);
  },
  notify(kind, title, sub, quiet) {
    const icon = { new: '❗', stage: '🔔', done: '✅', fail: '✖' }[kind], head = G.I18n.t('note.' + kind);
    const d = document.createElement('div'); d.className = 'note glass ' + kind;
    d.innerHTML = `<div class="ni">${icon}</div><div><small>${head}</small><b>${G.U.esc(title)}</b>${sub ? '<span>' + G.U.esc(sub) + '</span>' : ''}</div>`;
    this.el.notes.appendChild(d); while (this.el.notes.children.length > 3) this.el.notes.firstChild.remove(); if (quiet) d.classList.add('quiet');
    setTimeout(() => d.classList.add('out'), 4200); setTimeout(() => d.remove(), 4800);
  },
  dayBanner(n) {
    const b = this.el.banner; b.innerHTML = `<small>${G.I18n.t('ui.dayWord')}</small><b>${n}</b>`; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
  },
  fade(mid, done) {
    const f = this.el.fade; f.classList.add('on');
    setTimeout(() => { try { mid(); } catch (e) { console.error(e); } setTimeout(() => { f.classList.remove('on'); setTimeout(() => done && done(), 700); }, 500); }, 750);
  },

  // ---------- Навигация по экранам ----------
  hideAll() { this.stack = []; this.cur = null; this.el.scr.innerHTML = ''; this.el.scr.className = ''; if (G.Custom.el) G.Custom.close(true); },
  open(name, p) { if (this.cur) this.stack.push(this.cur); this.show(name, p); },
  back() {
    G.Audio.sfx('close');
    if (this.stack.length) { const c = this.stack.pop(); this.show(c.name, c.p); return; }
    if (G.Game.mode === 'ui') G.Game.resume(); else if (G.Game.mode === 'menu') this.show('main');
  },
  show(name, p, anim) {
    this.cur = { name, p };
    const el = this.el.scr, inGame = G.Game.mode !== 'menu';
    el.className = 'overlay ' + (inGame ? 'ingame' : 'inmenu') + (anim === false ? ' noanim' : '');
    el.innerHTML = this['r_' + name](p || {}) ;
    if (anim !== false) G.Audio.sfx('open');
  },
  panel(title, body, opts) {
    opts = opts || {};
    return `<div class="panel glass ${opts.cls || ''}"><div class="p-head"><h2>${title}</h2>${opts.noback ? '' : `<button class="btn x" data-a="back">✕</button>`}</div><div class="p-body">${body}</div></div>`;
  },
  btn(a, label, cls, extra) { return `<button class="btn ${cls || ''}" data-a="${a}" ${extra || ''}>${label}</button>`; },

  // ---------- Главное меню ----------
  r_main() {
    const t = k => G.I18n.t(k), has = G.Save.hasAny();
    return `<div class="main">
<div class="logo"><svg viewBox="0 0 120 150" class="lantern"><defs><radialGradient id="lg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff2b0"/><stop offset="1" stop-color="#f2a842" stop-opacity="0"/></radialGradient><linearGradient id="lb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset="1" stop-color="#f08a2c"/></linearGradient></defs>
<circle cx="60" cy="86" r="58" fill="url(#lg)" class="halo"/><path d="M60 8 Q60 22 60 26" stroke="#4a3220" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M38 34 Q60 14 82 34Z" fill="#3a2a1e"/><rect x="34" y="34" width="52" height="8" rx="4" fill="#4a3a2a"/>
<path d="M40 42 Q30 86 42 116 L78 116 Q90 86 80 42Z" fill="url(#lb)" stroke="#3a2a1e" stroke-width="4" stroke-linejoin="round"/><path d="M60 52 Q74 76 60 104 Q46 76 60 52Z" fill="#fff6c8" class="flame"/><rect x="36" y="116" width="48" height="10" rx="5" fill="#3a2a1e"/></svg>
<span class="brand"><i>(</i>${t('game.brand')}<i>)</i></span><h1>${t('game.sub')}<small>${G.I18n.lang === 'ru' ? 'Camp' : 'Лагерь'}</small></h1><p>${t('game.tag')}</p></div>
<div class="menu">${this.btn('new', '🏕 ' + t('menu.new'), 'primary')}${has ? this.btn('continue', '▶ ' + t('menu.continue')) : ''}${this.btn('load', '📂 ' + t('menu.load'), '', has ? '' : 'disabled')}${this.btn('custom', '🎨 ' + t('menu.custom'))}${this.btn('settings', '⚙ ' + t('menu.settings'))}${this.btn('about', 'ℹ ' + t('menu.about'))}${this.btn('exit', '⏻ ' + t('menu.exit'))}</div>
<div class="author">✍ ${t('game.author')}: <b>(${t('game.authorName')})</b></div><div class="mlang">${this.btn('lang', '🌐 ' + (G.I18n.lang === 'ru' ? 'English' : 'Русский'), 'small')}</div></div>`;
  },
  // ---------- Пауза ----------
  r_pause() {
    const t = k => G.I18n.t(k);
    return this.panel('⏸ ' + t('pause.title'), `<div class="menu">${this.btn('resume', '▶ ' + t('pause.resume'), 'primary')}${this.btn('saves-save', '💾 ' + t('pause.save'))}${this.btn('saves-load', '📂 ' + t('pause.load'))}${this.btn('settings', '⚙ ' + t('pause.settings'))}${this.btn('custom', '🎨 ' + t('pause.char'))}${this.btn('journal', '📜 ' + t('pause.journal'))}${this.btn('map', '🗺 ' + t('pause.map'))}${this.btn('chars', '♥ ' + t('hud.rel'))}${this.btn('tomenu', '🏠 ' + t('pause.menu'))}${this.btn('exit', '⏻ ' + t('pause.exit'))}</div>`, { cls: 'narrow', noback: true });
  },
  // ---------- Сохранения ----------
  r_saves(p) {
    const t = k => G.I18n.t(k), mode = p.mode || 'load', I = G.I18n;
    const cards = G.Save.slots().map(s => {
      const d = G.Save.read(s), name = s === 'auto' ? t('save.auto') : t('save.slot') + ' ' + s;
      let info = `<i>${t('save.empty')}</i>`;
      if (d) { const S = d.S, A = 8 + S.t, day = 1 + Math.floor((A - 6) / 24), h = A % 24; info = `${I.t('hud.day', { day })} · ${G.U.pad(Math.floor(h))}:${G.U.pad(Math.floor((h % 1) * 60))} · ${G.U.esc((d.custom && d.custom.name) || '')}<br><small>${new Date(d.ts).toLocaleString()}</small>`; }
      const can = mode === 'save' ? s !== 'auto' : !!d;
      return `<div class="slot"><div class="sl-i"><b>${name}</b><div>${info}</div></div><div class="sl-b">${can ? this.btn('slot', mode === 'save' ? t('save.do') : t('save.loadBtn'), 'primary small', `data-s="${s}" data-m="${mode}"`) : ''}${d && s !== 'auto' ? this.btn('delslot', '🗑', 'small', `data-s="${s}"`) : ''}</div></div>`;
    }).join('');
    return this.panel((mode === 'save' ? '💾 ' + t('save.titleSave') : '📂 ' + t('save.titleLoad')), `<div class="slots">${cards}</div>`);
  },
  // ---------- Настройки ----------
  r_settings() {
    const t = k => G.I18n.t(k), s = G.settings, tab = this.tab.settings;
    const tabs = ['audio', 'game', 'ui', 'lang'].map(k => `<button class="tab ${tab === k ? 'on' : ''}" data-a="stab" data-k="${k}">${t('set.tab.' + k)}</button>`).join('');
    const chk = k => `<label class="row"><span>${t('set.' + k)}</span><input type="checkbox" data-k="${k}" ${s[k] ? 'checked' : ''}><i class="sw"></i></label>`;
    const rng = (k, min, max, step, fmt) => `<label class="row"><span>${t('set.' + k)} <b id="v-${k}">${fmt(s[k])}</b></span><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${s[k]}"></label>`;
    const grp = (k, vals, lab) => `<div class="row"><span>${t('set.' + k)}</span><div class="seg">${vals.map(v => `<button class="${String(s[k]) === String(v) ? 'on' : ''}" data-a="seg" data-k="${k}" data-v="${v}">${lab(v)}</button>`).join('')}</div></div>`;
    const pct = v => Math.round(v * 100) + '%', id = v => v;
    let h = '';
    if (tab === 'audio') {
      const vs = G.Voice.list(), noVoice = !G.Voice.supported();
      h = chk('mute') + grp('voiceMode', ['normal', 'chip', 'hybrid', 'off'], v => t('set.vm.' + v)) + chk('musicOn') + rng('musicVol', 0, 1, 0.05, pct) + chk('sfxOn') + rng('sfxVol', 0, 1, 0.05, pct) + rng('voiceVol', 0, 1, 0.05, pct) + rng('voiceRate', 0.6, 1.6, 0.05, v => v.toFixed(2) + '×')
        + `<h4>${t('set.chipGroup')}</h4>` + rng('chipVol', 0, 1, 0.05, pct) + rng('chipSpeed', 0.5, 2, 0.1, v => v.toFixed(1) + '×') + rng('chipPitch', 0.5, 2, 0.05, v => v.toFixed(2) + '×') + rng('chipCrush', 0, 1, 0.05, pct)
        + `<label class="row"><span>${t('set.voiceName')}</span><select data-k="voiceName"><option value="">${t('set.auto')}</option>${vs.map(v => `<option value="${G.U.esc(v.name)}" ${s.voiceName === v.name ? 'selected' : ''}>${G.U.esc(v.name)}</option>`).join('')}</select></label>`
        + chk('voiceOnlyStory') + chk('voiceChoices') + `<div class="row">${this.btn('vtest', '🔊 ' + t('set.vtest'), 'small')}${noVoice ? `<small class="warn">${t('voice.unsupported')}</small>` : vs.length ? '' : `<small class="warn">${t('voice.noRu')}</small>`}</div>`;
    } else if (tab === 'game') {
      h = grp('textSpeed', [0, 1, 2, 3], v => t('set.ts' + v)) + chk('hints') + chk('autosave') + grp('difficulty', ['easy', 'normal', 'hard'], v => t('set.diff.' + v));
    } else if (tab === 'ui') {
      h = rng('uiScale', 80, 130, 5, v => v + '%') + grp('dlgFont', ['S', 'M', 'L'], id) + rng('dlgOpacity', 0, 100, 5, v => v + '%') + grp('dlgPos', ['bottom', 'top'], v => t('set.pos.' + v))
        + chk('dlgSprite') + grp('dlgSide', ['left', 'right'], v => t('set.side.' + v)) + grp('sprSize', ['S', 'M', 'L'], id)
        + `<h4>${t('set.hudGroup')}</h4>` + chk('showMinimap') + chk('hudTime') + chk('hudAvatar') + chk('hudQuest') + chk('hudButtons')
        + grp('theme', ['dark', 'light', 'camp'], v => t('set.th.' + v)) + grp('contrast', ['normal', 'high'], v => t('set.ct.' + v)) + chk('lowVision') + chk('reduceAnim') + chk('showFps')
        + `<div class="row">${this.btn('fs', '⛶ ' + t('set.fullscreen'), 'small')}${this.btn('uireset', '↺ ' + t('set.reset'), 'small')}</div>`;
    } else {
      h = `<div class="row"><span>${t('set.language')}</span><div class="seg">${['ru', 'en'].map(l => `<button class="${G.I18n.lang === l ? 'on' : ''}" data-a="setlang" data-v="${l}">${l === 'ru' ? 'Русский' : 'English'}</button>`).join('')}</div></div><p class="hint">${t('set.langHint')}</p><div class="author">✍ ${t('game.author')}: <b>(${t('game.authorName')})</b></div>`;
    }
    return this.panel('⚙ ' + t('set.title'), `<div class="tabs">${tabs}</div><div class="form">${h}</div>`, { cls: 'wide' });
  },
  // ---------- Журнал ----------
  r_journal() {
    const t = k => G.I18n.t(k), tab = this.tab.journal, Q = G.Quests, S = G.Game.S;
    const tabs = ['active', 'done', 'failed'].map(k => `<button class="tab ${tab === k ? 'on' : ''}" data-a="jtab" data-k="${k}">${t('jr.' + k)}</button>`).join('');
    const list = Q.DEF.filter(d => S.quests[d.id].st === (tab === 'active' ? 'active' : tab));
    const body = list.length ? list.map(d => {
      const q = S.quests[d.id], st = d.stages;
      const stages = st.map((x, i) => { const done = q.st === 'done' || i < q.s, now = q.st === 'active' && i === q.s; return `<li class="${done ? 'ok' : now ? 'now' : ''}">${done ? '✔' : now ? '➤' : '○'} ${G.U.esc(Q.stageText(d.id, i))}${now && x.n > 1 ? ` (${q.n}/${x.n})` : ''}</li>`; }).join('');
      return `<div class="quest ${d.type}"><div class="qh"><span class="badge">${t('jr.type.' + d.type)}</span><b>${G.U.esc(Q.title(d.id))}</b></div><p>${G.U.esc(Q.desc(d.id))}</p><ul>${stages}</ul>${d.dl && q.st === 'active' ? `<small>${t('jr.deadline', { day: d.dl })}</small>` : ''}</div>`;
    }).join('') : `<p class="hint">${t('jr.empty')}</p>`;
    return this.panel('📜 ' + t('jr.title'), `<div class="tabs">${tabs}</div><div class="quests">${body}</div>`, { cls: 'wide' });
  },
  // ---------- Карта ----------
  r_map() {
    const t = k => G.I18n.t(k);
    return this.panel('🗺 ' + t('map.title'), `<canvas id="bigmap" width="768" height="768"></canvas><div class="legend"><span>🔵 ${t('map.you')}</span><span>🟡 ${t('map.npc')}</span><span>❗ ${t('map.quest')}</span></div>`, { cls: 'mapp' });
  },
  // ---------- Отношения и инвентарь ----------
  r_chars() {
    const t = k => G.I18n.t(k), S = G.Game.S, tab = this.tab.chars;
    const tabs = ['rel', 'inv'].map(k => `<button class="tab ${tab === k ? 'on' : ''}" data-a="ctab" data-k="${k}">${t('ch.' + k)}</button>`).join('');
    let body;
    if (tab === 'rel') {
      body = '<div class="cards">' + G.NPCs.ORDER.map(id => {
        const d = G.NPCs.DEFS[id], r = Math.round(S.rel[id]), arcs = [1, 2, 3].filter(i => S.flags['arc_' + id + '_' + i]).length + (S.flags['arc_' + id] ? 1 : 0);
        return `<div class="card"><div class="cp">${G.Char.svg(d.app, { portrait: true, emo: r > 60 ? 'happy' : 'neutral', noShadow: true })}</div><div class="ci"><b>${G.I18n.npcName(id)}</b> <small>${d.age} · ${t('npc.' + id + '.role')}</small><div class="bar"><i style="width:${r}%"></i><em>♥ ${r}</em></div><p>${t('npc.' + id + '.trait')}</p><p class="sec">${r >= 50 ? '🔓 ' + t('npc.' + id + '.secret') : '🔒 ' + t('ch.locked')}</p><small>${t('ch.arc')}: ${arcs}/4</small></div></div>`;
      }).join('') + '</div>';
    } else {
      const items = Object.keys(S.inv).filter(k => S.inv[k] > 0);
      body = items.length ? '<div class="inv">' + items.map(k => `<div class="item"><span>${G.C.ICON[k] || '✨'}</span><div><b>${t('items.' + k)}${S.inv[k] > 1 ? ' ×' + S.inv[k] : ''}</b><small>${t('itemd.' + k)}</small></div></div>`).join('') + '</div>' : `<p class="hint">${t('ch.noitems')}</p>`;
    }
    return this.panel('♥ ' + t('ch.title'), `<div class="tabs">${tabs}</div>${body}`, { cls: 'wide' });
  },
  r_about() {
    const t = k => G.I18n.t(k); let e = []; try { e = JSON.parse(localStorage.getItem('lst_endings') || '[]'); } catch (x) {}
    return this.panel('ℹ ' + t('menu.about'), `<h3 class="brand">${t('gameTitle')}</h3><p>${t('about.text')}</p><div class="author">✍ ${t('game.author')}: <b>(${t('game.authorName')})</b></div><h4>${t('about.controls')}</h4><ul class="keys">${t('about.keys').map(k => `<li>${k}</li>`).join('')}</ul><h4>${t('about.endings')}</h4><div class="ends">${['good', 'neutral', 'bad', 'secret'].map(k => `<span class="${e.includes(k) ? 'on' : ''}">${e.includes(k) ? t('end.' + k + '.t') : '???'}</span>`).join('')}</div>`, { cls: 'wide' });
  },
  r_ending(p) {
    const t = k => G.I18n.t(k), id = p.id, S = G.Game.S;
    const rows = G.NPCs.ORDER.map(k => `<span>${G.I18n.npcName(k)} <b>♥ ${Math.round(S.rel[k])}</b></span>`).join('');
    return `<div class="panel glass ending ${id}"><small>${t('end.label')}</small><h1>${t('end.' + id + '.t')}</h1><p>${t('end.' + id + '.d')}</p><div class="rels">${rows}</div>${this.btn('tomenu', '🏠 ' + t('pause.menu'), 'primary')}</div>`;
  },

  // ---------- Обработка событий экранов ----------
  onClick(e) {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    const a = b.dataset.a; if (!a) return; G.Audio.ensure(); G.Audio.sfx('click');
    const g = G.Game, s = G.settings, d = b.dataset;
    switch (a) {
      case 'back': this.back(); break;
      case 'new': G.Audio.ensure(); g.newGame(); break;
      case 'continue': { const l = G.Save.latest(); if (l) this.loadSlot(l.slot); break; }
      case 'load': this.open('saves', { mode: 'load' }); break;
      case 'saves-save': this.open('saves', { mode: 'save' }); break;
      case 'saves-load': this.open('saves', { mode: 'load' }); break;
      case 'slot': if (d.m === 'save') { G.Save.write(+d.s) ? this.toast(G.I18n.t('save.ok')) : this.toast(G.I18n.t('save.err')); this.show('saves', { mode: 'save' }, false); } else this.loadSlot(d.s === 'auto' ? 'auto' : +d.s); break;
      case 'delslot': G.Save.del(+d.s); this.show('saves', this.cur.p, false); break;
      case 'custom': if (g.mode === 'menu') { if (!G.Save.hasAny() && !g.started) { /* новая игра: имя берётся из редактора */ } this.el.scr.innerHTML = ''; G.Custom.open(() => this.show('main')); } else { this.el.scr.innerHTML = ''; const c = this.cur; G.Custom.open(() => this.show(c.name, c.p)); } break;
      case 'settings': this.tab.settings = 'audio'; this.open('settings'); break;
      case 'about': this.open('about'); break;
      case 'journal': this.open('journal'); break;
      case 'map': this.open('map'); break;
      case 'chars': this.open('chars'); break;
      case 'resume': g.resume(); break;
      case 'tomenu': g.toMenu(); break;
      case 'exit': this.toast(G.I18n.t('ui.exitStub')); break;
      case 'lang': G.I18n.set(G.I18n.lang === 'ru' ? 'en' : 'ru'); break;
      case 'stab': this.tab.settings = d.k; this.show('settings', null, false); break;
      case 'jtab': this.tab.journal = d.k; this.show('journal', null, false); break;
      case 'ctab': this.tab.chars = d.k; this.show('chars', null, false); break;
      case 'seg': { const v = d.v; s[d.k] = (d.k === 'textSpeed') ? +v : v; if (d.k === 'voiceMode') { s.voiceOn = v !== 'off'; G.Voice.stop(); } G.Save.saveSettings(); this.applySettings(); this.show('settings', null, false); break; }
      case 'setlang': G.I18n.set(d.v); G.Voice.stop(); break;
      case 'vtest': { const m = G.Voice.mode(); if (m === 'chip') G.Voice.chipTest(); else { G.Voice.speak(G.I18n.t('set.vsample'), 'n', { story: true }); if (m === 'hybrid') G.Voice.chipTest(); } break; }
      case 'fs': { const de = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else if (de.requestFullscreen) de.requestFullscreen().catch(() => {}); break; }
      case 'uireset': ['uiScale', 'dlgFont', 'dlgOpacity', 'dlgPos', 'dlgSprite', 'dlgSide', 'sprSize', 'showMinimap', 'hudTime', 'hudButtons', 'hudAvatar', 'hudQuest', 'theme', 'contrast', 'lowVision', 'reduceAnim', 'showFps'].forEach(k => s[k] = G.Save.DEF[k]); G.Save.saveSettings(); this.applySettings(); this.show('settings', null, false); break;
    }
  },
  onInput(e) {
    const el = e.target; if (el.type !== 'range') return; const k = el.dataset.k, s = G.settings; s[k] = +el.value;
    const v = document.getElementById('v-' + k);
    if (v) v.textContent = ['musicVol', 'sfxVol', 'voiceVol', 'chipVol', 'chipCrush'].includes(k) ? Math.round(s[k] * 100) + '%' : ['voiceRate', 'chipPitch'].includes(k) ? s[k].toFixed(2) + '×' : k === 'chipSpeed' ? s[k].toFixed(1) + '×' : s[k] + '%';
    G.Save.saveSettings(); this.applySettings();
  },
  onChange(e) {
    const el = e.target, k = el.dataset.k, s = G.settings; if (!k) return;
    if (el.type === 'checkbox') { s[k] = el.checked; G.Save.saveSettings(); this.applySettings(); if (k === 'mute' || k === 'voiceOn') { if (s.mute || !s.voiceOn) G.Voice.stop(); this.refreshStatic(); } if (k === 'musicOn' || k === 'sfxOn' || k === 'mute') G.Audio.applyVolumes(); }
    else if (el.tagName === 'SELECT') { s[k] = el.value; G.Save.saveSettings(); }
  },
  loadSlot(slot) {
    const d = G.Save.read(slot); if (!d) return this.toast(G.I18n.t('save.err'));
    if (G.Game.mode === 'ui') { G.Game.mode = 'play'; G.Audio.resume(); G.Voice.resume(); }
    G.Game.begin(d); this.toast(G.I18n.t('save.loaded'));
  }
};
