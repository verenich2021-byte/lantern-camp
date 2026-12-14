/* i18n.js — локализация RU/EN, переключение на лету, шаблоны {player}{day}{time}{npc}{relation} */
G.I18n = {
  lang: 'ru',
  listeners: [],
  path(o, key) { return key.split('.').reduce((a, k) => (a == null ? a : a[k]), o); },
  raw(key) {
    let v = this.path(G.lang[this.lang], key);
    if (v == null) v = this.path(G.lang.en, key);
    return v;
  },
  t(key, vars) {
    const v = this.raw(key);
    if (v == null) return key;
    return typeof v === 'string' ? this.fmt(v, vars) : v;
  },
  fmt(s, vars) {
    const d = {
      player: (G.custom && G.custom.name) || '',
      day: G.Game && G.Game.S ? G.Game.day() : 1,
      time: G.Game && G.Game.S ? G.Game.timeStr() : ''
    };
    vars = Object.assign(d, vars || {});
    return String(s).replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
  },
  npcName(id) {
    if (id === 'p') return (G.custom && G.custom.name) || '';
    if (id === 'n') return '';
    return this.t('npc.' + id + '.n');
  },
  // Сцена: массив строк диалога с подстановкой шаблонов
  scene(id) { return this.raw('scenes.' + id) || []; },
  set(l) {
    if (!G.lang[l]) return;
    this.lang = l;
    G.settings.lang = l;
    G.Save.saveSettings();
    document.documentElement.lang = l;
    document.title = this.t('ui.title');
    this.listeners.forEach(f => { try { f(l); } catch (e) { console.error(e); } });
  },
  onChange(fn) { this.listeners.push(fn); }
};
