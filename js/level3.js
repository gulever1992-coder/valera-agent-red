'use strict';
// ============ УРОВЕНЬ 3: «ГЛЮКИ» — квартира Валеры, полная насекомых ============
const L3 = {};
G.L3 = L3;
L3.GROUND = 300;
L3.ROOMS = [
  { key: 'wall_corridor', name: 'КОРИДОР', x0: 0, x1: 3600 },
  { key: 'wall_kitchen', name: 'КУХНЯ', x0: 3600, x1: 6400 },
  { key: 'wall_living', name: 'ГОСТИНАЯ', x0: 6400, x1: 9800 },
  { key: 'wall_balcony', name: 'БАЛКОН', x0: 9800, x1: 12400 },
  { key: 'wall_bedroom', name: 'СПАЛЬНЯ', x0: 12400, x1: 15400 },
];
L3.W = 15400; L3.WCX = L3.W - 110; // стена с дверью в туалет
// камера 1:1, как в уровнях 1-2: стена нарисована на весь кадр в масштабе Валеры
// (потолок — верхние 15% кадра, ноги стоят на 83%)
L3.Z = 1; L3.CAMY = 0; L3.CEIL = 54; L3.VW = W;
// облако газа из нарисованных клубов
// лужа кислоты лежит на полу: приплюснута по вертикали
L3.drawPuddle = function (c, x, gy, w, fr, alpha = 1) {
  c.save(); c.translate(x, gy + 7); c.scale(1, 0.45);
  Spr.draw(c, 'acid', fr, 0, 0, 1, { scale: w / 72, alpha });
  c.restore();
};
L3.drawCloud = function (c, cl, cx, cy) {
  const k = Math.max(0, 1 - cl.t / cl.life), row = cl.row == null ? 0 : cl.row;
  if (!cl.puffs) { cl.puffs = []; for (let i = 0; i < 5; i++) cl.puffs.push({ dx: U.rand(-1, 1) * cl.r * 0.7, dy: U.rand(-18, 18), fr: U.randi(0, 3), ph: Math.random() * 6 }); }
  c.save(); c.globalAlpha = Math.min(1, k * 2) * 0.85;
  for (const p of cl.puffs) Spr.drawC(c, 'gas', row * 4 + p.fr, cl.x + p.dx - cx, cl.y + p.dy - cy + Math.sin(G.t * 2 + p.ph) * 3, Math.sin(G.t + p.ph) * 0.2, (cl.r / 48) * (0.9 + (1 - k) * 0.4));
  c.restore();
};
L3.img = {};
// Если даже повторная загрузка фона не удалась, восстановим его в игре,
// не перезагружая уровень и не теряя прогресс игрока.
const wallRetry = new Map();
L3.ensureWall = function (key) {
  const meta = window.WALLS3 && window.WALLS3[key];
  if (!meta || L3.img[key]) return;
  const now = Date.now(), state = wallRetry.get(key);
  if (state && (state.pending || now < state.after)) return;
  const next = { pending: true, after: 0 };
  wallRetry.set(key, next);
  G.loadImage(meta.img, true).then(img => {
    if (img) L3.img[key] = img;
  }).finally(() => { next.pending = false; next.after = Date.now() + 4000; });
};
L3.load = async function () {
  const W3 = window.WALLS3 || {};
  await Promise.all(Object.keys(W3).map(async k => { L3.img[k] = await G.loadImage(W3[k].img, true); }));
  const extra = ['boss2_bg', 'boss_read2', 'boss_room', 'boss_read', 'comic1', 'comic2', 'comic3', 'comic4', 'comic5', 'comic6', 'comic7'];
  await Promise.all(extra.map(async k => { L3.img[k] = await G.loadImage('assets/' + k + '.jpg'); }));
  L3.img.p_roach = await G.loadImage('assets/spr/p_roach.png');
  if (G.portraits) G.portraits.roach = L3.img.p_roach;
};

// ---------- анимации Валеры-рэмбо ----------
Spr.ANIM.valera3 = {
  stand: { fr: [['v4_act', 0]], fps: 1 }, angry: { fr: [['v4_act', 6]], fps: 1 },
  run: { fr: [0, 1, 2, 3].map(i => ['v4_run', i]), fps: 9 }, walk: { fr: [0, 1, 2, 3].map(i => ['v4_run', i]), fps: 6 },   // 4 позы из Flow (tools/walk_flow.py)
  crouch: { fr: [['v4_act', 1]], fps: 1 }, chalkUp: { fr: [['v4_act', 7]], fps: 1 },
  chalkV0: { fr: [['v4_up', 0]], fps: 1 }, chalkV1: { fr: [['v4_up', 1]], fps: 1 }, chalkVair: { fr: [['v4_up', 2]], fps: 1 },
  jump: { fr: [['v4_act', 2]], fps: 1 }, fall: { fr: [['v4_act', 3]], fps: 1 }, land: { fr: [['v4_act', 1]], fps: 1 },
  hurt: { fr: [['v4_act', 4]], fps: 1 }, ko: { fr: [['v4_act', 5]], fps: 1 },
  swatWind: { fr: [['v3_melee', 0]], fps: 1 }, swat: { fr: [['v3_melee', 1]], fps: 1 },
  chalkA: { fr: [['v3_melee', 2]], fps: 1 }, chalkB: { fr: [['v3_melee', 3]], fps: 1 },
  fart: { fr: [['v3_melee', 4]], fps: 1 }, climb: { fr: [['v3_melee', 5]], fps: 1 },
  // атаки сидя (лист Flow v3_crouch): замах/удар мухобойкой у пола, замах/бросок мела низом
  cSwatWind: { fr: [['v3_crouch', 0]], fps: 1 }, cSwat: { fr: [['v3_crouch', 1]], fps: 1 }, cChalkA: { fr: [['v3_crouch', 2]], fps: 1 }, cChalkB: { fr: [['v3_crouch', 3]], fps: 1 },
};
Spr.ANIM.valera3.stomp = Spr.ANIM.valera3.angry; Spr.ANIM.valera3.hips = Spr.ANIM.valera3.angry;
Spr.ANIM.valera3.scratch = Spr.ANIM.valera3.angry; Spr.ANIM.valera3.yawn = Spr.ANIM.valera3.angry; Spr.ANIM.valera3.belly = Spr.ANIM.valera3.fart;

// предметы уровня
const ITEM3 = { chalk: 0, chalkbox: 1, jar: 2, battery: 3, swatter: 4, melon: 5, tp: 6, pelmeni3: 7, dichlorvos: 8, bomb3: 9, acid3: 10, bread: 11 };
const artItemOld = Art.item;
Art.item = function (c, kind, x, y, rot = 0, s = 1) {
  if (ITEM3[kind] != null) { Spr.drawC(c, 'items3', ITEM3[kind], x, y, rot, s); return; }
  artItemOld(c, kind, x, y, rot, s);
};
Object.assign(Game.PICK, {
  chalkbox: { name: 'Мелки +10', ammo3: ['chalk', 10] },
  jar: { name: 'Мелки +10', ammo3: ['chalk', 10] },
  battery: { name: 'Батарейка «Крона»', ammo3: ['swatter', 60] },
  tp: { name: 'Туалетная бумага! +300', score: 300 },
  pelmeni3: { name: 'Пельмени!', heal: 40 },
  bread: { name: 'Хлебушек', heal: 12 },
  dichlorvos: { name: 'ДИХЛОФОС!!!', special: 'dichlorvos' },
});
// обработка новых предметов (без изменения старого кода подбора)
const pickUpdOld = Game.Pickup.prototype.update;
Game.Pickup.prototype.update = function (dt, world, pl) {
  const d = Game.PICK[this.kind];
  if (d && (d.ammo3 || d.special) && !this.dead && !pl.dead && U.overlap(this.box, pl.box)) {
    this.dead = true;
    if (d.ammo3 && pl.ammo3) { pl.ammo3[d.ammo3[0]] += d.ammo3[1]; if (d.ammo3[0] !== 'swatter' && pl.weapon === 'swatter') pl.weapon = d.ammo3[0]; Sound.play('pickup'); }
    if (d.special === 'dichlorvos' && world.dichlorvos) world.dichlorvos();
    FX.popText(this.x, this.y - 24, d.name, '#8cd0ff');
    return;
  }
  pickUpdOld.call(this, dt, world, pl);
};

// ---------- Валера с оружием ----------
L3.Player = class extends Game.Player {
  constructor(x, y) {
    super(x, y);
    this.animSet = 'valera3'; this.customAttack = true;
    this.ammo3 = { swatter: 100, chalk: 15 }; this.weapon = 'swatter';
    this.fireT = 0; this.fartCool = 0; this.fartT = 0; this.headH = 92; this.portraitKey = 'valera3';
  }
  switchWeapon() {
    const order = ['swatter', 'chalk'];
    let i = order.indexOf(this.weapon);
    for (let k = 1; k <= 2; k++) { const n = order[(i + k) % 2]; if (n === 'swatter' || this.ammo3[n] > 0) { this.weapon = n; Sound.play('select'); FX.popText(this.x, this.y - 96, L3.WNAME[n], '#ffd84a'); return; } }
  }
  attackUpdate(dt, world, ctl, I) {
    if (this.fireT > 0) this.fireT -= dt;
    if (this.fartCool > 0) this.fartCool -= dt;
    if (this.fartT > 0) this.fartT -= dt;
    if (ctl && I.pressed('switch')) this.switchWeapon();
    // пук — особая атака
    if (ctl && I.pressed('throw') && this.fartCool <= 0 && !this.atk) {
      this.fartT = 0.6; this.fartCool = 9;
      Sound.play('fart'); G.say(this, U.choice(['Газовая атака!', 'Пирожок, вперёд!', 'Получите!']), 1.2);
      world.clouds.push({ x: this.x - this.facing * 10, y: this.y - 30, t: 0, life: 3.5, r: 70, player: true, row: 0 });
    }
    const w = this.weapon;
    if (w === 'chalk' && this.ammo3.chalk <= 0) this.weapon = 'swatter';
    if (ctl && this.fartT <= 0) {
      if (this.weapon === 'swatter' && I.pressed('punch') && !this.atk) {
        this.atk = { t: 0, dur: 0.34, kind: 'swat', hit: new Set() };
        Sound.play('punch');
      } else if (this.weapon === 'chalk' && I.pressed('punch') && !this.atk) {
        const up = I.held('up') && !this.crouch;
        this.atk = { t: 0, dur: 0.26, kind: 'chalk', hit: new Set(), done: false, up, vert: up && !I.held('left') && !I.held('right') };
      }
    }
    if (this.shootT > 0) this.shootT -= dt;
    if (this.atk) {
      const a = this.atk; a.t += dt;
      if (a.kind === 'swat' && a.t > 0.12 && a.t < 0.22) {
        const hb = { x: this.x + (this.facing > 0 ? 4 : -50), y: this.y - (this.crouch ? 40 : 64), w: 46, h: this.crouch ? 42 : 44 };
        world.playerAttack(hb, this.ammo3.swatter > 0 ? 2 : 1, a, this);
        if (Math.random() < 0.5) FX.burst(hb.x + (this.facing > 0 ? 40 : 6), hb.y + 20, 2, { colors: ['#9cf', '#fff'], speed: 90, life: 0.2, grav: 0 });
      }
      if (a.kind === 'chalk' && a.t > 0.14 && !a.done) {
        a.done = true; this.ammo3.chalk--;
        const s = new L3.Shot('chalk', this.x + this.facing * 24, this.y - (this.crouch ? 12 : 52), this.facing);   /* сидя мел летит у пола — по мелким паукам */ if (a.vert) { s.vx = this.facing * 10; s.vy = -560; s.x = this.x + this.facing * 8; s.y = this.y - 100; } else if (a.up) { s.vx = this.facing * 300; s.vy = -440; s.y = this.y - 84; }
        world.projs.push(s); Sound.play('throw');
      }
      if (a.t >= a.dur) this.atk = null;
    }
  }
  choosePose(dt) {
    let a;
    if (this.hurtT > 0) a = 'hurt';
    else if (this.fartT > 0) a = 'fart';
    else if (this.atk && this.atk.kind === 'swat') { const w = this.atk.t < 0.12; a = this.crouch && this.onGround ? (w ? 'cSwatWind' : 'cSwat') : (w ? 'swatWind' : 'swat'); }
    else if (this.atk && this.atk.kind === 'chalk' && this.crouch && this.onGround && !this.atk.up) a = this.atk.t < 0.14 ? 'cChalkA' : 'cChalkB';
    else if (this.atk && this.atk.kind === 'chalk') a = this.atk.vert ? (!this.onGround ? 'chalkVair' : this.atk.t < 0.1 ? 'chalkV0' : 'chalkV1') : this.atk.up ? (this.atk.t < 0.1 ? 'chalkA' : 'chalkUp') : this.atk.t < 0.14 ? 'chalkA' : 'chalkB';
    else if (!this.onGround) a = this.vy < 0 ? 'jump' : 'fall';
    else if (this.crouch) a = 'crouch';
    else if (Math.abs(this.vx) > 20) a = 'run';
    else if (this.idle) a = 'angry';
    else a = 'stand';
    if (this.animSet === 'valera3' || this.animSet === 'valera3swat') {
      this.animSet = this.weapon === 'swatter' && Spr.ANIM.valera3swat ? 'valera3swat' : 'valera3';
    }
    this.setAnim(a);
  }
};
L3.WNAME = { swatter: 'МУХОБОЙКА', chalk: 'МЕЛОК' };

