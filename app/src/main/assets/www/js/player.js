/* player.js — игрок: движение, плавная анимация шага, звук шагов, внешний вид из кастомизации */
G.Player = {
  x: 0, y: 0, dir: 1, moving: false, anim: 0, emo: 'neutral', scale: 1, hw: 8, hh: 4, stepT: 0,
  get app() { return G.custom; },
  reset(tx, ty) { this.x = tx * G.C.TILE; this.y = ty * G.C.TILE; this.moving = false; this.anim = 0; },
  update(dt) {
    const v = G.Input.dir(), sp = G.C.PLAYER_SPEED;
    this.moving = Math.hypot(v.x, v.y) > 0.05;
    if (this.moving) {
      G.World.move(this, v.x * sp * dt, v.y * sp * dt, this.hw, this.hh);
      if (Math.abs(v.x) > 0.1) this.dir = v.x < 0 ? -1 : 1;
      this.anim += dt;
      this.stepT -= dt;
      if (this.stepT <= 0) { this.stepT = 0.28; G.Audio.sfx('step'); }
    } else { this.anim = 0; this.stepT = 0; }
  }
};
