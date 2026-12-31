'use strict';
// Обращение к игроку. Только отрисовка и звук, физика и выбор оружия остаются у уровня.
G.Impatient = (() => {
  let tail, sheet, owner, level, part, row, elapsed = 0, line = '', next = 0;
  const phrases = ['Эй, ты там уснул?', 'Ну?! Долго ещё?', 'А играть кто будет?', 'Я тебя вообще-то вижу!', 'Кнопки заело, что ли?'];
  const guns = { rifle: 10, pist: 11, mini: 12, plasma: 13, rocket: 14, seed: 15 };
  const outfits = { valera3: 2, valera3swat: 3, valera4m: 3, valera4: 4, valera4fist: 5,
    valera3gun: 6, valera4green: 7, valera6: 8, valera6w: 9, valera7: 8 };
  const keys = ['left','right','up','down','jump','punch','throw','switch','start','pause'];
  const start = 3.2, end = 2.85, repeat = 12;
  const beats = [0.68, 1.20, 1.86];

  function reset() {
    tail = null; elapsed = 0;
    owner = level = part = null;
    line = '';
  }
  function frame(t) {
    if (t < 0.16 || t >= 2.68) return 0;
    for (const b of beats) {
      if (t >= b - 0.17 && t < b) return 2;
      if (t >= b && t < b + 0.17) return 3;
    }
    return 1;
  }
  function track(lv, p, outfit, dt) {
    if (!p || p.dead || p.inv > 0 || p.hp <= 0) return reset();
    const phase = lv.partName || lv.mode || lv.stage;
    if (owner !== p || level !== lv || part !== phase || row !== outfit) {
      reset(); owner = p; level = lv; part = phase; row = outfit;
    }
    const t = elapsed - start;
    elapsed += dt;
    if (t < 0 && t + dt >= 0) line = phrases[next++ % phrases.length];
    if (t < 0.22 && t + dt >= 0.22) Sound.play('grumble');
    for (const b of beats) if (t < b && t + dt >= b) Sound.play('stomp');
    if (t + dt >= repeat) elapsed -= repeat;
  }
  function update(lv, dt) {
    const id = Pager.levelId(lv), I = G.Input;
    if (!sheet || !lv.canPause || lv.loading || lv.dead || lv.done || lv.fadeIn > 0 ||
        lv.endT > 0 || lv.exitT > 0 || lv.tvT > 0 || lv.P?.cine || Scene.dialog || !Pager.live(lv) ||
        keys.some(k => I.held(k) || I.pressed(k))) return reset();
    if (id === 8) {
      const p = lv.pl;
      if (!p || p.st !== 'idle' || p.moving || p.fireAnim > 0 || L8.mouse.down) return reset();
      return track(lv, p, 10, dt);
    }
    // В машине, капсуле и воздухе — отдельная реплика со спрайтом в углу.
    if (id === 5) return lv.mode === 'count' ? reset() : track(lv, lv.pl, 5, dt);
    if (id === 9 && lv.partName === 'tun') return track(lv, lv.P, 10, dt);
    if (id === 10 && lv.partName !== 'run') {
      const p = lv.P;
      if (!['jet','mid','sea'].includes(lv.partName) || !p || p.grab || p.eat || p.M?.eat || p.B?.hp <= 0) return reset();
      return track(lv, p, 8, dt);
    }
    if (id >= 9) {
      if (lv.partName === 'arrive') return reset();
      const p = L9.PARTS.lab;
      if (!p.onG || p.st !== 'stand' || p.hide || p.web > 0 || p.fireA > 0 || Math.abs(p.vx) > 4) return reset();
      return track(lv, p, guns[p.weap] ?? 10, dt);
    }
    const area = lv.mode === 'boss' ? lv.arena : lv[lv.mode], p = area?.player;
    if (!p?.controls || !p.onGround || p.forcePose || p.hidden || p.held || p.stuck || p.sunk || p.voidClip ||
        p.visible === false || p.auto || p.seq || (p.doorD ?? 99) < 34 || p.atk || p.fireA > 0 || p.crouch ||
        p.hurtT > 0 || p.pickT > 0 || area.hidePlayer || area.fade > 0.02 || area.respawning ||
        !['stand','bIdle'].includes(p.anim) || Math.abs(p.vx) > 4 || G.bubbles.some(b => b.target === p)) return reset();
    track(lv, p, p.hasRifle?.() ? 10 : (outfits[p.animSet] ?? (p.bottleHits > 0 ? 1 : 0)), dt);
  }
  function sprite(c, r, t, x, y, facing = 1, scale = 1) {
    c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(facing * scale * (G.TX || 1), scale);
    c.imageSmoothingEnabled = false;
    c.drawImage(sheet, frame(t)*272, r*180, 272,180, -68,-90,136,90);
    c.restore();
  }
  function draw(c,p,x,y,facing=1,scale=1) {
    const t = elapsed - start;
    if (!owner || owner !== p || t < 0 || t >= end) return false;
    sprite(c,row,t,x,y,facing,scale*G.Rewards.size());
    if (t >= 0.22 && t < 2.57) {
      // Камера уровня и масштаб мобильного холста уже применены.
      const m = c.getTransform();
      tail = [(m.a*x + m.e)/2, (m.d*(y-88*scale) + m.f)/2];
    }
    return true;
  }
  function aside(c,lv) {
    if (lv !== level) return;
    if (lv.id === 5 || (lv.id === 9 && part === 'tun') || (lv.id === 10 && part !== 'run'))
      draw(c,owner,72,224,1,0.86);
    if (tail) { G.drawBubble(c,tail[0],tail[1],line,{top:34}); tail = null; }
  }
  async function load() { sheet = await G.loadImage('assets/spr/valera_wait.png'); }
  return { load, reset, update, draw, aside, sprite, frame };
})();