// ---------- снаряды ----------
L3.Shot = class {
  constructor(kind, x, y, dir) {
    this.kind = kind; this.x = x; this.y = y; this.dir = dir; this.t = 0; this.dead = false; this.hitSet = new Set(); this.rot = 0;
    if (kind === 'juice') { this.vx = dir * 520; this.vy = U.rand(-20, 10); this.dmg = 1; this.grav = 200; }
    else { this.vx = dir * 470; this.vy = -20; this.dmg = 3; this.grav = 120; }
  }
  get box() { return { x: this.x - 6, y: this.y - 5, w: 12, h: 10 }; }
  update(dt, world) {
    this.t += dt; this.vy += this.grav * dt; this.x += this.vx * dt; this.y += this.vy * dt; this.rot += this.dir * 14 * dt;
    if (this.y > (world.floorY || L3.GROUND) || this.y < (world.ceilY != null ? world.ceilY : L3.CEIL) || this.t > 1.4) { this.dead = true; this.poof(); }
  }
  poof() { if (this.kind === 'juice') FX.burst(this.x, this.y, 3, { colors: ['#e8f0e0', '#c8dcc0'], speed: 60, life: 0.3 }); else FX.burst(this.x, this.y, 5, { colors: ['#fff', '#ddd'], speed: 80, life: 0.3, type: 'puff', size: 2 }); }
  draw(c, cx) {
    if (this.kind === 'juice') { Art.R(c, this.x - cx - 6, this.y - 2, 12, 4, 'rgba(232,240,220,0.9)'); Art.R(c, this.x - cx - 3, this.y - 1, 6, 2, '#fff'); }
    else Art.item(c, 'chalk', this.x - cx, this.y, this.rot, 0.9);
  }
};

// ---------- насекомые ----------
const BUG = {
  roach: { sheet: 'roach', hp: 5, w: 24, h: 76, score: 200, fr: { idle: 0, walk: [1, 2], attack: 3, run: 4, hurt: 5, ko: 6 } },
  bedbug: { sheet: 'bedbug', hp: 6, w: 34, h: 62, score: 220, fr: { idle: 0, walk: [1], jump: 2, splash: 3, attack: 4, hurt: 5, ko: 6 } },
  fly: { sheet: 'fly', hp: 3, w: 40, h: 34, score: 180, fr: { idle: 0, walk: [0, 1], drop: 2, dive: 3, hurt: 4, ko: 5 }, air: true },
  spider: { sheet: 'spider', hp: 4, w: 44, h: 40, score: 200, fr: { idle: 0, walk: [1], attack: 2, hurt: 1, ko: 3 }, air: true },
  mini: { sheet: 'spider', hp: 1, w: 24, h: 12, score: 60, fr: { idle: 4, walk: [4, 5], attack: 5, hurt: 4, ko: 4 } },
  moth: { sheet: 'moth', hp: 3, w: 44, h: 36, score: 120, fr: { idle: 0, walk: [0, 1, 2, 3, 2, 1], attack: 4, hurt: 1, ko: 5 }, air: true, flip: true },
};
const BUG_LINES = {
  roach: ['Э, это наша хата!', 'Рыба!', 'Кто тут без прописки?', 'Сдавай карты!'],
  bedbug: ['Суп пересолил из-за тебя!', 'Отведай борща!', 'Кусь!'],
  fly: ['Бомбы пошли!', 'Бззз-бззз!', 'Я на рекорд шёл!'],
  spider: ['Сюрприз!', 'Я тут с 1987 года живу!'],
  mini: [], moth: ['Шерсть ем, шубу ем!', 'Где тут норковая шуба?', 'Тьфу на тебя!'],
};
L3.Bug = class {
  constructor(type, x, o = {}) {
    const d = BUG[type];
    Object.assign(this, { type, d, x, y: L3.GROUND, facing: -1, hp: d.hp, st: 0, t: Math.random() * 5, state: 'idle', vx: 0, vy: 0, flash: 0, dieT: null, dead: false, cool: 1 + Math.random(), score: d.score, headH: d.h + 12, voice: 200 + Math.random() * 200, kind: type, slowT: 0, said: false, x1: x - 400, x2: x + 400, home: x }, o);
    if (type === 'fly' || type === 'moth') { this.y = o.y || U.rand(110, 150); this.baseY = this.y; }
    if (type === 'spider') { this.y = this.topY = L3.CEIL + 22; }
    if (type === 'fly' || type === 'moth') { this.baseY = this.y = o.y || U.rand(L3.GROUND - 200, L3.GROUND - 140); }
  }
  get box() {
    const d = this.d;
    if (d.air) return { x: this.x - d.w / 2, y: this.y - d.h / 2, w: d.w, h: d.h };
    return { x: this.x - d.w / 2, y: this.y - d.h, w: d.w, h: d.h };
  }
  set(s) { this.state = s; this.st = 0; }
  hit(dmg, dir, atk) {
    if (this.dieT != null) return false;
    this.hp -= dmg; this.flash = 0.12;
    if (atk && atk.kind === 'swat') { this.slowT = 3; FX.burst(this.x, this.y - 30, 6, { colors: ['#9cf', '#fff', '#6af'], speed: 120, life: 0.3, grav: 0 }); Sound.play('zap'); }
    if (this.hp <= 0) { this.dieT = 0; this.vx = dir * 140; this.vy = -200; Sound.play('squeak'); return true; }
    if (!this.d.air && this.state !== 'jump') { this.set('hurt'); this.vx = dir * 120; }
    return false;
  }
  onFloor(wd) {
    let best = null;
    for (const p of wd.plats) { if (this.x < p.x - 2 || this.x > p.x + p.w + 2) continue; if (Math.abs(p.y - this.y) <= 3 && (!best || p.y < best.y)) best = p; }
    return best;
  }
  fall(dt, wd) {
    const py = this.y; this.vy = Math.min(700, this.vy + 1500 * dt); this.y += this.vy * dt;
    const g = wd.groundAt(this.x, py, this.y, 4);
    if (g && this.vy > 0) { this.y = g.y; this.vy = 0; return true; }
    return false;
  }
  update(dt, wd, pl) {
    const slow = this.slowT > 0 ? 0.35 : 1;
    if (this.slowT > 0) this.slowT -= dt;
    this.t += dt * slow; this.st += dt * slow; if (this.flash > 0) this.flash -= dt; this.cool -= dt * slow;
    if (this.dieT != null) {
      this.dieT += dt; this.x += this.vx * dt; this.vx *= 0.96;
      if (this.d.air || this.y < L3.GROUND) { if (this.fall(dt, wd)) this.vx *= 0.5; }
      if (this.dieT > 1.8) this.dead = true;
      return;
    }
    const dx = pl.x - this.x, adx = Math.abs(dx), dy = pl.y - this.y;
    const face = () => { if (Math.abs(dx) > 6) this.facing = dx > 0 ? 1 : -1; };   // мёртвая зона: без неё враг под/над Валерой разворачивался каждый кадр
    const move = sp => { this.x = U.clamp(this.x + this.facing * sp * slow * dt, this.x1, this.x2); };
    const talk = () => { const L = BUG_LINES[this.type]; if (!this.said && L.length && Math.random() < 0.7) { this.said = true; G.say(this, U.choice(L), 1.6); } };
    const aware = adx < 380 && !pl.dead;
    // стоящие на полу/мебели: гравитация, если опора исчезла
    if (!this.d.air && this.state !== 'jump' && !this.onFloor(wd)) this.fall(dt, wd);
    if (this.state === 'hurt') { this.x += this.vx * dt; this.vx *= 0.85; if (this.st > 0.3) this.set('chase'); return; }
    switch (this.type) {
      case 'roach':
        if (!aware) { this.state = 'idle'; break; }
        if (this.state === 'idle') { this.set('chase'); talk(); }
        if (this.state === 'chase') {
          face();
          if (adx > 210) this.running = true; else if (adx < 120) this.running = false;   // гистерезис: без него на границе кадры бег/шаг мелькали каждый кадр («двоение»)
          move(this.running ? 190 : 85);
          if (adx < 40 && Math.abs(dy) < 50) this.set('wind');
        } else if (this.state === 'wind') { if (this.st > 0.35) { this.set('attack'); Sound.play('punch'); } }
        else if (this.state === 'attack') { if (this.st < 0.12) this.melee(pl, wd, 42, 10); if (this.st > 0.3) this.set('recover'); }
        else if (this.state === 'recover') { if (this.st > 0.4) this.set('chase'); }
        break;
      case 'bedbug':
        if (!aware) { this.state = 'idle'; break; }
        if (this.state === 'idle') { this.set('chase'); talk(); }
        if (this.state === 'chase') {
          face(); move(45);
          if (adx > 60 && adx < 150 && this.cool <= 0 && Math.abs(dy) < 60) { this.set('splash'); }
          else if (adx < 36 && Math.abs(dy) < 50) { this.set('bite'); }
          else if (this.cool <= 0 && adx > 150) { this.set('jump'); this.vy = -420; this.vx = this.facing * 170; this.cool = 1.4; }
        } else if (this.state === 'jump') {
          this.x += this.vx * dt; if (this.fall(dt, wd)) this.set('chase');
        } else if (this.state === 'splash') {
          if (this.st > 0.3 && !this.splashed) {
            this.splashed = true; Sound.play('steam');
            for (let i = 0; i < 4; i++) wd.globs.push(new L3.Glob('soup', this.x + this.facing * 20, this.y - 36, this.facing * U.rand(140, 260), U.rand(-260, -120)));
          }
          if (this.st > 0.7) { this.splashed = false; this.cool = 2.2; this.set('chase'); }
        } else if (this.state === 'bite') { if (this.st > 0.15 && this.st < 0.3) this.melee(pl, wd, 34, 9); if (this.st > 0.5) this.set('chase'); }
        break;
      case 'fly':
        if (!aware) { this.x += Math.sin(this.t) * 20 * dt; break; }
        talk(); face();
        if (this.state === 'dive') {
          this.x += this.vx * dt * slow; this.y += this.vy * dt * slow;
          if (U.overlap(this.box, pl.box)) pl.hurt(8, this.x, wd);
          if (this.y > pl.y - 30) this.vy = -Math.abs(this.vy);
          if (this.vy < 0 && this.y < this.baseY) { this.y = this.baseY; this.set('idle'); this.cool = 1.5; }
        } else {
          const tx = pl.x - this.facing * 10 + Math.sin(this.t * 1.3) * 40;
          this.x += U.clamp(tx - this.x, -120, 120) * dt * slow;
          this.y = this.baseY + Math.sin(this.t * 3) * 6;
          if (adx < 70 && this.cool <= 0) { this.set('drop'); wd.globs.push(new L3.Glob('bomb', this.x, this.y + 14, 0, 40)); this.cool = U.rand(1.6, 2.4); Sound.play('throw'); }
          else if (this.state === 'drop' && this.st > 0.3) this.set('idle');
          else if (adx < 140 && adx > 60 && this.cool <= 0 && Math.random() < 0.02) { this.set('dive'); const a = Math.atan2(pl.y - 40 - this.y, dx); this.vx = Math.cos(a) * 260; this.vy = Math.sin(a) * 260; Sound.play('gull'); }
        }
        break;
      case 'spider':
        if (this.state === 'idle') { this.y = this.topY + Math.sin(this.t * 2) * 4; if (adx < 70 && dy > 0 && this.cool <= 0) { this.set('down'); talk(); Sound.play('rope'); } }
        else if (this.state === 'down') { this.y += 300 * dt * slow; if (this.y >= pl.y - 26) { this.y = pl.y - 26; this.set('bite'); } }
        else if (this.state === 'bite') { if (U.overlap(this.box, pl.box)) pl.hurt(10, this.x, wd); if (this.st > 0.6) this.set('up'); }
        else if (this.state === 'up') { this.y -= 130 * dt * slow; if (this.y <= this.topY) { this.y = this.topY; this.set('idle'); this.cool = 1.8; } }
        break;
      case 'mini': {
        if (!aware) break;
        if (this.state === 'idle' || this.state === 'chase') {
          if (this.state === 'idle') { this.set('chase'); this.side = Math.sign(this.x - pl.x) || 1; this.keep = U.rand(60, 110); }
          const want = pl.x + this.side * this.keep;
          const d = Math.abs(want - this.x);
          if (d > 60) this.far = true; else if (d < 30) this.far = false;   // гистерезис: иначе паучок разворачивался лево-право каждый кадр («двоился»)
          this.facing = (this.far ? want : pl.x) > this.x ? 1 : -1;
          if (d > 6) this.x = U.clamp(this.x + Math.sign(want - this.x) * Math.min(d, 200 * slow * dt), this.x1, this.x2);
          if (d < 10 && this.cool <= 0 && Math.abs(dy) < 30) { this.facing = pl.x > this.x ? 1 : -1; this.set('lunge'); this.vx = this.facing * 330; }
        } else if (this.state === 'lunge') {
          this.x += this.vx * dt * slow; this.vx *= 0.93;
          if (this.cool <= 0 && U.overlap(this.box, pl.box)) { pl.hurt(4, this.x, wd); this.cool = 1.2; this.set('retreat'); }
          if (this.st > 0.35) { this.cool = U.rand(1.0, 1.8); this.set('retreat'); }
        } else if (this.state === 'retreat') {
          this.facing = pl.x > this.x ? -1 : 1; move(210);
          if (this.st > 0.5) { this.state = 'idle'; }
        }
        break;
      }
      case 'moth':
        if (!aware) { this.y = this.baseY + Math.sin(this.t * 2) * 8; break; }
        talk();
        if (this.state === 'spit') {
          if (this.st > 0.3 && !this.spat) { this.spat = true; wd.globs.push(new L3.Glob('acid', this.x + this.facing * 60, this.y + 4, U.clamp(dx / 0.75, -230, 230), -90)); Sound.play('squeak'); }
          if (this.st > 0.6) { this.spat = false; this.set('idle'); this.cool = U.rand(2.2, 3.4); }
          break;
        }
        face();
        this.x += U.clamp(pl.x - this.facing * 110 + Math.sin(this.t * 0.9) * 50 - this.x, -90, 90) * dt * slow;
        this.y = this.baseY + Math.sin(this.t * 2.3) * 22;
        if (this.cool <= 0 && adx < 260) this.set('spit');
        if (U.overlap(this.box, pl.box) && pl.hurt(5, this.x, wd)) this.cool = Math.max(this.cool, 0.8);
        break;
    }
  }
  melee(pl, wd, reach, dmg) {
    const hb = { x: this.x + (this.facing > 0 ? 4 : -reach), y: this.y - 64, w: reach, h: 40 };
    if (U.overlap(hb, pl.box)) pl.hurt(dmg, this.x, wd);
  }
  frame() {
    const f = this.d.fr, s = this.state;
    if (this.dieT != null) return f.ko;
    if (s === 'hurt') return f.hurt;
    switch (this.type) {
      case 'roach': return s === 'wind' ? f.idle : s === 'attack' ? f.attack : s === 'chase' ? (this.running ? f.run : f.walk[Math.floor(this.t * 7) % 2]) : f.idle;
      case 'bedbug': return s === 'jump' ? f.jump : s === 'splash' ? f.splash : s === 'bite' ? f.attack : s === 'chase' ? f.walk[0] : f.idle;
      case 'fly': return s === 'drop' ? f.drop : s === 'dive' ? f.dive : f.walk[Math.floor(this.t * 14) % 2];
      case 'spider': return s === 'bite' ? f.attack : s === 'down' || s === 'up' ? f.walk[0] : f.idle;
      case 'mini': return f.walk[Math.floor(this.t * 12) % 2];
      case 'moth': return s === 'spit' ? -1 : f.walk[Math.floor(this.t * 14) % 6];
      default: return f.idle;
    }
  }
  draw(c, cx) {
    const x = this.x - cx;
    if (this.type === 'spider' && this.dieT == null) Art.R(c, x, L3.CEIL, 1, this.y - 10 - L3.CEIL, 'rgba(230,230,230,0.7)');
    let y = this.y, rot = 0;
    if (this.d.air) y += this.d.h / 2;
    if (this.dieT != null && this.type === 'mini') rot = Math.PI;
    const alpha = this.dieT != null && this.dieT > 1.3 ? (1.8 - this.dieT) / 0.5 : 1;
    const flash = this.flash > 0 ? '#ffffff' : this.slowT > 0 && (G.t * 8 | 0) % 2 ? '#80c0ff' : null;
    const fr = this.frame(), fc = this.d.flip ? -this.facing : this.facing;
    if (fr === -1) { // моль: замах — плевок — отдача (кадры moth2) и струя кислоты изо рта
      const k = this.st < 0.25 ? 0 : this.st < 0.45 ? 1 : 2;
      Spr.draw(c, 'moth2', k, x, y, fc, { flash, alpha });
      if (k === 1) Spr.draw(c, 'moth2', 3, x + this.facing * 58, y - 22, fc, { alpha: 0.95 });
      if (k === 2) Spr.draw(c, 'moth2', 4, x + this.facing * 50, y - 20, fc, { alpha: 0.7 });
    } else Spr.draw(c, this.d.sheet, fr, x, y, fc, { rot, flash, alpha });
  }
};

