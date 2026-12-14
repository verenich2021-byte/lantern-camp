/* voice.js — озвучка: Web Speech API (голоса RU/EN) + «8-бит» чип-голос (бипы на символы через биткраш), режимы normal/chip/hybrid/off */
G.Voice = {
  voices: [], warned: false, token: 0, chipG: null, shaper: null, lp: null, crushKey: null, lastBlip: 0,
  // 8-бит профили: f — базовая частота (Гц), w — форма волны, j — разброс высоты (полутона), len — длина бипа (с)
  CHIP: {
    viktor: { f: 105, w: 'square', j: 3, len: .055 }, lena: { f: 250, w: 'sawtooth', j: 5, len: .045 }, artem: { f: 190, w: 'square', j: 7, len: .04 },
    sonya: { f: 340, w: 'triangle', j: 4, len: .07 }, kirill: { f: 82, w: 'sawtooth', j: 2, len: .06 }, dasha: { f: 430, w: 'square', j: 8, len: .035 },
    vera: { f: 300, w: 'triangle', j: 6, len: .09 }, n: { f: 150, w: 'square', j: 2, len: .045 }
  },
  PENTA: [0, 2, 4, 7, 9, 12, 14],
  // Режим голоса: normal | chip | hybrid | off
  mode() { const s = G.settings; return s.voiceOn === false ? 'off' : (s.voiceMode || 'normal'); },
  // Профили голосов: pitch (0..2), rate, pause (сек. перед репликой)
  PROFILES: {
    viktor: { pitch: 0.75, rate: 0.95, pause: 0.25 }, lena: { pitch: 1.15, rate: 1.0, pause: 0.1 },
    artem: { pitch: 1.0, rate: 1.15, pause: 0 }, sonya: { pitch: 1.3, rate: 0.88, pause: 0.3 },
    kirill: { pitch: 0.65, rate: 1.0, pause: 0.1 }, dasha: { pitch: 1.55, rate: 1.2, pause: 0 },
    vera: { pitch: 1.4, rate: 0.8, pause: 0.4 }, n: { pitch: 0.95, rate: 0.92, pause: 0.2 }
  },
  supported() { return 'speechSynthesis' in window; },
  init() {
    if (!this.supported()) return;
    this.load();
    speechSynthesis.onvoiceschanged = () => { this.load(); if (G.UI && G.UI.cur && G.UI.cur.name === 'settings') G.UI.show('settings', G.UI.cur.p, false); };
  },
  load() { this.voices = speechSynthesis.getVoices() || []; },
  code() { return G.I18n.lang === 'ru' ? 'ru' : 'en'; },
  list() { const c = this.code(); return this.voices.filter(v => v.lang.toLowerCase().startsWith(c)); },
  pick() {
    const c = this.code(), nm = G.settings.voiceName;
    if (nm) { const v = this.voices.find(v => v.name === nm && v.lang.toLowerCase().startsWith(c)); if (v) return v; }
    let v = this.voices.find(v => v.lang.toLowerCase().startsWith(c) && /google|microsoft|natural/i.test(v.name)) || this.list()[0];
    if (!v && c === 'ru') {   // Фолбэк: английский голос + уведомление
      if (!this.warned) { this.warned = true; if (G.UI) G.UI.toast(G.I18n.t('voice.noRu')); }
      v = this.voices.find(v => /^en/i.test(v.lang));
    }
    return v || null;
  },
  profile(who) {
    if (who === 'p') { const k = (G.custom && G.custom.voice) || 1; return { pitch: [0.8, 1.05, 1.35][k] || 1, rate: 1, pause: 0.05 }; }
    return this.PROFILES[who] || this.PROFILES.n;
  },
  // opts.story === false → реплика свободного разговора; opts.choice → озвучка выбора
  speak(text, who, opts) {
    opts = opts || {};
    const s = G.settings;
    const md = this.mode();
    if (!this.supported() || md === 'off' || md === 'chip' || s.mute || !text) return;   // в чип-режиме речи нет — только бипы
    if (s.voiceOnlyStory && opts.story === false) return;
    if (opts.choice && !s.voiceChoices) return;
    this.stop();
    const my = ++this.token, p = this.profile(who);
    const u = new SpeechSynthesisUtterance(String(text).replace(/[\u{1F000}-\u{1FFFF}☀-➿♥💔]/gu, ''));
    const v = this.pick();
    u.lang = G.I18n.lang === 'ru' ? 'ru-RU' : 'en-US';
    if (v) { u.voice = v; if (G.I18n.lang === 'ru' && !v.lang.toLowerCase().startsWith('ru')) u.lang = v.lang; }
    u.volume = G.U.clamp(s.voiceVol, 0, 1); u.rate = G.U.clamp(p.rate * s.voiceRate, 0.5, 2); u.pitch = G.U.clamp(p.pitch, 0, 2);
    setTimeout(() => { if (my === this.token && !s.mute) speechSynthesis.speak(u); }, 40 + p.pause * 1000);
  },
  stop() { this.token++; if (this.supported()) speechSynthesis.cancel(); },
  pause() { if (this.supported()) speechSynthesis.pause(); },
  resume() { if (this.supported()) speechSynthesis.resume(); },

  // ---------- «8-бит» чип-голос ----------
  chipProfile(who) {
    if (who === 'p') { const k = (G.custom && G.custom.voice) || 1; return { f: [120, 185, 290][k] || 185, w: 'square', j: 5, len: .05 }; }
    return this.CHIP[who] || this.CHIP.n;
  },
  // Цепочка: osc → env → WaveShaper (квантование = биткраш) → lowpass (имитация низкой частоты дискретизации) → chipG
  chipInit() {
    const A = G.Audio; if (!A.ensure()) return false; const c = A.ctx;
    if (!this.chipG) { this.chipG = c.createGain(); this.shaper = c.createWaveShaper(); this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.shaper.connect(this.lp); this.lp.connect(this.chipG); this.chipG.connect(A.master); }
    const s = G.settings, cr = G.U.clamp(s.chipCrush, 0, 1), key = cr.toFixed(2);
    if (key !== this.crushKey) {   // перестроить кривую квантования: 8 бит → 3 бита
      this.crushKey = key; const bits = Math.round(8 - cr * 5), lv = Math.pow(2, bits) / 2, n = 2048, cv = new Float32Array(n);
      for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; cv[i] = Math.round(x * lv) / lv; }
      this.shaper.curve = cv; this.lp.frequency.value = 9500 - cr * 6800;
    }
    this.chipG.gain.value = s.mute ? 0 : G.U.clamp(s.chipVol, 0, 1) * (this.mode() === 'hybrid' ? 0.55 : 1) * 0.5;
    return true;
  },
  // Один «бип»: ch — символ (определяет ноту), who — говорящий, force — без лимита частоты
  blip(ch, who, force) {
    const md = this.mode(), s = G.settings; if ((md !== 'chip' && md !== 'hybrid') || s.mute) return;
    if (!this.chipInit()) return;
    const c = G.Audio.ctx, now = c.currentTime, minGap = 1 / Math.min(20, 10 * G.U.clamp(s.chipSpeed, 0.4, 2));   // максимум 20 бипов/с
    if (!force && now - this.lastBlip < minGap) return; this.lastBlip = now;
    const p = this.chipProfile(who), code = ch.toLowerCase().charCodeAt(0) || 0, vow = /[аеёиоуыэюяaeiou]/i.test(ch) ? 2 : 0;
    const semi = this.PENTA[(code + vow) % this.PENTA.length] + (code % 3 === 0 ? 0 : (code % p.j) - p.j / 2) * 0.5;
    const f = p.f * G.U.clamp(s.chipPitch, 0.5, 2) * Math.pow(2, semi / 12);
    const o = c.createOscillator(), g = c.createGain(), len = p.len / G.U.clamp(s.chipSpeed, 0.5, 2) * 1.1;
    o.type = p.w; o.frequency.setValueAtTime(f, now); o.frequency.setValueAtTime(f * (vow ? 1.06 : 0.97), now + len * 0.5);
    g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(0.9, now + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, now + len);
    o.connect(g); g.connect(this.shaper); o.start(now); o.stop(now + len + 0.02);
  },
  // Вызывается печатной машинкой: на каждый новый символ (кроме пробелов) — бип; знаки препинания дают паузу
  blips(chunk, who) {
    const md = this.mode(); if (md !== 'chip' && md !== 'hybrid') return;
    for (const ch of chunk) { if (/\s/.test(ch)) continue; if (/[.,!?…:;—-]/.test(ch)) { this.lastBlip = G.Audio.ctx ? G.Audio.ctx.currentTime + 0.05 : 0; continue; } this.blip(ch, who); }
  },
  // Короткий тестовый «чип-голос» для кнопки в настройках
  chipTest() { const t = G.I18n.t('set.vsample'); [...t].forEach((ch, i) => setTimeout(() => /\s/.test(ch) ? 0 : this.blip(ch, 'viktor', true), i * 70)); }
};
