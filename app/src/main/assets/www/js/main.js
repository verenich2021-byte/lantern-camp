/* main.js — инициализация и запуск главного меню */
(function () {
  function boot() {
    try {
      G.Save.loadSettings();
      G.Char.cache = {};
      G.Save.loadCustom();
      G.I18n.lang = G.settings.lang === 'en' ? 'en' : 'ru';
      document.documentElement.lang = G.I18n.lang;
      G.World.build();
      G.R.init();
      G.Input.init();
      G.Voice.init();
      G.Dialogue.init();
      G.UI.init();
      G.Game.mode = 'menu';
      G.UI.show('main');
      // Звук разрешён браузером только после жеста — запускаем музыку меню при первом взаимодействии
      const unlock = () => { G.Audio.ensure(); if (G.Game.mode === 'menu') G.Audio.play('menu'); };
      ['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, unlock, { once: true }));
      addEventListener('beforeunload', () => { if (G.Game.started) G.Game.autosave(); });
      document.addEventListener('visibilitychange', () => { if (document.hidden && G.Game.mode === 'play') G.Game.openUI('pause'); });
      requestAnimationFrame(t => { G.Game.last = t; G.Game.frame(t); });
      setTimeout(() => { const b = document.getElementById('boot'); if (b) { b.classList.add('off'); setTimeout(() => b.remove(), 900); } }, 1300);   // загрузочный экран (yurt)
    } catch (e) {
      console.error(e);
      document.body.insertAdjacentHTML('beforeend', '<pre style="position:fixed;inset:0;background:#200;color:#fcc;padding:20px;z-index:99">' + String(e.stack || e) + '</pre>');
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