// бомбочки мух, суп клопов, кислота босса
L3.Glob = class {
  constructor(kind, x, y, vx, vy) { this.kind = kind; this.x = x; this.y = y; this.vx = vx; this.vy = vy; this.dead = false; this.t = 0; this.rot = 0; }
  update(dt, wd, pl, floorY = L3.GROUND) {
    this.t += dt; this.vy += 900 * dt; this.x += this.vx * dt; this.y += this.vy * dt; this.rot += dt * 6;
    const hit = pl && !pl.dead && U.overlap({ x: this.x - 7, y: this.y - 7, w: 14, h: 14 }, pl.box);
    const g = this.vy > 0 && (this.y >= floorY || (wd.groundAt && wd.groundAt(this.x, this.y - this.vy * dt, this.y, 2)));
    if (hit || g) {
      this.dead = true;
      if (this.kind === 'bomb') {
        Sound.play('boom'); G.shake(4, 0.2);
        FX.burst(this.x, this.y, 16, { colors: ['#ffb040', '#ff6020', '#fff6a0', '#444'], speed: 170, life: 0.5 });
        if (pl && U.dist(pl.x, pl.y - 30, this.x, this.y) < 48) pl.hurt(14, this.x, wd);
      } else if (this.kind === 'soup') {
        (wd.decals || (wd.decals = [])).push({ x: this.x, y: g && g.y != null ? g.y : (g ? floorY : this.y), t0: G.t, floor: !!g });
        if (hit) pl.hurt(7, this.x, wd);
      } else {
        FX.burst(this.x, this.y, 8, { colors: ['#8ce040', '#c8ff60'], speed: 90, life: 0.4 });
        if (hit) pl.hurt(this.dmg || 12, this.x, wd);
        if (!hit && wd.acidSplat && this.kind === 'acid') wd.acidSplat(this.x);
      }
    }
  }
  draw(c, cx) {
    if (this.kind === 'bomb') Art.item(c, 'bomb3', this.x - cx, this.y, this.rot, 0.9);
    else if (this.kind === 'soup') { c.save(); c.translate(this.x - cx, this.y); c.rotate(Math.atan2(this.vy, this.vx) + Math.PI); Spr.drawC(c, 'soup', 1, 0, 0, 0, 1); c.restore(); }
    else { const f = Spr.frame('moth2', 4); if (f) { c.save(); c.translate(this.x - cx, this.y); c.rotate(Math.atan2(this.vy, this.vx) + Math.PI); c.scale(0.6, 0.6); Spr.drawC(c, 'moth2', 4, -24, 0, 0, 1); c.restore(); } else Art.item(c, 'acid3', this.x - cx, this.y, 0, 1.4); }
  }
};

// ---------- мебель ----------
// [лист, кадр, верх опоры (доля высоты), доля ширины, deco]
const FURN = {
  coat: ['f_corr', 0, 0, 0, true, 34], shoe: ['f_corr', 1, 0.9, 0.9], wardrobe: ['f_corr', 2, 0.98, 0.92], bike: ['f_corr', 3, 0, 0, true], door: ['f_corr', 5, 0, 0, true],
  fridge: ['f_kit', 0, 0.97, 0.9], stove: ['f_kit', 1, 0.7, 0.92], table: ['f_kit', 2, 0.74, 0.6], sink: ['f_kit', 3, 0.82, 0.92], washer: ['f_kit', 4, 0.9, 0.8], cabinet: ['f_kit', 5, 0.98, 0.95],
  sofa: ['f_liv', 0, 0.62, 0.95], tv: ['f_liv', 1, 0.52, 0.92], unit: ['f_liv', 2, 0.98, 0.95], armchair: ['f_liv', 3, 0.55, 0.85], ctable: ['f_liv', 4, 0.95, 0.9], lamp: ['f_liv', 5, 0, 0, true],
  bed: ['f_bed', 0, 0.56, 0.92], dresser: ['f_bed', 1, 0.97, 0.92], wardrobe2: ['f_bed', 2, 0.98, 0.92], doll1: ['f_bed', 3, 0, 0, true], doll2: ['f_bed', 4, 0, 0, true],
  shelf: ['f_bed', 5, 0.98, 0.5], fridge2: ['f_bed', 6, 0.97, 0.9], boxes: ['f_bed', 7, 0.78, 0.8],
};

L3.build = function () {
  const G0 = L3.GROUND;
  const D = { furn: [], acid: [], chand: [], bugs: [], picks: [], checkpoints: [], hints: [] };
  const f = (type, x, y = G0) => D.furn.push({ type, x, y });
  const acid = () => {}; // лужи теперь появляются только от плевков мух
  const bug = (type, x, o) => D.bugs.push({ type, x, o });
  const pick = (kind, x, onType) => D.picks.push({ kind: kind === 'jar' ? 'chalkbox' : kind, x, onType, dy: kind === 'badge' ? 118 : 0 });   // значок висит над мебелью — запрыгнуть и подпрыгнуть
  const ch = x => D.chand.push({ x });
  // 1. КОРИДОР
  f('shoe', 320); f('coat', 440); f('wardrobe', 720); f('bike', 1000); f('shoe', 1400); f('wardrobe', 1690); f('coat', 1950); f('wardrobe', 2250); f('shoe', 2900); f('bike', 3300);
  acid(1150, 1270); acid(1580, 1800); acid(2600, 2720); acid(3080, 3250);
  ch(900); ch(1950); ch(3000);
  bug('roach', 620); bug('mini', 820); bug('mini', 850); bug('roach', 1380); bug('fly', 1500); bug('bedbug', 1950); bug('spider', 2100); bug('roach', 2400); bug('fly', 2550); bug('roach', 2820); bug('bedbug', 3000); bug('mini', 3300); bug('mini', 3330); bug('mini', 3360); bug('spider', 3450);
  pick('chalkbox', 720, 'wardrobe'); pick('battery', 1400, 'shoe'); pick('bread', 2000); pick('tp', 2250, 'wardrobe');
  D.hints.push({ x: 0, w: 500, text: 'Мухобойка {punch} — бьёт током и замедляет. {switch} — сменить оружие. {throw} — газовая атака!' });
  D.hints.push({ x: 1300, w: 260, text: 'Мухи бомбят сверху, а моль плюётся кислотой! Не наступай в зелёные лужи — прыгай по мебели.' });
  // 2. КУХНЯ
  D.checkpoints.push({ x: 3660 });
  f('fridge', 3820); f('stove', 4100); f('table', 4420); f('sink', 4720); f('washer', 5000); f('fridge', 5520); f('table', 5900); f('stove', 6220);
  acid(3930, 4040); acid(4540, 4650); acid(5080, 5380); acid(5640, 5790); acid(6050, 6150);
  bug('bedbug', 3950); bug('bedbug', 4300); bug('roach', 4560); bug('fly', 4650); bug('moth', 4850); bug('fly', 5050); bug('roach', 5350); bug('moth', 5600); bug('bedbug', 5750); bug('spider', 5950); bug('roach', 6120); bug('mini', 6300); bug('mini', 6330); bug('mini', 6360);
  pick('jar', 3820, 'fridge'); pick('badge', 5000, 'washer'); pick('pelmeni3', 4420, 'table'); pick('battery', 5230); pick('jar', 5520, 'fridge'); pick('chalkbox', 6220, 'stove');
  D.hints.push({ x: 3700, w: 260, text: 'На холодильнике — коробка мелков! {switch} — сменить оружие, {up}+{punch} — бросок вверх.' });
  // 3. ГОСТИНАЯ
  D.checkpoints.push({ x: 6460 });
  f('sofa', 6700); f('tv', 7020); f('unit', 7420); f('armchair', 7820); f('ctable', 8300); f('lamp', 8450); f('sofa', 8620); f('unit', 9020); f('armchair', 9420);
  acid(6860, 6950); acid(7560, 7700); acid(8150, 8450); acid(8760, 8900); acid(9160, 9320);
  ch(8000);
  bug('roach', 6620); bug('roach', 6780); bug('fly', 7000); bug('fly', 7120); bug('bedbug', 7300); bug('spider', 7560); bug('roach', 7950); bug('mini', 8100); bug('mini', 8130); bug('mini', 8160); bug('fly', 8500); bug('roach', 8700); bug('bedbug', 8950); bug('moth', 9100); bug('roach', 9300); bug('fly', 9550); bug('roach', 9680);
  pick('jar', 7020, 'tv'); pick('badge', 6700, 'sofa'); pick('dichlorvos', 7420, 'unit'); pick('battery', 8300, 'ctable'); pick('bread', 8620, 'sofa'); pick('chalkbox', 9020, 'unit'); pick('pelmeni3', 9420, 'armchair');
  D.hints.push({ x: 7300, w: 200, text: 'На стенке — ДИХЛОФОС: уничтожает всех насекомых на экране!' });
  // 4. БАЛКОН
  D.checkpoints.push({ x: 9860 });
  f('shelf', 10000); f('fridge2', 10320); f('boxes', 10620); f('shelf', 11000); f('boxes', 11320); f('fridge2', 11720); f('boxes', 12020);
  acid(10100, 10250); acid(10700, 10900); acid(11420, 11620); acid(11800, 11950);
  bug('fly', 10000); bug('fly', 10200); bug('fly', 10500); bug('roach', 10420); bug('bedbug', 10820); bug('spider', 11100); bug('roach', 11220); bug('fly', 11500); bug('bedbug', 11640); bug('roach', 11900); bug('fly', 12100); bug('roach', 12220);
  pick('jar', 10320, 'fridge2'); pick('badge', 11320, 'boxes'); pick('pelmeni3', 11000, 'shelf'); pick('battery', 11720, 'fridge2'); pick('chalkbox', 12020, 'boxes');
  // 5. СПАЛЬНЯ
  D.checkpoints.push({ x: 12460 });
  f('bed', 12620); f('dresser', 12920); f('wardrobe2', 13220); f('doll1', 13420); f('bed', 13720); f('dresser', 14120); f('doll2', 14320); f('wardrobe2', 14620); f('dresser', 15020);
  acid(12760, 12850); acid(13300, 13500); acid(13880, 14050); acid(14400, 14550); acid(14800, 14950);
  ch(13050); ch(14220);
  bug('moth', 12550); bug('moth', 12700); bug('bedbug', 12820); bug('roach', 13050); bug('spider', 13240); bug('fly', 13420); bug('bedbug', 13600); bug('roach', 13850); bug('mini', 14000); bug('mini', 14030); bug('spider', 14260); bug('fly', 14500); bug('roach', 14700); bug('bedbug', 14900); bug('roach', 15220);
  pick('jar', 12920, 'dresser'); pick('battery', 13220, 'wardrobe2'); pick('tp', 13720, 'bed'); pick('pelmeni3', 14120, 'dresser'); pick('jar', 14620, 'wardrobe2');
  return D;
};

