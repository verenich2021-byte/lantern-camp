/* save.js — localStorage: настройки, кастомизация, 3 слота + автосейв */
G.Save = {
  DEF: {
    lang: 'ru', mute: false,
    musicOn: true, musicVol: 0.5, sfxOn: true, sfxVol: 0.7, voiceOn: true, voiceVol: 1, voiceRate: 1,
    voiceName: '', voiceOnlyStory: false, voiceChoices: true,
    voiceMode: 'normal', chipVol: 0.6, chipSpeed: 1, chipPitch: 1, chipCrush: 0.5,   // 8-бит голос
    dlgSprite: true, dlgSide: 'left', sprSize: 'M',                                  // спрайт персонажа в диалоге
    textSpeed: 1, hints: true, autosave: true, difficulty: 'normal',
    uiScale: 100, dlgFont: 'M', dlgOpacity: 85, dlgPos: 'bottom',
    showMinimap: true, hudTime: true, hudButtons: true, hudAvatar: true, hudQuest: true,
    theme: 'dark', contrast: 'normal', lowVision: false, reduceAnim: false, showFps: false
  },
  settings: null,

  loadSettings() {
    let s = {};
    try { s = JSON.parse(localStorage.getItem('lst_settings') || '{}'); } catch (e) { s = {}; }
    this.settings = Object.assign({}, this.DEF, s);
    G.settings = this.settings;
    return this.settings;
  },
  saveSettings() { try { localStorage.setItem('lst_settings', JSON.stringify(this.settings)); } catch (e) {} },

  loadCustom() {
    G.custom = G.Char.defaults();
    try {
      const c = JSON.parse(localStorage.getItem('lst_custom'));
      if (c) Object.assign(G.custom, c);
    } catch (e) {}
  },
  saveCustom() { try { localStorage.setItem('lst_custom', JSON.stringify(G.custom)); } catch (e) {} },

  key(slot) { return slot === 'auto' ? 'lst_auto' : 'lst_slot' + slot; },
  write(slot) {
    const data = {
      v: 1, ts: Date.now(), S: G.Game.snapshot(),
      custom: G.custom, settings: this.settings, lang: G.I18n.lang
    };
    try { localStorage.setItem(this.key(slot), JSON.stringify(data)); return true; } catch (e) { return false; }
  },
  read(slot) {
    try { return JSON.parse(localStorage.getItem(this.key(slot))); } catch (e) { return null; }
  },
  del(slot) { try { localStorage.removeItem(this.key(slot)); } catch (e) {} },
  slots() { return ['auto', 1, 2, 3]; },
  hasAny() { return this.slots().some(s => !!this.read(s)); },
  latest() {
    let best = null;
    this.slots().forEach(s => { const d = this.read(s); if (d && (!best || d.ts > best.d.ts)) best = { slot: s, d }; });
    return best;
  }
};
