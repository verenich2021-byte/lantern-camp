/* audio.js — Web Audio: процедурная музыка по локациям, UI-звуки (8-бит, квадратные тоны), шаги, эмоции */
G.Audio = {
  ctx: null, master: null, musicG: null, sfxG: null, trackG: null, trackKey: null,
  paused: false, timer: null, step: 0, nextT: 0, noiseBuf: null,

  // Профили музыки: root — MIDI-нота тоники, scale — полутона, prog — смещения аккордов
  MUSIC: {
    menu:    { root: 57, scale: [0, 2, 4, 7, 9], prog: [0, 5, -3, 7], third: 4, bpm: 64, dens: 0.35, wave: 'sine' },
    plaza:   { root: 55, scale: [0, 2, 4, 7, 9], prog: [0, 5, 7, 5], third: 4, bpm: 78, dens: 0.4, wave: 'triangle' },
    tents:   { root: 52, scale: [0, 2, 4, 7, 9], prog: [0, 7, 5, 0], third: 4, bpm: 70, dens: 0.3, wave: 'sine' },
    canteen: { root: 60, scale: [0, 2, 4, 5, 7, 9], prog: [0, 5, 7, 0], third: 4, bpm: 104, dens: 0.55, wave: 'triangle' },
    pier:    { root: 53, scale: [0, 2, 4, 6, 7, 9], prog: [0, 4, 2, 7], third: 4, bpm: 60, dens: 0.3, wave: 'sine' },
    trail:   { root: 50, scale: [0, 3, 5, 7, 10], prog: [0, -2, 3, -5], third: 3, bpm: 62, dens: 0.28, wave: 'sine' },
    lodge:   { root: 47, scale: [0, 3, 5, 6, 7, 10], prog: [0, 1, 0, -2], third: 3, bpm: 52, dens: 0.2, wave: 'triangle' },
    tower:   { root: 49, scale: [0, 1, 5, 6, 10], prog: [0, 6, 1, 5], third: 3, bpm: 56, dens: 0.25, wave: 'sine' },
    dock:    { root: 48, scale: [0, 3, 5, 7, 10], prog: [0, 3, -2, 5], third: 3, bpm: 50, dens: 0.18, wave: 'sine' },
    ending_good: { root: 57, scale: [0, 2, 4, 7, 9], prog: [0, 5, 7, 4], third: 4, bpm: 72, dens: 0.5, wave: 'triangle' },
    ending_sad:  { root: 52, scale: [0, 3, 5, 7, 10], prog: [0, -2, 3, -4], third: 3, bpm: 54, dens: 0.3, wave: 'sine' }
  },

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      const c = this.ctx = new AC();
      this.master = c.createGain(); this.master.gain.value = 0.9;
      const comp = c.createDynamicsCompressor();
      this.master.connect(comp); comp.connect(c.destination);
      this.musicG = c.createGain(); this.sfxG = c.createGain();
      this.musicG.connect(this.master); this.sfxG.connect(this.master);
      const len = c.sampleRate * 0.5, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
      this.applyVolumes();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return true;
  },
  applyVolumes() {
    if (!this.ctx) return;
    const s = G.settings, t = this.ctx.currentTime;
    const mv = (s.mute || !s.musicOn || this.paused) ? 0 : s.musicVol * 0.55;
    const sv = (s.mute || !s.sfxOn) ? 0 : s.sfxVol;
    this.musicG.gain.setTargetAtTime(mv, t, 0.08);
    this.sfxG.gain.setTargetAtTime(sv, t, 0.03);
  },
  mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); },

  tone(f, d, o) {
    const c = this.ctx; if (!c) return; o = o || {};
    const t = o.t || c.currentTime, osc = c.createOscillator(), g = c.createGain();
    osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(f, t);
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.slide), t + d);
    const v = o.vol == null ? 0.3 : o.vol, a = o.attack || 0.01;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    osc.connect(g); g.connect(o.dest || this.sfxG);
    osc.start(t); osc.stop(t + d + 0.05);
  },
  noise(d, vol, freq) {
    const c = this.ctx; if (!c) return;
    const src = c.createBufferSource(); src.buffer = this.noiseBuf;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 800; f.Q.value = 0.8;
    const g = c.createGain(), t = c.currentTime;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    src.connect(f); f.connect(g); g.connect(this.sfxG); src.start(t); src.stop(t + d + 0.05);
  },

  // Звуковые эффекты
  sfx(name, arg) {
    if (!this.ensure()) return;
    const s = G.settings; if (s.mute || !s.sfxOn) return;
    const seq = (notes, step, type, vol) => notes.forEach((n, i) => this.tone(this.mtof(n), 0.3, { type: type || 'sine', vol: vol || 0.2, t: this.ctx.currentTime + i * step }));
    switch (name) {
      case 'click': seq([76, 83], 0.035, 'square', 0.1); break;
      case 'hover': this.tone(1320, 0.04, { type: 'square', vol: 0.035 }); break;
      case 'pose': seq([72, 79, 84], 0.04, 'square', 0.07); break;   // смена позы/эмоции
      case 'open': seq([64, 71, 76], 0.045, 'square', 0.08); break;
      case 'close': seq([76, 71, 64], 0.045, 'square', 0.08); break;
      case 'step': this.noise(0.05, 0.12, 300 + Math.random() * 300); break;
      case 'type': this.tone(arg || 420, 0.03, { type: 'square', vol: 0.025 }); break;
      case 'dialog': seq([67, 74], 0.05, 'square', 0.08); break;
      case 'rel_up': seq([72, 76, 79], 0.07, 'sine', 0.16); break;
      case 'rel_down': seq([62, 58], 0.1, 'triangle', 0.16); break;
      case 'quest_new': seq([67, 72, 76], 0.09, 'triangle', 0.18); break;
      case 'quest_step': seq([72, 79], 0.08, 'sine', 0.16); break;
      case 'quest_done': seq([60, 67, 72, 76, 84], 0.09, 'triangle', 0.2); break;
      case 'quest_fail': seq([60, 55, 50], 0.12, 'sawtooth', 0.08); break;
      case 'notify': seq([76, 83], 0.07, 'sine', 0.12); break;
      case 'pickup': seq([79, 84], 0.05, 'sine', 0.18); break;
      case 'sleep': seq([64, 60, 55, 52], 0.2, 'sine', 0.12); break;
      case 'fanfare': seq([60, 64, 67, 72, 76, 79, 84], 0.14, 'triangle', 0.2); break;
      case 'sad': seq([69, 65, 62, 57], 0.25, 'sine', 0.16); break;
    }
  },

  // Музыка: сменить трек (плавный кроссфейд)
  play(key) {
    if (!this.ensure()) return;
    if (this.trackKey === key) return;
    const c = this.ctx;
    if (this.trackG) { const og = this.trackG; og.gain.setTargetAtTime(0, c.currentTime, 0.6); setTimeout(() => { try { og.disconnect(); } catch (e) {} }, 3500); }
    this.trackKey = key;
    this.trackG = c.createGain(); this.trackG.gain.value = 0;
    this.trackG.gain.setTargetAtTime(1, c.currentTime, 0.8);
    this.trackG.connect(this.musicG);
    this.step = 0; this.nextT = c.currentTime + 0.15;
    if (!this.timer) this.timer = setInterval(() => this.tick(), 120);
  },
  stopMusic() { if (this.trackG) this.trackG.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3); this.trackKey = null; },
  tick() {
    if (this.paused || !this.trackKey || !this.ctx) return;
    const m = this.MUSIC[this.trackKey]; if (!m) return;
    const spb = 60 / m.bpm / 2;
    if (this.nextT < this.ctx.currentTime - 0.5) this.nextT = this.ctx.currentTime + 0.05;
    while (this.nextT < this.ctx.currentTime + 0.5) { this.note(m, this.step, this.nextT, spb); this.step++; this.nextT += spb; }
  },
  note(m, s, t, spb) {
    const night = G.Game && G.Game.S && G.Game.isNight && G.Game.isNight();
    const dest = this.trackG, root = m.root + m.prog[((s / 16) | 0) % m.prog.length];
    if (s % 16 === 0) [0, m.third, 7].forEach(iv => this.tone(this.mtof(root + iv), spb * 17, { type: 'sine', vol: night ? 0.05 : 0.07, attack: 1.6, dest, t }));
    if (s % 8 === 0) this.tone(this.mtof(root - 12), spb * 6, { type: 'sine', vol: 0.12, attack: 0.05, dest, t });
    if (Math.random() < m.dens * (night ? 0.7 : 1) && s % 2 === 0) {
      const deg = m.scale[(Math.random() * m.scale.length) | 0], oct = Math.random() < 0.35 ? 12 : 0;
      this.tone(this.mtof(root + deg + oct + 12), spb * 3, { type: m.wave, vol: 0.09, attack: 0.02, dest, t });
    }
  },
  pause() { this.paused = true; this.applyVolumes(); },
  resume() { this.paused = false; if (this.ctx) this.nextT = this.ctx.currentTime + 0.1; this.applyVolumes(); }
};