// ---------- режим прохождения ----------
L3.Run = class {
  constructor(level) {
    this.level = level;
    const D = this.D = L3.build();
    const wd = this.world = new Game.World(L3.W, H);
    wd.stats = level.stats; wd.score = level.score;
    wd.addScore = n => { wd.score += n; level.score = wd.score; };
    wd.clouds = []; wd.globs = [];
    wd.addPlat({ x: 0, y: L3.GROUND, w: L3.W, h: 60, oneway: false, look: 'none' });
    this.furn = D.furn.map(p => {
      const def = FURN[p.type];
      const [w, h] = Spr.size(def[0], def[1]);
      const o = Object.assign({ w, h, def }, p); if (def[5]) o.y -= def[5];
      if (!def[4]) { const cw = w * def[3], top = p.y - h * def[2]; o.col = wd.addPlat({ x: p.x - cw / 2, y: top, w: cw, h: 8, oneway: true, look: 'none' }); }
      return o;
    });
    const topOf = (type, x) => { const f = this.furn.filter(p => p.type === type && p.col).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; return f && f.col.y > L3.GROUND - 96 ? f.col.y : L3.GROUND; }; // слишком высоко для прыжка — кладём на пол
    this.spawnFoes = () => wd.enemies = D.bugs.map(b => new L3.Bug(b.type, b.x, b.o || {}));
    this.spawnFoes();
    this.spawnPicks = keep => wd.pickups = D.picks.map((p, i) => keep && !keep.has(i) ? null : Object.assign(new Game.Pickup(p.kind, p.x, p.onType ? topOf(p.onType, p.x) - (p.dy || 0) : L3.GROUND), { src: i })).filter(Boolean);
    this.spawnPicks();
    wd.checkpoints = D.checkpoints.map(c => Object.assign({ active: false }, c));
    this.acid = D.acid;
    this.chand = D.chand.map(c => ({ x: c.x, y: L3.CEIL + 16, state: 'hang', t: 0, vy: 0, rot: 0 }));
    this.hints = D.hints.map(h => Object.assign({ shown: 0 }, h));
    this.player = new L3.Player(level.startX || 80, L3.GROUND);
    if (level.carry3) { Object.assign(this.player.ammo3, level.carry3.ammo3); this.player.weapon = level.carry3.weapon; }
    this.respawn = { x: this.player.x };
    // снимок на контрольной точке: очки, значки, патроны, нетронутые предметы (после смерти всё как тут)
    this.saveCP = () => { const p = this.player; this.cpScore = wd.score; this.cpSnap = { secrets: level.stats.secrets, picks: new Set(wd.pickups.filter(k => k.src != null && !k.dead).map(k => k.src)), ammo: JSON.parse(JSON.stringify({ a: p.ammo || null, a3: p.ammo3 || null, bh: p.bottleHits || 0 })) }; };
    this.loadCP = () => { const S = this.cpSnap; wd.score = level.score = this.cpScore; level.stats.secrets = S.secrets; this.spawnPicks(S.picks); return S.ammo; };
    this.saveCP();
    wd.cam.x = U.clamp(this.player.x - 140, 0, L3.W - L3.VW);
    wd.playerAttack = (hb, dmg, atk, pl) => this.playerAttack(hb, dmg, atk, pl);
    wd.acidSplat = x => { this.acid.push({ x1: x - 24, x2: x + 24, temp: 3.5, fr: 0 }); Sound.play('steam'); };
    wd.dichlorvos = () => this.dichlorvos();
    this.fade = 1; this.hint = null; this.hintA = 0; this.quipT = 15; this.roomIdx = -1; this.roomT = 0; this.done = false;
  }
  dichlorvos() {
    const wd = this.world, cx = wd.cam.x;
    Sound.play('steam'); G.flash(0.3, '#e8ffd0'); G.shake(4, 0.4);
    for (let i = 0; i < 40; i++) FX.spawn({ x: cx + U.rand(0, L3.VW), y: U.rand(L3.CEIL, 300), vx: U.rand(-30, 30), vy: U.rand(-20, 10), grav: 0, life: 1.6, color: '#e0f0d0', size: 6, type: 'puff' });
    for (const e of wd.enemies) if (e.dieT == null && e.x > cx - 20 && e.x < cx + L3.VW + 20) { if (e.hit(99, 1)) { wd.addScore(e.score); wd.stats.kills++; } }
    G.say(this.player, 'Дихлофос — оружие пролетариата!', 2);
  }
  playerAttack(hb, dmg, atk, pl) {
    const wd = this.world;
    for (const e of wd.enemies) {
      if (atk.hit.has(e) || e.dieT != null) continue;
      if (U.overlap(hb, e.box)) {
        atk.hit.add(e);
        if (atk.kind === 'swat' && pl.ammo3) pl.ammo3.swatter = Math.max(0, pl.ammo3.swatter - 4);
        const killed = e.hit(dmg, pl.facing, pl.ammo3 && pl.ammo3.swatter > 0 ? atk : null);
        Sound.play('hit'); G.hitStop = 0.04; G.shake(2, 0.1);
        if (killed) { wd.addScore(e.score); wd.stats.kills++; FX.popText(e.x, e.y - 50, '+' + e.score); }
      }
    }
    for (const g of wd.globs) if (!g.dead && g.kind !== 'bomb' && U.overlap(hb, { x: g.x - 8, y: g.y - 8, w: 16, h: 16 })) { g.dead = true; FX.popText(g.x, g.y, 'ОТБИЛ!', '#8cd0ff'); }
  }
  roomAt(x) { return L3.ROOMS.findIndex(r => x >= r.x0 && x < r.x1); }
  update(dt) {
    const wd = this.world, pl = this.player;
    wd.t += dt; if (!this.done) this.level.stats.time += dt;
    if (this.fade > 0 && !this.respawning) this.fade = Math.max(0, this.fade - dt * 2);
    wd.updatePlats(dt);
    pl.update(dt, wd);
    // выстрелы по насекомым
    for (const p of wd.projs) {
      p.update(dt, wd, pl);
      for (const e of wd.enemies) {
        if (p.dead || e.dieT != null || p.hitSet.has(e)) continue;
        if (U.overlap(p.box, e.box)) { p.hitSet.add(e); const k = e.hit(p.dmg, p.dir); Sound.play('hit'); if (k) { wd.addScore(e.score); wd.stats.kills++; } p.dead = true; p.poof(); }
      }
    }
    wd.projs = wd.projs.filter(p => !p.dead);
    for (const e of wd.enemies) e.update(dt, wd, pl);
    wd.enemies = wd.enemies.filter(e => !e.dead);
    for (const g of wd.globs) g.update(dt, wd, pl);
    wd.globs = wd.globs.filter(g => !g.dead);
    for (const p of wd.pickups) p.update(dt, wd, pl);
    wd.pickups = wd.pickups.filter(p => !p.dead);
    // газовое облако Валеры бьёт насекомых
    for (const cl of wd.clouds) {
      cl.t += dt;
      if (Math.random() < dt * 16) FX.spawn({ x: cl.x + U.rand(-cl.r, cl.r) * 0.7, y: cl.y + U.rand(-24, 24), vx: U.rand(-10, 10), vy: -8, grav: -4, life: 1.2, color: U.choice(['#8ab83a', '#a8c848', '#6a9a2a']), size: 6, type: 'puff' });
      cl.dmgT = (cl.dmgT || 0) - dt;
      if (cl.dmgT <= 0) { cl.dmgT = 0.4; for (const e of wd.enemies) if (e.dieT == null && Math.abs(e.x - cl.x) < cl.r && Math.abs(e.y - 30 - cl.y) < 70) { e.slowT = Math.max(e.slowT, 1); if (e.hit(1, e.x > cl.x ? 1 : -1)) { wd.addScore(e.score); wd.stats.kills++; } } }
    }
    wd.clouds = wd.clouds.filter(cl => cl.t < cl.life);
    // кислота на полу
    for (const a of this.acid) if (a.temp) a.temp -= dt;
    this.acid = this.acid.filter(a => a.temp == null || a.temp > 0);
    if (pl.onGround && Math.abs(pl.y - L3.GROUND) < 2 && !pl.dead) {
      const a = this.acid.find(a => pl.x > a.x1 + 4 && pl.x < a.x2 - 4);
      if (a) { this.acidT = (this.acidT || 0) - dt; if (this.acidT <= 0) { this.acidT = 0.4; if (pl.hurt(8, pl.x - pl.facing * 10, wd)) { pl.vy = -380; if (Math.random() < 0.4) G.say(pl, U.choice(['Горячо!!!', 'Кислота!!!', 'Мои кроссовки!']), 1); } } }
    }
    // люстры
    for (const c of this.chand) {
      if (c.state === 'hang' && Math.abs(pl.x - c.x) < 55) { c.state = 'shake'; c.t = 0; Sound.play('clank'); }
      else if (c.state === 'shake') { c.t += dt; if (c.t > 0.55) { c.state = 'fall'; Sound.play('glass'); } }
      else if (c.state === 'fall') {
        c.vy += 1500 * dt; c.y += c.vy * dt;
        if (!pl.dead && Math.abs(pl.x - c.x) < 26 && c.y + 20 > pl.y - 70 && c.y < pl.y) { pl.hurt(18, c.x, wd); }
        for (const e of wd.enemies) if (e.dieT == null && !c.hitSet?.has(e) && Math.abs(e.x - c.x) < 34 && c.y + 20 > e.y - (e.d.air ? 20 : e.d.h) && c.y < e.y + 10) { (c.hitSet || (c.hitSet = new Set())).add(e); if (e.hit(6, e.x > c.x ? 1 : -1)) { wd.addScore(e.score * 2); wd.stats.kills++; FX.popText(e.x, e.y - 60, 'БАЦ!', '#ffd84a'); } }
        if (c.y >= L3.GROUND - 18) { c.y = L3.GROUND - 18; c.state = 'broken'; c.rot = 0.3; Sound.play('glass'); G.shake(5, 0.3); FX.burst(c.x, L3.GROUND - 10, 18, { colors: ['#e8f4ff', '#fff', '#c8a040'], speed: 180, type: 'shard', size: 2, life: 0.7 }); }
      }
    }
    // чекпоинты
    for (const cp of wd.checkpoints) if (!cp.active && Math.abs(pl.x - cp.x) < 24 && !pl.dead) { cp.active = true; this.respawn = { x: cp.x }; this.saveCP(); Sound.play('checkpoint'); pl.heal(15); FX.popText(cp.x, L3.GROUND - 70, 'КОНТРОЛЬНАЯ ТОЧКА', '#8cf08c'); }
    // комната
    const ri = this.roomAt(pl.x);
    if (ri !== this.roomIdx && ri >= 0) { this.roomIdx = ri; this.roomT = 2.2; }
    if (this.roomT > 0) this.roomT -= dt;
    // подсказки
    let hint = null;
    for (const h of this.hints) if (!h.done && pl.x > h.x && pl.x < h.x + h.w) { hint = h; h.shown += dt; if (h.shown > 7) h.done = true; }
    if (hint) { this.hint = hint; this.hintA = Math.min(1, this.hintA + dt * 4); } else this.hintA = Math.max(0, this.hintA - dt * 3);
    // реплики
    this.quipT -= dt;
    if (this.quipT <= 0 && !pl.dead) { this.quipT = U.rand(18, 28); G.say(pl, U.choice(['Это моя квартира, тараканьё!', 'Где моя тапка?!', 'Машка, пирожок был с сюрпризом...', 'Я вас всех выведу!', 'Мама, я в дезинсекции!']), 2); }
    // камера
    const tx = U.clamp(pl.x - L3.VW * 0.4 + pl.facing * 24, 0, L3.W - L3.VW);
    wd.cam.x += (tx - wd.cam.x) * Math.min(1, dt * 5);
    // смерть
    if (pl.dead && pl.deadT > 1.6 && !this.respawning) this.respawning = true;
    if (this.respawning) {
      this.fade = Math.min(1, this.fade + dt * 2.5);
      if (this.fade >= 1) {
        this.respawning = false; this.level.stats.deaths++; const am = this.loadCP();   // всё как на контрольной точке
        const np = new L3.Player(this.respawn.x, L3.GROUND);
        np.ammo3 = Object.assign({}, am.a3); np.ammo3.chalk = Math.max(np.ammo3.chalk, 10); np.ammo3.swatter = Math.max(np.ammo3.swatter, 40); np.weapon = pl.weapon;
        this.player = np; wd.globs = []; this.spawnFoes(); wd.cam.x = U.clamp(np.x - 140, 0, L3.W - L3.VW);
        G.say(np, U.choice(['Меня так просто не вывести!', 'Ещё раз!']), 1.5);
      }
    }
    if (!this.done && pl.x > L3.WCX - 40 && !pl.dead) { this.done = true; pl.controls = false; this.level.reachToilet(this); }
  }
  drawWalls(c, camX) {
    const W3 = window.WALLS3, VW = L3.VW;
    for (const r of L3.ROOMS) {
      const sx0 = r.x0 - camX, sx1 = r.x1 - camX;
      if (sx1 < 0 || sx0 > VW) continue;
      const m = W3[r.key], img = L3.img[r.key];
      if (!m || !img) { L3.ensureWall(r.key); continue; }
      const hd = L3.GROUND / m.floor, wd = m.w / m.h * hd;
      // плитки фона начинаются от начала комнаты (мир), чтобы не «ездили» относительно мебели
      c.save(); c.beginPath(); c.rect(Math.max(0, sx0), 0, Math.min(VW, sx1) - Math.max(0, sx0), H); c.clip();
      for (let x = sx0 + Math.floor(Math.max(0, -sx0) / wd) * wd; x < Math.min(VW, sx1); x += wd) c.drawImage(img, Math.floor(x), 0, Math.ceil(wd) + 1, hd);
      c.restore();
    }
  }
  // торцы стен с дверями рисуются ПЕРЕД Валерой — он проходит сквозь проём
  drawDoorways(c, camX) {
    const VW = L3.VW;
    for (const r of L3.ROOMS) if (r.x0 > 0) { const x = r.x0 - camX; if (x > -200 && x < VW + 200) Spr.draw(c, 'doorwall', 0, x, H, 1); }
    // туалет в конце: такая же стена с дверью, за ней ничего не видно
    const tx = L3.WCX - camX;
    if (tx < VW + 200) {
      c.fillStyle = '#0b0a09'; c.fillRect(tx + 10, 0, VW - tx, H);
      Spr.draw(c, 'doorwall', 0, tx, H, 1);
      G.text('WC', tx - 34, L3.GROUND - 150, { align: 'center', color: '#8cd0ff', outline: true, size: 16 });
    }
  }
  draw(c) {
    const wd = this.world, cx = Math.round(wd.cam.x), VW = L3.VW;
    c.save(); c.scale(L3.Z, L3.Z); c.translate(0, -L3.CAMY); c.imageSmoothingEnabled = false;
    this.drawWalls(c, cx);
    // лужи кислоты (плевки мух)
    for (const a of this.acid) {
      const xc = (a.x1 + a.x2) / 2 - cx;
      if (xc < -60 || xc > VW + 60) continue;
      const fr = a.temp != null && a.temp < 1.5 ? 5 : Math.floor(G.t * 6 + a.x1) % 4;
      L3.drawPuddle(c, xc, L3.GROUND, a.x2 - a.x1, fr);
    }
    for (const p of this.furn) if (p.x - cx > -160 && p.x - cx < VW + 160) Spr.draw(c, p.def[0], p.def[1], p.x - cx, p.y, 1);
    for (const ch of this.chand) {
      const x = ch.x - cx; if (x < -60 || x > VW + 60) continue;
      if (ch.state === 'hang' || ch.state === 'shake') Art.R(c, x - 1, L3.CEIL, 2, ch.y - 16 - L3.CEIL, '#2a2a2a');
      const sh = ch.state === 'shake' ? Math.sin(G.t * 60) * 0.12 : 0;
      c.save(); c.translate(x, ch.y); c.rotate(sh + ch.rot); Spr.draw(c, 'f_corr', 4, 0, 22, 1); c.restore();
    }
    for (const cp of wd.checkpoints) Art.checkpoint(c, cp.x - cx, L3.GROUND, cp.active, wd.t);
    for (const cl of wd.clouds) L3.drawCloud(c, cl, cx, 0);
    for (const p of wd.pickups) p.draw(c, cx, 0);
    for (const e of wd.enemies) e.draw(c, cx);
    this.player.draw(c, cx, 0);
    for (const g of wd.globs) g.draw(c, cx);
    if (wd.decals) { wd.decals = wd.decals.filter(d => G.t - d.t0 < 2.2); for (const d of wd.decals) { const age = G.t - d.t0; if (age < 0.22) Spr.drawC(c, 'soup', 3, d.x - cx, d.y - 10, 0, 0.6 + age * 3); if (d.floor) Spr.draw(c, 'soup', 2, d.x - cx, d.y + 3, 1, { alpha: Math.min(1, (2.2 - age) * 2) }); } }
    for (const p of wd.projs) p.draw(c, cx);
    this.drawDoorways(c, cx);
    c.save(); c.translate(-cx, 0); FX.draw(c); c.restore();
    G.drawBubbles(c, cx, 0);
    L3.drawFG(c, cx);
    c.restore();
    L3.drawHUD(c, this.player, wd);
    if (this.roomT > 0 && this.roomIdx >= 0) G.bigTitle(c, L3.ROOMS[this.roomIdx].name, Math.min(1, this.roomT), { size: 24, y: 110, color: '#ffd84a' });
    if (this.hint) Game.drawHint(c, this.hint.text, this.hintA);
    if (this.fade > 0) { c.fillStyle = `rgba(0,0,0,${this.fade})`; c.fillRect(0, 0, W, H); }
  }
};

