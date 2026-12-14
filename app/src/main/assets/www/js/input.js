/* input.js — клавиатура (WASD/стрелки, E, Esc, M, J, Tab), мышь, тач */
G.Input = {
  keys: {}, handlers: {}, joy: { x: 0, y: 0 },
  on(name, fn) { (this.handlers[name] = this.handlers[name] || []).push(fn); },
  emit(name, a) { (this.handlers[name] || []).forEach(f => f(a)); },

  init() {
    const map = { KeyE: ['interact', 'advance'], Space: ['advance'], Enter: ['advance'], Escape: ['esc'], KeyM: ['map'], KeyJ: ['journal'], Tab: ['chars'], KeyN: ['mute'] };
    addEventListener('keydown', e => {
      const tg = e.target;
      if (tg && tg.tagName === 'INPUT' && tg.type === 'text') { if (e.code === 'Escape') tg.blur(); return; }
      const c = e.code;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(c)) e.preventDefault();
      if (e.repeat) return;
      this.keys[c] = true;
      if (map[c]) map[c].forEach(n => this.emit(n));
      const m = /^Digit([1-4])$/.exec(c); if (m) this.emit('num', +m[1] - 1);
    });
    addEventListener('keyup', e => { this.keys[e.code] = false; });
    addEventListener('blur', () => { this.keys = {}; this.joy = { x: 0, y: 0 }; });
    this.initTouch();
  },
  // Направление движения −1..1
  dir() {
    const k = this.keys; let x = 0, y = 0;
    if (k.KeyA || k.ArrowLeft) x -= 1; if (k.KeyD || k.ArrowRight) x += 1;
    if (k.KeyW || k.ArrowUp) y -= 1; if (k.KeyS || k.ArrowDown) y += 1;
    x += this.joy.x; y += this.joy.y;
    const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
    return { x, y };
  },
  initTouch() {
    if (!(window.matchMedia && matchMedia('(pointer: coarse)').matches)) return;
    const box = document.createElement('div'); box.id = 'touch';
    box.innerHTML = '<div id="joy"><div id="knob"></div></div><button id="btnE">E</button><button id="btnP">⏸</button>';
    document.body.appendChild(box);
    const joy = box.querySelector('#joy'), knob = box.querySelector('#knob');
    const upd = t => {
      const r = joy.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      let dx = (t.clientX - cx) / (r.width / 2), dy = (t.clientY - cy) / (r.height / 2); const l = Math.hypot(dx, dy);
      if (l > 1) { dx /= l; dy /= l; }
      this.joy = { x: Math.abs(dx) < 0.2 ? 0 : dx, y: Math.abs(dy) < 0.2 ? 0 : dy };
      knob.style.transform = `translate(${dx * 30}px,${dy * 30}px)`;
    };
    joy.addEventListener('touchstart', e => { e.preventDefault(); upd(e.touches[0]); }, { passive: false });
    joy.addEventListener('touchmove', e => { e.preventDefault(); upd(e.touches[0]); }, { passive: false });
    joy.addEventListener('touchend', () => { this.joy = { x: 0, y: 0 }; knob.style.transform = ''; });
    box.querySelector('#btnE').addEventListener('touchstart', e => { e.preventDefault(); this.emit('interact'); this.emit('advance'); }, { passive: false });
    box.querySelector('#btnP').addEventListener('touchstart', e => { e.preventDefault(); this.emit('esc'); }, { passive: false });
  }
};