// HUD уровня 3: здоровье + три оружия + газ
// передний план: предметы у самой камеры (кадры fg), двигаются быстрее фона
L3.FG = [
  [0, 520, 5], [2, 1500, 1], [5, 2700, 0], [1, 3400, 0],
  [0, 4300, 0], [7, 5000, 1], [0, 5850, 4],
  [1, 6900, 1], [3, 7700, 0], [2, 8700, 1], [0, 9500, 0],
  [4, 10300, 1], [6, 11100, 0], [2, 11900, 1], [1, 12600, 0],
  [6, 13400, 1], [7, 14200, 0], [2, 15000, 1],
];
L3.drawFG = function (c, camX) {
  for (const [fr, wx] of L3.FG) {
    const x = wx - camX * 1.35 + 0.35 * wx; // параллакс: ближе к камере — быстрее
    if (x < -160 || x > W + 160) continue;
    Spr.draw(c, 'fg', fr, x, H + 18, 1, { scale: 1.15, flash: null });
  }
};
L3.drawHUD = function (c, pl, wd) {
  const R = Art.R;
  Game.drawHUD(c, pl, wd);
  HUD.sub(c, 'ГАЗ', { k: 1 - (pl.fartCool > 0 ? pl.fartCool / 9 : 0) });     // под здоровьем: шкала перезарядки
};

// =====================================================================
// БОСС: шестирукий таракан на унитазе — фронтально, во весь экран (как финал Contra)
// таракан, унитаз, ноги и лапы — отдельные спрайты; лапы двухсегментные (сгибаются в локте)
// =====================================================================
L3.AZ = 1; L3.AVW = W; L3.AVH = H; L3.AG = 318; L3.BCX = W / 2; L3.BS = 1; L3.AS = 1.45; L3.TS = 1.08; L3.LS = 1.4;
L3.segDist = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, t = U.clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(px - ax - dx * t, py - ay - dy * t); };
// кадры parts5: 0 унитаз, 1 плечо, 2 нога, 3 клешня, 4 сигарета, 5 газета, 6 палец, 7 кровь, 8 культя
// сегменты: сустав (j) и кончик (t) в долях кадра
const SEG5 = {
  upper: { fr: 1, j: [0.08, 0.476], t: [0.92, 0.528] },
  claw: { fr: 3, j: [0.06, 0.515], t: [0.99, 0.42] },
  smoke: { fr: 4, j: [0.06, 0.645], t: [0.97, 0.62], ember: [0.97, 0.66] },
  paper: { fr: 5, j: [0.06, 0.527], t: [0.95, 0.32] },
  point: { fr: 6, j: [0.06, 0.581], t: [0.99, 0.164] },
};
L3.segLen = (g, sc) => { const f = Spr.frame(g.sheet || 'parts5', g.fr) || [0, 0, 240, 100]; return (g.t[0] - g.j[0]) * f[2] / 2 * sc; };
// нарисовать сегмент: сустав в точке (x,y), направление ang; если смотрит влево — отражаем по вертикали, чтобы «верх» оставался верхом
L3.drawSeg = function (c, g, x, y, ang, sc, o = {}) {
  const sh = g.sheet || 'parts5', f = Spr.frame(sh, g.fr); if (!f) return;
  const k = sc / 2, flip = o.flip != null ? o.flip : Math.cos(ang) < 0;
  c.save(); c.translate(x, y); c.rotate(ang); if (flip) c.scale(1, -1);
  if (o.filter) c.filter = o.filter;
  Spr.draw(c, sh, g.fr, (f[4] - g.j[0] * f[2]) * k, (f[5] - g.j[1] * f[3]) * k, 1, { scale: sc, flash: o.flash, alpha: o.alpha });
  c.restore();
};
L3.segPoint = function (g, x, y, ang, sc, p, flipO) {
  const f = Spr.frame(g.sheet || 'parts5', g.fr) || [0, 0, 240, 100], k = sc / 2, flip = (flipO != null ? flipO : Math.cos(ang) < 0) ? -1 : 1;
  const lx = (p[0] - g.j[0]) * f[2] * k, ly = (p[1] - g.j[1]) * f[3] * k * flip;
  return [x + Math.cos(ang) * lx - Math.sin(ang) * ly, y + Math.sin(ang) * lx + Math.cos(ang) * ly];
};
// точки тела относительно низа-центра корпуса (в мировых px при масштабе 1)
const BODY5 = { shoulderUp: [32, -100], shoulderMid: [34, -72], edgeUp: [42, -100], edgeMid: [48, -72], hip: [28, -26], mouth: [0, -90], head: [-34, -150, 68, 66] };
// сегменты ног (legs6): бедро и голень со ступнёй
const LEG6 = { thigh: { sheet: 'legs6', fr: 0, j: [0.08, 0.456], t: [0.92, 0.49] }, shin: { sheet: 'legs6', fr: 1, j: [0.06, 0.246], t: [0.66, 0.26] } };
L3.Arm5 = class {
  constructor(boss, side, slot, kind) {
    Object.assign(this, { boss, side, slot, kind, st: 0, state: 'grow', flash: 0, dead: false, grow: 0, cool: U.rand(0.8, 2.6), boomed: false, pointT: 0 });
    this.hp = this.maxHp = Math.round(13 * (G.BOSS_MULT || 1));
    this.a = L3.segLen(SEG5.upper, L3.AS); this.b = L3.segLen(SEG5[kind], L3.AS);
    this.tip = null; this.target = null;
  }
  get g() { return SEG5[this.pointT > 0 ? 'point' : this.kind]; }
  get shoulder() { const p = BODY5[this.slot === 'up' ? 'shoulderUp' : 'shoulderMid']; return this.boss.pt(p[0] * this.side, p[1]); }
  rest(t) {
    const [sx, sy] = this.shoulder, s = this.side, up = this.slot === 'up';
    return [sx + s * (up ? 140 : 150) + Math.sin(t * 1.9 + s + (up ? 0 : 2)) * 14, sy + (up ? 40 : 95) + Math.sin(t * 2.3 + s * 2 + (up ? 1 : 0)) * 12];
  }
  // двухзвенная ИК: локоть всегда выгнут вверх-наружу
  solve() {
    const [sx, sy] = this.shoulder, a = this.a * this.grow, b = this.b * this.grow;
    let [tx, ty] = this.tip; let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy) || 1;
    const dm = Math.max(Math.abs(a - b) + 2, Math.min(a + b - 2, d));
    const base = Math.atan2(dy, dx), cosA = U.clamp((a * a + dm * dm - b * b) / (2 * a * dm || 1), -1, 1);
    // из двух вариантов изгиба берём тот, где локоть снаружи тела и повыше
    const acA = Math.acos(cosA), score = t => { const x = Math.cos(t) * a, y = Math.sin(t) * a; return this.side * x - y * 0.5; };
    const th1 = score(base + acA) > score(base - acA) ? base + acA : base - acA;
    const ex = sx + Math.cos(th1) * a, ey = sy + Math.sin(th1) * a;
    const rx = sx + dx / d * dm, ry = sy + dy / d * dm;
    return { sx, sy, ex, ey, th1, th2: Math.atan2(ry - ey, rx - ex), rx, ry };
  }
  hitPoints() { const s = this.solve(); return [[s.ex, s.ey], [U.lerp(s.ex, s.rx, 0.5), U.lerp(s.ey, s.ry, 0.5)], [s.rx, s.ry]]; }
  ember() { const s = this.solve(); return L3.segPoint(SEG5.smoke, s.ex, s.ey, s.th2, L3.AS * this.grow, SEG5.smoke.ember); }
  set(s) { this.state = s; this.st = 0; }
  moveTip(x, y, sp, dt) { if (!this.tip) this.tip = [x, y]; this.tip[0] = U.lerp(this.tip[0], x, Math.min(1, dt * sp)); this.tip[1] = U.lerp(this.tip[1], y, Math.min(1, dt * sp)); }
  update(dt, ar) {
    const pl = ar.player, b = this.boss; this.st += dt; if (this.flash > 0) this.flash -= dt; if (this.pointT > 0) this.pointT -= dt;
    if (!this.tip) this.tip = this.rest(ar.t);
    const [rx, ry] = this.rest(ar.t);
    // сигарета тлеет всегда: огонёк и тонкая струйка дыма
    if (this.kind === 'smoke' && this.grow > 0.8 && Math.random() < dt * (this.state === 'drag' ? 16 : 5)) {
      const [ex, ey] = this.ember();
      FX.spawn({ x: ex, y: ey - 2, vx: U.rand(-6, 6), vy: -22, grav: -6, life: 1.1, color: U.choice(['#cfcfcf', '#b0b0b0']), size: 2, type: 'puff' });
    }
    switch (this.state) {
      case 'grow': this.grow = Math.min(1, this.grow + dt * 1.4); this.moveTip(rx, ry, 5, dt); if (this.grow >= 1) this.set(this.kind === 'paper' ? 'roll' : 'idle'); break;
      case 'roll': // сворачивает газету в трубочку
        this.moveTip(rx - this.side * 40, ry - 60 + Math.sin(this.st * 16) * 8, 6, dt);
        if (this.st < 1.2 && Math.random() < dt * 7) Sound.play('rope');
        if (this.st > 1.3) { this.set('idle'); this.cool = 0.6; }
        break;
      case 'idle':
        this.moveTip(rx, ry, 3, dt); this.cool -= dt;
        if (!this.guard && this.cool <= 0 && pl && !pl.dead && ar.canAttack(this)) {
          if (this.kind === 'smoke') { this.set('toMouth'); }
          else { this.set('raise'); Sound.play('rope'); }
        }
        break;
      case 'point': { // тычет пальцем в Валеру
        const [sx, sy] = this.shoulder, ang = Math.atan2(pl.y - 50 - sy, pl.x - sx);
        this.moveTip(sx + Math.cos(ang) * (this.a + this.b) * 0.85, sy + Math.sin(ang) * (this.a + this.b) * 0.85 + Math.sin(this.st * 18) * 6, 6, dt);
        if (this.st > 1.6) { this.pointT = 0; this.set('idle'); this.cool = U.rand(0.8, 1.6); }
        break;
      }
      case 'raise': { // замах — локоть вверх, клешня над головой
        const [sx, sy] = this.shoulder;
        this.moveTip(sx + this.side * 110, sy - 120 + Math.sin(this.st * 30) * 3, 5, dt);
        this.tx = U.clamp(pl.x + pl.vx * 0.15, 12, L3.AVW - 12);
        if (this.st > (this.kind === 'paper' ? 0.95 : 0.85)) { this.set('slam'); Sound.play('throw'); }
        break;
      }
      case 'slam': {
        this.moveTip(this.tx, L3.AG - 8, 16, dt);
        const hp = this.hitPoints(), [tx, ty] = hp[2];
        if (!this.boomed && this.st > 0.12) {
          this.boomed = true; G.shake(this.kind === 'paper' ? 7 : 5, 0.25); Sound.play(this.kind === 'paper' ? 'punch' : 'stomp');
          if (ty > L3.AG - 40) FX.dust(tx, L3.AG, 10);
          if (this.kind === 'paper') FX.popText(tx, L3.AG - 70, 'ШЛЁП!', '#ffffff');
        }
        if (this.st > 0.05 && this.st < 0.32 && pl && !pl.dead) {
          const r = this.kind === 'paper' ? 30 : 20;
          for (const [hx, hy] of hp.slice(1)) if (U.overlap({ x: hx - r, y: hy - r, w: r * 2, h: r * 2 }, pl.box)) { pl.hurt(this.kind === 'paper' ? 11 : 9, hx, ar.world); break; }
        }
        if (this.st > 1.3) { this.boomed = false; this.set('back'); } // лапа лежит на полу — удобно отстреливать
        break;
      }
      case 'retract': this.grow = Math.max(0.05, this.grow - dt * 2); this.moveTip(rx, ry, 4, dt); break;
      case 'back': this.moveTip(rx, ry, 4, dt); if (this.st > 0.7) { this.set('idle'); this.cool = U.rand(2.6, 4.0); } break;
      case 'toMouth': { // подносит сигарету ко рту и затягивается
        const [mx, my] = b.mouth;
        this.moveTip(mx + this.side * 34, my + 14, 4, dt);
        if (this.st > 0.6 && this.st < 0.7) { this.set('drag'); }
        break;
      }
      case 'drag': {
        const [mx, my] = b.mouth; this.moveTip(mx + this.side * 34, my + 14, 4, dt);
        b.face = 0; b.faceT = 0.2;
        if (this.st > 1.1) { this.set('back'); ar.blowSmoke(); }
        break;
      }
    }
  }
  // предплечье перед телом, когда лапа у лица (сигарета у рта, тычет пальцем)
  get front() { return this.state === 'toMouth' || this.state === 'drag'; }
  draw(c, part) {
    if (this.dead || !this.tip) return;
    const s = this.solve(), flash = this.flash > 0 ? '#ffffff' : null, sc = L3.AS * Math.max(0.05, this.grow);
    const filter = this.slot === 'mid' ? 'brightness(0.8)' : null;
    if (part !== 'upper' && (part === 'fore') === this.front) L3.drawSeg(c, this.g, s.ex, s.ey, s.th2, sc, { flash, filter });
    if (part !== 'fore') L3.drawSeg(c, SEG5.upper, s.sx, s.sy, s.th1, sc, { flash, filter });
  }
};
L3.Boss5 = class {
  constructor() {
    this.phase = 1; this.head = this.headMax = Math.round(26 * (G.BOSS_MULT || 1)); this.flash = 0; this.beamCool = 1.2; this.spitT = 3;
    this.x = L3.BCX; this.y = L3.AG; this.headH = 250; this.voice = 110;
    this.face = 0; this.faceT = 0; this.breath = 1; this.sway = 0; this.dy = 0;
    this.legs = [{ side: -1, lift: 0 }, { side: 1, lift: 0 }]; this.stompT = 3; this.stomp = null; this.tauntT = 7;
    this.stumps = [];
    this.arms = [new L3.Arm5(this, -1, 'mid', 'claw'), new L3.Arm5(this, 1, 'mid', 'claw'), new L3.Arm5(this, -1, 'up', 'claw'), new L3.Arm5(this, 1, 'up', 'claw')];
    this.arms[2].guard = this.arms[3].guard = true; // верхние только машут и тычут пальцем
    for (const a of this.arms) { a.grow = 1; a.state = 'idle'; }
  }
  // низ корпуса: сидит в чаше унитаза
  get base() { return [L3.BCX, L3.AG - 210 * 0.43 * L3.TS + 8 + this.dy]; }
  pt(ox, oy) { const [bx, by] = this.base, s = L3.BS; const x = ox * s, y = oy * s * this.breath; return [bx + x * Math.cos(this.sway) - y * Math.sin(this.sway), by + x * Math.sin(this.sway) + y * Math.cos(this.sway)]; }
  get mouth() { return this.pt(BODY5.mouth[0], BODY5.mouth[1]); }
  get bubSide() { const pl = L3.arenaPlayer; return pl && pl.x > L3.BCX ? -1 : 1; }
  get bx() { return L3.BCX + this.bubSide * 178; }
  get by() { return 118; }
  get tail() { const [mx, my] = this.mouth; return [mx + this.bubSide * 16, my - 4]; }
  get headBox() { const h = BODY5.head, [x, y] = this.pt(h[0], h[1]); return { x, y, w: h[2] * L3.BS, h: h[3] * L3.BS }; }
  get totalHp() {
    const m = G.BOSS_MULT || 1, arms = this.arms.reduce((s, a) => s + (a.dead || a.guard ? 0 : Math.max(0, a.hp)), 0);
    const next = 2 * Math.round(13 * m), grown = this.arms.some(x => !x.guard && !x.dead && x.kind !== 'claw');
    return this.head + arms + (this.phase === 1 || (this.phase === 2 && !grown && arms === 0) ? next : 0);
  }
  setFace(f, t) { this.face = f; this.faceT = t; }
};
const TAUNTS = ['Такой же рыжий, но не сын!', 'Эй, арбузная башка!', 'Мелом рисовать будешь? В школу вернись!', 'Санэпидемстанция не приедет, Валерик!', 'У меня шесть рук, а у тебя ни одной нормальной!', 'Иди к мамке, рыжий!', 'Ха! Ну и каска! Огородник!', 'Я тут прописан с 1987 года!'];
const LAUGHS = ['Ха-ха-ха! Больно, да?', 'Хе-хе, ещё хочешь?', 'Уа-ха-ха! Рыжий плачет!', 'Тапком по тебе плакать!'];
L3.Arena = class {
  constructor(level) {
    this.level = level;
    const wd = this.world = new Game.World(W, H);
    wd.stats = level.stats; wd.score = level.score;
    wd.addScore = n => { wd.score += n; level.score = wd.score; };
    wd.clouds = []; wd.globs = []; wd.floorY = L3.AG; wd.ceilY = -60;
    wd.addPlat({ x: -40, y: L3.AG, w: L3.AVW + 80, h: 60, oneway: false, look: 'none' });
    this.boss = L3.RoachBoss ? new L3.RoachBoss() : new L3.Boss5(); this.player = null; this.fighting = false; this.t = 0;
    this.smoke = []; this.acid = []; this.beam = null; this.dropT = 5; this.sinkK = 0; this.dying = null; this.pending = null; this.splats = [];
    wd.playerAttack = (hb, dmg) => this.hitBoss(hb, dmg);
    wd.acidSplat = x => this.addAcid(x, 30, 6);
    this.hint = null; this.hintA = 0; this.hintT = 0; this.actors = [];
  }
  startFight(pl) {
    this.player = pl; pl.controls = true; this.fighting = true; L3.arenaPlayer = pl;
    const oh = pl.hurt.bind(pl); pl.hurt = (...a) => { const r = oh(...a); if (r) this.onPlayerHurt(); return r; };
    this.hint = 'Сбей две нижние клешни — ими он бьёт. Бей мухобойкой, когда лапа на полу, или кидай мелки ({up}+удар — вверх, {up}+стрелка+удар — по диагонали).'; this.hintT = 7;
    this.boss.setFace(2, 1.5); G.say(this.boss, 'Шесть лап против одного арбуза? Смешно!', 2.2, { shout: true });
  }
  onPlayerHurt() { const b = this.boss; if (b.phase === 3 && this.beam) return; b.setFace(2, 1.3); if (Math.random() < 0.45) G.say(b, U.choice(LAUGHS), 1.4); }
  canAttack(a) {
    const pl = this.player, b = this.boss;
    const busy = b.arms.filter(x => !x.dead && x !== a && ['raise', 'slam', 'toMouth', 'drag', 'point'].includes(x.state)).length;
    if (busy >= (G.DIFF === 2 && b.phase > 1 ? 2 : 1) || b.stomp) return false;
    if (a.kind === 'claw') return a.side > 0 ? pl.x > L3.BCX - 60 : pl.x < L3.BCX + 60;
    return true;
  }
  blowSmoke() {
    const b = this.boss, [mx, my] = b.mouth, pl = this.player, dir = pl && pl.x < mx ? -1 : 1;
    b.setFace(4, 1.1);
    this.smoke.push({ x: mx + dir * 10, y: my + 4, vx: dir * 80, vy: 150, dir, t: 0, life: 99, r: 16, row: 1 });
    Sound.play('steam');
    G.say(b, U.choice(['Пфффф! Дыши глубже!', 'Кури, пока я добрый!', 'Минздрав предупреждал!', '«Прима» без фильтра!']), 1.4);
  }
  addAcid(x, hw, life) {
    const ex = this.acid.find(a => Math.abs((a.x1 + a.x2) / 2 - x) < hw * 0.7);
    if (ex) { ex.temp = Math.max(ex.temp, life); return; }
    this.acid.push({ x1: x - hw, x2: x + hw, temp: life });
  }
  hitBoss(hb, dmg) {
    const b = this.boss;
    if (!this.fighting) return false;
    for (const a of b.arms) {
      if (a.dead || a.guard || a.grow < 0.6) continue;
      for (const [hx, hy] of a.hitPoints()) if (U.overlap(hb, { x: hx - 18, y: hy - 18, w: 36, h: 36 })) { this.damageArm(a, dmg, hx, hy); return true; }
    }
    if (U.overlap(hb, b.headBox)) {
      if (b.phase < 3) { if (!this.dingT || this.dingT <= 0) { this.dingT = 0.6; Sound.play('clank'); b.setFace(2, 0.8); FX.popText(L3.BCX, 40, 'СНАЧАЛА ЛАПЫ!', '#ff8a4a'); } return true; }
      b.head -= dmg; b.flash = 0.08; b.setFace(1, 0.4); Sound.play('hit'); this.world.addScore(40 * dmg);
      FX.burst(hb.x + hb.w / 2, hb.y + hb.h / 2, 4, { colors: ['#8ce040', '#c8ff60'], speed: 90, life: 0.4 });
      if (b.head <= 0) { b.head = 0; this.bossDown(); }
      return true;
    }
    return false;
  }
  damageArm(a, dmg, hx, hy) {
    const b = this.boss;
    a.hp -= dmg; a.flash = 0.08; Sound.play('hit'); this.world.addScore(30 * dmg);
    FX.burst(hx, hy, 3, { colors: ['#8ce040', '#c8ff60'], speed: 70, life: 0.3 });
    if (a.hp > 0 || a.dead) return;
    a.dead = true; Sound.play('squeak'); G.shake(5, 0.3);
    // отлетевшая лапа — брызги зелёной крови, культя у тела продолжает сочиться
    const s = a.solve();
    this.splats.push({ x: s.rx, y: s.ry, vx: a.side * U.rand(60, 140), vy: -220, rot: 0, vr: U.rand(-6, 6), t: 0 });
    b.stumps.push({ side: a.side, slot: a.slot, t: 0 });
    for (let i = 0; i < 14; i++) FX.spawn({ x: s.sx + a.side * 14, y: s.sy, vx: a.side * U.rand(30, 160), vy: U.rand(-160, 20), grav: 600, life: 0.7, color: U.choice(['#8ce040', '#c8ff60', '#5aa020']), size: 3 });
    b.setFace(1, 1.6);
    G.say(b, U.choice(['Моя лапа!!! Я её сорок лет растил!', 'Ах ты ж гад рыжий!', 'Ну всё, тапок тебе!', 'Тьфу на тебя, санэпидемстанция!', 'Это была моя любимая лапа!']), 2, { shout: true });
    b.stompT = Math.min(b.stompT, 0.6); // от злости топает
    if (!b.arms.every(x => x.dead || x.guard)) return;
    if (b.phase === 1) {
      b.phase = 2;
      for (const x of b.arms) if (x.guard) x.set('retract'); // верхние клешни прячутся — вместо них сигарета и газета
      this.pending = { t: 1.0, fn: () => {
        b.arms = [new L3.Arm5(b, 1, 'up', 'paper'), new L3.Arm5(b, -1, 'up', 'smoke')];
        b.setFace(2, 1.5); G.say(b, 'Думаешь, всё? Ещё две есть! Сейчас почитаем «Вечерочек»!', 2.2, { shout: true });
        this.hint = 'Газета бьёт сверху, дым стелется по полу — перепрыгивай!'; this.hintT = 6;
      } };
    } else if (b.phase === 2) {
      b.phase = 3; b.arms = []; b.beamCool = 1.8;
      b.setFace(5, 2); G.say(b, 'Ах так?! Получай кислотой!!!', 1.8, { shout: true });
      this.hint = 'Лап больше нет! Бей в голову и убегай от кислотной струи!'; this.hintT = 6;
    }
  }
  bossDown() {
    const pl = this.player;
    this.fighting = false; pl.controls = false; pl.vx = 0; this.world.globs = []; this.smoke = []; this.beam = null; this.hint = null; this.hintT = 0;
    this.world.addScore(9000); this.level.stats.kills++; Music.stop(); Sound.play('squeak'); G.shake(6, 0.5);
    this.dying = 0; this.boss.setFace(5, 99); G.say(this.boss, 'Не-е-ет! Мой трон!..', 1.6, { shout: true });
  }
  updateStomp(dt) {
    const b = this.boss, pl = this.player, s = b.stomp;
    if (!s) {
      b.stompT -= dt;
      if (b.stompT <= 0 && this.fighting && !this.beam) { b.stomp = { leg: b.legs[pl && pl.x > L3.BCX ? 1 : 0], t: 0, hit: false }; b.stompT = U.rand(7, 10); b.setFace(1, 0.9); }
      return;
    }
    s.t += dt; const L = s.leg;
    if (s.t < 0.5) L.lift = U.lerp(L.lift, 40, Math.min(1, dt * 8));
    else { L.lift = Math.max(0, L.lift - dt * 420); }
    if (s.t >= 0.5 && L.lift <= 0 && !s.hit) {
      s.hit = true; G.shake(12, 0.5); Sound.play('stomp'); Sound.play('boom');
      const fx = L3.BCX + L.side * 108;
      FX.dust(fx, L3.AG, 16);
      for (let i = 0; i < 12; i++) FX.spawn({ x: U.rand(20, L3.AVW - 20), y: 0, vx: 0, vy: U.rand(40, 120), grav: 500, life: 1.2, color: U.choice(['#d8d0c0', '#a8a090']), size: 2 });
      if (pl && !pl.dead && pl.onGround && Math.abs(pl.x - fx) < 80) { pl.hurt(6, fx, this.world); pl.vy = -300; }
    }
    if (s.t > 0.9) b.stomp = null;
  }
  updateBeam(dt, pl) {
    const b = this.boss, bm = this.beam, [mx, my] = b.mouth, wd = this.world;
    bm.t += dt; b.setFace(3, 0.2);
    if (bm.st === 'charge') {
      bm.x = U.lerp(bm.x, pl.x, Math.min(1, dt * 5));
      if (Math.random() < dt * 30) { const a = Math.random() * 6.28, r = 26; FX.spawn({ x: mx + Math.cos(a) * r, y: my + Math.sin(a) * r, vx: -Math.cos(a) * 60, vy: -Math.sin(a) * 60, grav: 0, life: 0.4, color: U.choice(['#b8ff40', '#e8ffa0']), size: 2 }); }
      if (bm.t > 0.95) { bm.st = 'fire'; bm.t = 0; bm.lastX = bm.x; this.addAcid(bm.x, 30, 5.5); Sound.play('steam'); G.shake(3, 0.3); }
      return;
    }
    const sp = 85 * (G.DIFF === 2 ? 1.2 : G.DIFF === 0 ? 0.8 : 1);
    bm.x = U.clamp(U.approach(bm.x, pl.x, sp * dt), 8, L3.AVW - 8);
    if (Math.abs(bm.x - bm.lastX) > 18) { this.addAcid(bm.x, 28, 5.5); bm.lastX = bm.x; }
    if (Math.random() < dt * 40) FX.spawn({ x: bm.x + U.rand(-6, 6), y: L3.AG - 2, vx: U.rand(-60, 60), vy: U.rand(-160, -60), grav: 500, life: 0.4, color: U.choice(['#8ce040', '#c8ff60', '#eaffc0']), size: 2 });
    if (!pl.dead) {
      const d = Math.min(L3.segDist(pl.x, pl.y - 20, mx, my, bm.x, L3.AG), L3.segDist(pl.x, pl.y - 60, mx, my, bm.x, L3.AG));
      if (d < 11 && pl.hurt(10, bm.x, wd) && Math.random() < 0.5) G.say(pl, U.choice(['Жжётся!!!', 'Мой арбуз!']), 1);
    }
    if (bm.t > 1.6) { this.beam = null; b.beamCool = U.rand(2.6, 3.6); }
  }
  update(dt) {
    const wd = this.world, pl = this.player, b = this.boss;
    this.t += dt; wd.t += dt; if (this.fighting) this.level.stats.time += dt;
    b.breath = 1 + Math.sin(this.t * 2.2) * 0.014; b.sway = Math.sin(this.t * 1.1) * 0.025 + (b.face === 2 ? Math.sin(this.t * 22) * 0.02 : 0);
    b.dy = (b.stomp ? -Math.max(...b.legs.map(l => l.lift)) * 0.15 : 0);
    if (b.faceT > 0) b.faceT -= dt;
    if (this.dingT > 0) this.dingT -= dt;
    if (b.flash > 0) b.flash -= dt;
    if (pl) { pl.update(dt, wd); pl.x = U.clamp(pl.x, 10, L3.AVW - 10); }
    if (this.pending) { this.pending.t -= dt; if (this.pending.t <= 0) { const f = this.pending.fn; this.pending = null; f(); } }
    for (const a of b.arms) if (this.fighting) a.update(dt, this);
    b.arms = b.arms.filter(a => !a.dead);
    // культи сочатся зелёной кровью
    for (const st of b.stumps) { st.t += dt; if (Math.random() < dt * (st.t < 3 ? 14 : 4)) { const e = BODY5[st.slot === 'up' ? 'edgeUp' : 'edgeMid'], [x, y] = b.pt(e[0] * st.side, e[1] + 8); FX.spawn({ x: x + U.rand(-3, 3), y, vx: st.side * U.rand(0, 20), vy: U.rand(0, 30), grav: 520, life: 0.9, color: U.choice(['#8ce040', '#6ab828', '#c8ff60']), size: 2 }); } }
    for (const s of this.splats) { s.t += dt; s.vy += 900 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.vr * dt; if (s.y > L3.AG - 6) { s.y = L3.AG - 6; s.vy = 0; s.vx *= 0.8; s.vr = 0; } }
    this.splats = this.splats.filter(s => s.t < 3);
    this.updateStomp(dt);
    if (this.fighting) {
      // насмешки: тычет пальцем и ржёт
      b.tauntT -= dt;
      if (b.tauntT <= 0 && !this.beam && !pl.dead) {
        b.tauntT = U.rand(8, 12);
        const arm = b.arms.find(a => a.state === 'idle' && a.grow >= 1 && a.guard) || b.arms.find(a => a.state === 'idle' && a.grow >= 1);
        if (arm) { arm.set('point'); arm.pointT = 1.6; }
        b.setFace(2, 1.6); G.say(b, U.choice(TAUNTS), 2.2);
      }
      // фаза 3: кислотная струя изо рта + редкие плевки
      if (this.beam) this.updateBeam(dt, pl);
      else if (b.phase === 3 && !pl.dead && !b.stomp) {
        b.beamCool -= dt; b.spitT -= dt;
        if (b.beamCool <= 0) { this.beam = { st: 'charge', t: 0, x: pl.x }; Sound.play('warn'); }
        else if (b.spitT <= 0) {
          b.spitT = U.rand(3.5, 5); b.setFace(3, 0.5); const [mx, my] = b.mouth;
          for (let i = 0; i < 2; i++) { const tx = pl.x + U.rand(-60, 60), T = 0.9 + i * 0.15; wd.globs.push(new L3.Glob('acid', mx, my, (tx - mx) / T, (L3.AG - 10 - my - 0.5 * 900 * T * T) / T)); }
        }
      }
      // дым стелется по полу
      for (const s of this.smoke) {
        s.t += dt;
        if (s.y < L3.AG - 28) { s.y += s.vy * dt; s.x += s.vx * dt; } else { s.y = L3.AG - 28; s.x += s.dir * 135 * dt; }
        s.r = Math.min(36, 16 + s.t * 24);
        if (!pl.dead && Math.abs(pl.x - s.x) < s.r * 0.7 && pl.y > s.y - s.r * 0.6 && pl.y - 70 < s.y + s.r * 0.5) {
          if (pl.hurt(7, s.x, wd) && Math.random() < 0.5) G.say(pl, U.choice(['Кха-кха!', 'Фу, «Прима»!']), 1);
        }
      }
      this.smoke = this.smoke.filter(s => s.x > -60 && s.x < L3.AVW + 60);
      // кислотные лужи жгут ноги
      if (pl.onGround && !pl.dead) {
        const a = this.acid.find(a => pl.x > a.x1 + 4 && pl.x < a.x2 - 4);
        if (a) { this.acidT = (this.acidT || 0) - dt; if (this.acidT <= 0) { this.acidT = 0.5; if (pl.hurt(6, pl.x - pl.facing * 10, wd)) pl.vy = -380; } }
      }
      // мелки падают сверху
      this.dropT -= dt;
      if (this.dropT <= 0) { this.dropT = U.rand(4, 6); const p = new Game.Pickup(U.choice(['chalkbox', 'chalkbox', 'bread', 'pelmeni3']), U.rand(24, L3.AVW - 24), 0); p.falling = true; wd.pickups.push(p); }
      if (pl.dead && pl.deadT > 1.6 && !this.resetting) { this.resetting = true; this.level.stats.deaths++; this.pending = { t: 0.4, fn: () => { this.resetting = false; this.level.restartBoss(); } }; }
    }
    for (const a of this.acid) a.temp -= dt;
    this.acid = this.acid.filter(a => a.temp > 0);
    // поражение: таракан проваливается в унитаз
    if (this.dying != null) {
      this.dying += dt;
      if (this.dying > 1.1) {
        if (!this.sinkSnd) { this.sinkSnd = true; Sound.play('splash'); }
        if (!this.flushing) this.sinkK = Math.min(0.5, (this.dying - 1.1) / 1.5); // застрял: торчат голова и усы
        if (this.sinkK < 0.5 && Math.random() < dt * 40) FX.spawn({ x: L3.BCX + U.rand(-40, 40), y: L3.AG - 98, vx: U.rand(-90, 90), vy: U.rand(-220, -80), grav: 600, life: 0.6, color: U.choice(['#bfe8ff', '#ffffff', '#8cc8f0']), size: 2 });
        if (this.sinkK >= 0.5 && !this.doneSink) { this.doneSink = true; this.pending = { t: 0.6, fn: () => this.level.bossDefeated() }; }
      }
    }
    for (const g of wd.globs) g.update(dt, wd, pl, L3.AG);
    wd.globs = wd.globs.filter(g => !g.dead);
    for (const p of wd.projs) { p.update(dt, wd); if (!p.dead && this.hitBoss(p.box, p.dmg)) { p.dead = true; p.poof(); } }
    wd.projs = wd.projs.filter(p => !p.dead);
    if (pl) for (const p of wd.pickups) p.update(dt, wd, pl);
    wd.pickups = wd.pickups.filter(p => !p.dead);
    for (const a of this.actors) a.update(dt);
    if (this.hintT > 0) { this.hintT -= dt; this.hintA = Math.min(1, this.hintA + dt * 4); } else this.hintA = Math.max(0, this.hintA - dt * 3);
  }
  bossFace() {
    const b = this.boss;
    if (this.dying != null) return 5;
    if (this.beam) return 3;
    if (b.faceT > 0) return b.face;
    if (b.phase === 3) return 5;
    return b.phase === 2 && this.t % 6 < 1 ? 1 : 0;
  }
  drawLegs(c) {
    const b = this.boss;
    for (const L of b.legs) {
      // голень стоит вертикально, ступня на полу (при топоте — поднята); бедро тянется от таза к колену
      const [hx, hy] = b.pt(BODY5.hip[0] * L.side, BODY5.hip[1]);
      const fr = L.lift > 3 ? 1 : 0, fx = L3.BCX + L.side * 108, fy = L3.AG + 2 - L.lift;
      const kx = fx + L.side * (fr ? -7.5 : 0), ky = fy - 97;
      const dist = Math.hypot(kx - hx, ky - hy), th1 = Math.atan2(ky - hy, kx - hx);
      L3.drawSeg(c, LEG6.thigh, hx, hy, th1, L3.LS * dist / L3.segLen(LEG6.thigh, L3.LS));
      Spr.draw(c, 'shin7', fr, fx, fy, L.side);
    }
  }
  drawBody(c) {
    const b = this.boss, fr = this.bossFace(), [bx, by] = b.base, K = this.sinkK;
    const tf = Spr.frame('parts5', 0), th = (tf ? tf[3] / 2 : 210) * L3.TS, rimY = L3.AG - th * 0.43;
    const body = () => {
      c.save(); c.translate(bx, by + K * 190); c.rotate(b.sway + (this.spin || 0)); c.scale(L3.BS * (1 - 0.4 * K), L3.BS * b.breath);
      Spr.draw(c, 'boss6', fr, 0, 0, 1, { flash: b.flash > 0 ? '#ffffff' : null });
      c.restore();
    };
    if (K > 0) { c.save(); c.beginPath(); c.rect(0, 0, L3.AVW, rimY + 6); c.clip(); body(); c.restore(); }
    else { body(); return; }
    // когда тонет — передняя часть чаши закрывает его
    if (tf) { const k = 0.5 * L3.TS, sy = tf[3] * 0.56; c.drawImage(Spr.sheets.parts5.img, tf[0], tf[1] + sy, tf[2], tf[3] - sy, L3.BCX - tf[4] * k, L3.AG - (tf[3] - sy) * k, tf[2] * k, (tf[3] - sy) * k); }
  }
  drawStumps(c) {
    const b = this.boss;
    for (const st of b.stumps) { const e = BODY5[st.slot === 'up' ? 'edgeUp' : 'edgeMid'], [x, y] = b.pt(e[0] * st.side, e[1]); Spr.drawC(c, 'parts5', 8, x, y, st.side * -1.2, 0.55); }
  }
  drawBeam(c) {
    const bm = this.beam; if (!bm) return;
    const [mx, my] = this.boss.mouth, ix = bm.x, iy = L3.AG - 4;
    if (bm.st === 'charge') {
      Spr.drawC(c, 'parts4', 7, mx, my, 0, 0.3 + bm.t * 0.5);
      L3.drawPuddle(c, ix, L3.AG, 22 + bm.t * 30, Math.floor(G.t * 10) % 4, 0.5 + Math.sin(G.t * 30) * 0.3);
      return;
    }
    // струя кислоты: цепочка нарисованных пузырей-сгустков, с изгибом и дрожанием
    const n = Math.ceil(Math.hypot(ix - mx, iy - my) / 7);
    for (let i = 0; i <= n; i++) {
      const k = i / n, wob = Math.sin(k * 16 - G.t * 36) * 2.5 * (0.3 + k);
      const x = U.lerp(mx, ix, k) + wob, y = U.lerp(my, iy, k) + Math.sin(k * Math.PI) * 10;
      Spr.drawC(c, 'parts4', 7, x, y, (i * 1.7 + G.t * 8) % 6.28, 0.22 + 0.06 * Math.sin(i + G.t * 20) + k * 0.08);
    }
    L3.drawPuddle(c, ix, L3.AG, 58, Math.floor(G.t * 12) % 4);
  }
  draw(c) {
    const wd = this.world, b = this.boss;
    c.fillStyle = '#12100e'; c.fillRect(0, 0, W, H);
    c.save(); c.imageSmoothingEnabled = false;
    if (L3.img.boss2_bg) c.drawImage(L3.img.boss2_bg, 0, 0, L3.AVW, L3.AVH);
    Spr.drawC(c, 'poster', 0, 168, 176, -0.04, 1);
    const alive = this.sinkK <= 0;
    // порядок: унитаз → лапы и ноги (из-за корпуса) → тело (целиком, сидит на сиденье) → культи
    Spr.draw(c, 'parts5', 0, L3.BCX, L3.AG, 1, { scale: L3.TS });
    if (alive) { for (const a of b.arms) a.draw(c, 'back'); this.drawLegs(c); }
    this.drawBody(c);
    if (alive) for (const a of b.arms) if (a.front) a.draw(c, 'fore');
    if (alive) this.drawStumps(c);
    for (const s of this.splats) Spr.drawC(c, 'parts5', 7, s.x, s.y, s.rot, 0.6);
    for (const a of this.acid) {
      const fr = a.temp < 1.2 ? 5 : Math.floor(G.t * 6 + a.x1) % 4;
      L3.drawPuddle(c, (a.x1 + a.x2) / 2, L3.AG, a.x2 - a.x1, fr, Math.min(1, a.temp));
    }
    this.drawBeam(c);
    for (const s of this.smoke) L3.drawCloud(c, s, 0, 0);
    for (const p of wd.pickups) p.draw(c, 0, 0);
    for (const a of this.actors) a.draw(c, 0, 0);
    if (this.player) this.player.draw(c, 0, 0);
    for (const g of wd.globs) g.draw(c, 0);
    for (const p of wd.projs) p.draw(c, 0);
    FX.draw(c);
    G.drawBubbles(c, 0, 0);
    if (this.fighting && b.phase === 3) { const hb = b.headBox; if ((G.t * 4 | 0) % 2) G.text('ГОЛОВА!', hb.x + hb.w / 2, hb.y - 12, { align: 'center', color: '#ffd84a', outline: true }); }
    c.restore();
    if (this.player && this.fighting) {
      L3.drawHUD(c, this.player, wd);
      const tot = b.totalHp, mx = b.maxTotal || (b.maxTotal = tot);
      Art.R(c, 160, H - 26, 320, 16, '#111'); Art.R(c, 162, H - 24, 316, 12, '#3a1010');
      Art.R(c, 162, H - 24, Math.round(316 * Math.min(1, tot / mx)), 12, b.phase === 3 ? '#ff4020' : '#8a5a2a');
      G.text('ТАРАКАН НА ТРОНЕ · ФАЗА ' + b.phase, W / 2, H - 40, { align: 'center', color: '#e8c090', outline: true });
    }
    if (this.hint) Game.drawHint(c, this.hint, this.hintA, H - 96);
  }
};

// =====================================================================
// КОМИКС-СЦЕНЫ
// =====================================================================
L3.comic = function (level, panels, after) {
  // panels: [{img, cap, lines: [[who, text, bx, by]], sfx}]
  const st = { i: 0, t: 0, fade: 1, bubbles: [], cap: '', title: 0 };
  level.drawScene = c => {
    const p = panels[st.i]; if (!p) return;
    const img = p.image || L3.img[p.img];
    const k = 1 + Math.min(1, st.t / 6) * 0.05;
    c.fillStyle = '#0a0a0c'; c.fillRect(0, 0, W, H);
    if (img) { c.save(); c.translate(W / 2, H / 2); c.scale(k, k); c.drawImage(img, -W / 2, -H / 2, W, H); c.restore(); }
    if (st.cap) {
      const lines = G.wrap(st.cap, 380, 8);
      const cy = H - 34 - lines.length * 12;
      Art.R(c, 10, cy, 400, lines.length * 12 + 12, '#111'); Art.R(c, 12, cy + 2, 396, lines.length * 12 + 8, '#f2d84a');
      lines.forEach((l, j) => G.text(l, 20, cy + 6 + j * 12, { color: '#1a1a1a', shadow: false }));
    }
    for (const b of st.bubbles) G.drawBubble(c, b.x, b.y, b.text, { shout: b.shout, tail: b.tail });
    if (st.title > 0) { const fight = st.titleText === 'БОЙ!'; G.bigTitle(c, st.titleText, st.title, fight ? { size: 32, color: '#ff5a3a' } : { size: 24, color: '#ffd84a' }); }
    G.text('ENTER — дальше', W - 8, H - 12, { align: 'right', size: 8, color: 'rgba(255,255,255,0.55)' });
    if (st.fade > 0) { c.fillStyle = `rgba(0,0,0,${st.fade})`; c.fillRect(0, 0, W, H); }
  };
  level.updateScene = dt => { st.t += dt; FX.update(dt); };
  const waitKey = function* () { const t0 = G.t; yield () => G.t - t0 > 0.25 && (G.Input.pressed('start') || G.Input.pressed('jump') || G.Input.pressed('punch')); };
  return function* () {
    for (let i = 0; i < panels.length; i++) {
      const p = panels[i];
      st.i = i; st.t = 0; st.bubbles = []; st.cap = ''; st.title = 0;
      Sound.play(p.sfx || 'boom');
      yield* Scene.tween(0.35, k => { st.fade = 1 - k; });
      if (p.cap) { st.cap = p.cap; yield 0.4; } else st.cap = '';
      for (const [text, x, y, shout, tx, ty] of p.lines || []) {
        st.bubbles.push({ text, x, y, shout, tail: tx != null ? [tx, ty] : null }); Sound.play('blip', 300);
        yield* waitKey();
      }
      if (p.title) { st.bubbles = []; st.cap = ''; st.titleText = p.title; yield* Scene.tween(0.4, k => { st.title = k; }); }
      if (!(p.lines || []).length || p.title) yield* waitKey();
      yield* Scene.tween(0.3, k => { st.fade = k; });
    }
    if (after) yield* after();
  };
};

L3.sceneIntro = level => L3.comic(level, [
  { img: 'comic1', cap: 'Вечер. Валера добрался до своей квартиры...', lines: [['Ох... голова кружится... живот крутит...', 300, 70]] },
  { img: 'comic2', sfx: 'fart', cap: 'Пирожок из столовки дал о себе знать.', lines: [['ПФФФФФ!!!', 180, 120, true], ['Это что ещё такое?!', 470, 90]] },
  { img: 'comic3', cap: 'В квартире — гости. Много гостей.', lines: [['Рыба!', 250, 150], ['Суп почти готов!', 520, 60], ['Не мешай, у меня рекорд!', 470, 190]] },
  { img: 'comic4', cap: 'ОПЕРАЦИЯ «ДЕЗИНСЕКЦИЯ»', lines: [['Зря я в столовке у Машки взял тот пирожок...', 330, 60]], title: 'УРОВЕНЬ 3: ГЛЮКИ' },
]);
L3.sceneBoss = level => L3.comic(level, [
  { img: 'boss_read2', lines: [['Теперь это мой туалет! Проваливай!', 520, 64, false, 362, 120], ['Мой сральник никто не займёт! Туалетная бумага стала слишком дорогой!', 150, 118, false, 118, 176]], title: 'БОЙ!' },
]);
L3.sceneEnd = level => L3.comic(level, [
  { img: 'comic5', sfx: 'splash', cap: 'Валера очнулся...', lines: [['Так это всё глюки?! И бумага кончилась!!!', 118, 74, false, 292, 98]] },
  { img: 'comic6', sfx: 'bell', cap: 'На кухне зазвонил телефон.', lines: [['Валера, это я, Вова! Я в клубе «Дикие кошки»! Срочно приезжай, спаси меня!', 380, 50], ['Держись, Вова! Еду!', 200, 150]] },
  { img: 'comic7', sfx: 'rope', cap: 'А за окном...', lines: [['Его даже наш экспериментальный яд не взял!', 180, 60], ['Вот это мужчина!', 470, 90]], title: 'КОНЕЦ УРОВНЯ 3' },
]);

// финал боя: таракан уже в унитазе, Валера запрыгивает и смывает
L3.sceneFlush = function (level) {
  const ar = level.arena;
  const v = new G.Actor('valera3', ar.player.x, L3.AG, ar.player.facing);
  ar.player = null; ar.actors = [v];
  const b = ar.boss, head = { get x() { return L3.BCX; }, y: L3.AG, headH: 150, voice: 90, get tail() { return [L3.BCX + 10, L3.AG - 118]; }, bx: L3.BCX + 170, by: 120 };
  level.drawScene = c => { ar.draw(c); Scene.drawDialog(c); };
  level.updateScene = dt => { ar.update(dt); FX.update(dt); G.updateBubbles(dt); };
  const topY = L3.AG - 210 * L3.TS + 4; // крышка бачка
  const hop = function* (x0, y0, x1, y1, h, dur) { v.setAnim('jump'); Sound.play('jump'); yield* Scene.tween(dur, k => { v.x = U.lerp(x0, x1, k); v.y = U.lerp(y0, y1, k) - Math.sin(k * Math.PI) * h; v.setAnim(k < 0.5 ? 'jump' : 'fall'); }); };
  return function* () {
    G.say(head, 'Бульк... Я застрял... Я ещё вернусь... через канализацию!', 2.4);
    yield 2.2;
    // подбегает к унитазу
    const side = v.x < L3.BCX ? -1 : 1, x0 = v.x, sx = L3.BCX + side * 90;
    v.facing = -side; v.setAnim('run');
    yield* Scene.tween(Math.abs(sx - x0) / 170 + 0.05, k => { v.x = U.lerp(x0, sx, k); });
    // запрыгивает на бачок
    yield* hop(sx, L3.AG, L3.BCX + side * 26, topY, 70, 0.7);
    v.setAnim('angry'); v.facing = -side; G.shake(2, 0.2); Sound.play('stomp');
    G.say(v, 'Ну всё, усатый. Счёт за воду — за мой счёт!', 1.8);
    yield 1.9;
    // прыгает на кнопку смыва
    yield* hop(v.x, topY, L3.BCX, topY - 2, 44, 0.5);
    v.setAnim('crouch'); Sound.play('lever'); G.shake(4, 0.3);
    G.say(v, 'СМЫВАЮ!!!', 1.4, { shout: true });
    yield 0.25;
    // водоворот: таракана крутит и смывает
    ar.flushing = true; Sound.play('splash'); Sound.play('steam');
    G.say(head, 'Не-е-ет! Только не в канализаци-и-и...', 1.4, { shout: true });
    yield* Scene.tween(2.4, k => {   // 2.4 с: кадры смыва s5-s8 (l3fight.sinkFrame)
      ar.sinkK = U.lerp(0.5, 1, k); ar.spin = Math.sin(k * 30) * 0.3 * (1 - k) + k * 6;
      if (Math.random() < 0.8) FX.spawn({ x: L3.BCX + U.rand(-34, 34), y: L3.AG - 96, vx: U.rand(-80, 80), vy: U.rand(-200, -60), grav: 500, life: 0.8, color: U.choice(['#bfe8ff', '#ffffff', '#8cc8f0']), size: 3 });
    });
    G.bubbles = G.bubbles.filter(x => x.target !== head);
    yield 0.5;
    // спрыгивает и ставит точку
    yield* hop(v.x, topY, L3.BCX - 100, L3.AG, 40, 0.6);
    v.setAnim('angry'); v.facing = 1;
    yield 0.3;
    G.say(v, 'Мой туалет — мои правила.', 1.8);
    yield 2.0;
  };
};

// ---------- контроллер уровня ----------
L3.Level = class {
  constructor() {
    this.id = 3;
    this.stats = { time: 0, dmg: 0, kills: 0, deflect: 0, secrets: 0, food: 0, deaths: 0 };
    this.score = 0; this.mode = null;
  }
  start(opts = {}) {
    if (opts.boss) { this.carry3 = { ammo3: { swatter: 100, chalk: 30 }, weapon: 'chalk' }; this.goBoss(); return; }
    this.playScene(L3.sceneIntro(this), () => this.startRun());
  }
  playScene(gen, next) { this.mode = 'scene'; Scene.run(gen, next); }
  startRun() { this.mode = 'run'; FX.list = []; G.bubbles = []; this.run = new L3.Run(this); Music.play('epic'); G.say(this.run.player, 'Ну, тараканьё, держись!', 2); }
  reachToilet(run) { this.carry3 = { ammo3: Object.assign({}, run.player.ammo3), weapon: run.player.weapon }; this.goBoss(); }
  goBoss() { Music.stop(); this.playScene(L3.sceneBoss(this), () => this.startBoss()); }
  startBoss(restart) {
    if (!restart) Pager.boss(3);
    this.arena = new L3.Arena(this);
    const pl = new L3.Player(40, L3.AG);
    Object.assign(pl.ammo3, this.carry3 ? this.carry3.ammo3 : {}); pl.ammo3.chalk = Math.max(pl.ammo3.chalk, 25);
    pl.weapon = 'chalk';
    this.arena.startFight(pl);
    this.mode = 'boss'; FX.list = []; G.bubbles = [];
    Music.play('epicBoss');
    if (restart) G.say(pl, 'Второй заход, усатый!', 1.5);
  }
  restartBoss() { this.startBoss(true); }
  bossDefeated() { this.playScene(L3.sceneFlush(this), () => this.playScene(L3.sceneEnd(this), () => { this.mode = 'done'; G.onLevelComplete(this); })); }
  update(dt) {
    if (this.mode === 'scene') { Scene.tick(dt); if (this.updateScene) this.updateScene(dt); }
    else if (this.mode === 'run') { this.run.update(dt); FX.update(dt); G.updateBubbles(dt); }
    else if (this.mode === 'boss') { this.arena.update(dt); FX.update(dt); G.updateBubbles(dt); }
  }
  draw(c) {
    if (this.mode === 'scene' && this.drawScene) { this.drawScene(c); if (Scene.t < 3) G.text('Esc — пропустить', 8, H - 12, { size: 8, color: 'rgba(255,255,255,0.5)' }); }
    else if (this.mode === 'run') this.run.draw(c);
    else if (this.mode === 'boss') this.arena.draw(c);
  }
  get canPause() { return this.mode === 'run' || this.mode === 'boss'; }
};
