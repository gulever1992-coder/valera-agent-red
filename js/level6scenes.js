'use strict';
// ============ УРОВЕНЬ 6: катсцены и класс уровня ============
WHO.vande = { name: 'ВАНДЕЛОРД', color: '#d8a0ff', voice: 150 };
WHO.vova6 = { name: 'ВОВА', color: '#ff7a7a', voice: 300 };
WHO.wiz = { name: 'ОЧКАРИК', color: '#ffd84a', voice: 420 };
WHO.vova = WHO.vova || { name: 'ВОВА', color: '#ffb070', voice: 300 };

// сцена в мире уровня: фон + игрок/актёры + диалог
L6.sceneDraw = function (level, run, extra) {
  const st = level.sc = { fade: 0, title: null, flash: 0, extra: null };
  { const tx = U.clamp(run.player.x - W * 0.4, 0, L6.W - W); if (Math.abs(run.world.cam.x - tx) > W * 0.5) run.world.cam.x = tx; }   // герой всегда в кадре сцены
  level.drawScene = c => {
    const cx = Math.round(run.world.cam.x);
    run.drawWorld(c, cx);
    for (const e of run.world.enemies) if (e.x - cx > -160 && e.x - cx < W + 160) e.draw(c, cx, 0);
    for (const f of run.fx) f.draw(c, cx);
    run.player.draw(c, cx, 0);
    run.drawLayerFront(c, cx);
    c.save(); c.translate(-cx, 0); FX.draw(c); c.restore();
    if (extra && extra.draw) extra.draw(c, cx);
    L6.drawMushroomFX(c, run.player);
    G.drawBubbles(c, cx, 0);
    Scene.drawDialog(c);
    if (st.title) G.levelCard(c, st.title.k, st.title.a, st.title.b, st.title.c);
    if (st.flash > 0) { c.fillStyle = `rgba(255,255,255,${st.flash})`; c.fillRect(0, 0, W, H); }
    if (st.fade > 0) { c.fillStyle = `rgba(0,0,0,${st.fade})`; c.fillRect(0, 0, W, H); }
  };
  level.updateScene = dt => { run.player.animT += dt; if (extra && extra.update) extra.update(dt); FX.update(dt); G.updateBubbles(dt); for (const f of run.fx) f.alive = f.update(dt, run); run.fx = run.fx.filter(f => f.alive); };
  return st;
};

// ---------- 1. старт: «наверно Вову похитили» ----------
L6.sceneStart = function (level, run) {
  const st = L6.sceneDraw(level, run);
  const pl = run.player; pl.controls = false; pl.x = 70; pl.facing = 1; pl.onGround = true;
  return function* () {
    Music.play('city');
    st.fade = 1; pl.setAnim('walk');
    yield* Scene.tween(0.9, k => { st.fade = 1 - k; });
    yield* Scene.moveTo(pl, 190, 55, 'walk');
    pl.forcePose = 'hurt'; pl.setAnim('hurt'); yield 0.4; pl.forcePose = 'scratch'; pl.setAnim('scratch');
    yield* Scene.say('valera', 'Ох... после аварии вся спина болит. А Вовы нигде нет.', pl);
    pl.forcePose = null; pl.setAnim('stand');
    yield* Scene.say('valera', 'Наверно, его похитили! Или он опять потерялся! Нужно найти его срочно!', pl);
    pl.forcePose = 'dazed'; pl.setAnim('dazed'); yield 0.7; pl.forcePose = null;
    yield* Scene.say('valera', 'Следы на земле ведут в лес. Пойду по ним.', pl);
    st.title = { k: 0, a: 'УРОВЕНЬ 6', b: 'ГРИБНОЙ ДОЖДЬ', c: 'Лес за городом. Утро.' };
    yield* Scene.tween(0.4, k => { st.title.k = k; });
    yield 1.6;
    yield* Scene.tween(0.4, k => { st.title.k = 1 - k; });
    st.title = null;
  };
};

// ---------- 2. надкусанный мухомор: Валера вырастает вдвое ----------
L6.sceneEat = function (level, run) {
  const st = L6.sceneDraw(level, run);
  const pl = run.player; pl.controls = false; pl.vx = 0;
  return function* () {
    Music.play('city');
    yield* Scene.moveTo(pl, L6.EAT_X - 36, 70, 'walk');
    pl.facing = 1; pl.forcePose = 'look'; pl.setAnim('look'); yield 0.6;
    yield* Scene.say('valera', 'Надкусанный мухомор! Здесь точно был Вова!', pl);
    yield* Scene.say('valera', 'Очевидно, еды тут нет. Нужно выживать! Съем и я этот гриб!', pl);
    run.eatProp = null;
    pl.forcePose = 'eat0'; pl.setAnim('eat0'); yield 0.9;
    pl.forcePose = 'eat1'; pl.setAnim('eat1'); pl.mushroomFX = 5; Sound.play('swig'); yield 0.5;
    pl.forcePose = 'chew'; pl.setAnim('chew'); yield 1.1;
    pl.forcePose = 'eat3'; pl.setAnim('eat3'); yield 0.7;
    G.say(pl, 'Что-то мне нехорошо...', 1.3);
    pl.forcePose = 'eat4'; pl.setAnim('eat4'); Sound.play('boom', 0.5);
    yield* Scene.tween(0.9, k => { pl.sc = U.lerp(1, 1.25, k); G.shake(2, 0.1); });
    pl.forcePose = 'glow'; pl.setAnim('glow');
    yield* Scene.tween(1.1, k => { pl.sc = U.lerp(1.25, 1.5, U.easeOut(k)); if (Math.random() < 0.5) FX.burst(pl.x, pl.y - 70 * pl.sc, 2, { colors: ['#9fd4ff', '#ffffff', '#ff7a7a'], speed: 140, life: 0.5, grav: 0 }); st.flash = Math.sin(k * 9) * 0.25 > 0 ? Math.sin(k * 9) * 0.25 : 0; });
    st.flash = 0; G.shake(8, 0.6); G.flash(0.25); Sound.play('boom');
    pl.sc = 1.5; pl.grow(false);
    pl.forcePose = 'roar'; pl.setAnim('roar'); yield 0.8;
    yield* Scene.say('valera', 'Я стал огромным! Но, похоже, ненадолго. Вова, я иду!', pl);
    pl.forcePose = null; pl.setAnim('stand');
    level.grown = true;
    run.hints.push({ x: pl.x - 10, w: 700, text: 'Теперь ты вдвое больше и сильнее. Но лес полон врагов!', shown: 0 });
  };
};

// ---------- 3. очкарик без сознания и волшебная палочка ----------
L6.sceneWand = function (level, run) {
  const prop = run.wizProp;
  const wiz = { x: prop.x, y: L6.GROUND, headH: 36, voice: 350 };
  const st = L6.sceneDraw(level, run);
  const pl = run.player; pl.controls = false; pl.vx = 0;
  return function* () {
    yield* Scene.moveTo(pl, L6.WIZ_X - 60 * pl.sc, 70, 'walk');
    pl.facing = 1; pl.forcePose = 'look'; pl.setAnim('look'); yield 0.5;
    yield* Scene.say('valera', 'Это ещё кто? Очкарик в чёрной мантии лежит без сознания.', pl);
    yield* Scene.say('valera', 'А в руке у него... волшебная палочка!', pl);
    pl.forcePose = 'kneel'; pl.setAnim('kneel'); yield 0.9;
    prop.fr = 1; Sound.play('pickup'); FX.burst(prop.x, L6.GROUND - 20, 14, { colors: ['#9fd4ff', '#ffffff', '#c8a0ff'], speed: 130, life: 0.6, grav: 0 });
    level.wand = true; pl.hasWand = true;
    pl.forcePose = 'look'; pl.setAnim('look'); yield 0.7;
    yield* Scene.say('valera', 'Заберу. Ему она всё равно ни к чему.', pl);
    pl.forcePose = 'flourish'; pl.setAnim('flourish'); Sound.play('zap'); yield 0.9;
    yield* Scene.say('valera', 'Абра-кадабра! Посмотрим, что будет.', pl);
    pl.forcePose = 'victory'; pl.setAnim('victory'); yield 0.8;
    prop.fr = 5;
    G.say(wiz, 'Мои... очки?..', 2.0);
    yield 1.2;
    pl.forcePose = null; pl.setAnim('stand');
    run.hints.push({ x: pl.x - 10, w: 900, text: '{punch} или {throw} — заклинание. Палочка перезаряжается 5 секунд — пока ждёшь, бей кулаками. {switch} — сменить оружие.', shown: 0 });
  };
};

// ---------- 4. арена: Ванделорд на берегу ----------
L6.sceneBossIntro = function (level) {
  const ar = level.arena, b = ar.boss, pl = ar.player;
  const st = level.sc = { fade: 0, title: 0 };
  level.drawScene = c => {
    ar.draw(c);
    Scene.drawDialog(c);
    G.levelCard(c, st.title, 'БОСС', 'ВАНДЕЛОРД', 'Грибной некромант', { ac: '#ff6a4a', bc: '#d8a0ff' });
    if (st.fade > 0) { c.fillStyle = `rgba(0,0,0,${st.fade})`; c.fillRect(0, 0, W, H); }
  };
  level.updateScene = dt => { b.animT += dt; b.t += dt; pl.animT += dt; FX.update(dt); G.updateBubbles(dt); };
  return function* () {
    Music.play('boss');
    b.state = 'wait'; b.play('stroke'); b.facing = -1;
    pl.x = L6.arenaMark('hero').x || L6.ARENA_X + 120; pl.facing = 1; pl.setAnim('stand'); pl.forcePose = null;
    st.fade = 1; yield* Scene.tween(0.8, k => { st.fade = 1 - k; });
    yield 0.5;
    yield* Scene.say('valera', 'Не нужно было догадываться: раз есть грибы, значит есть Ванделорд.', pl);
    b.play('smirk');
    yield* Scene.say('vande', 'Валера, ты мешаешь нашему раю в шалаше с Вовой. После того как он попробовал гриб, его мозг навсегда изменился.', b);
    yield* Scene.say('valera', 'Я заберу от тебя Вову.', pl);
    b.play('skyArms'); Sound.play('boom', 0.7); G.shake(3, 0.4);
    yield* Scene.say('vande', 'ДНК графа Вальдемара никогда не станет прежним! Теперь он гриб!', b);
    b.play('laugh'); yield 0.8;
    b.play('crossed');
    yield* Scene.tween(0.4, k => { st.title = k; });
    yield 1.3;
    yield* Scene.tween(0.4, k => { st.title = 1 - k; });
    st.title = 0; b.play('idle');
  };
};

// ---------- 5. финал: Вова-мухомор и вертолёт ----------
// спецназ в вертолёте (Flow, tools/p6/build_heli.py): небо, бегущий лес, вертолёт, лопасти (4 кадра), крупный план с говорящими головами
L6.drawHeli = (c, st) => {
  const I = L6.img, t = st.ht || 0, strip = (im, sp, y, s) => { if (!im) return; const w = im.width / 2 * s, h = im.height / 2 * s, off = t * sp;
    for (let i = Math.floor(off / w); i * w - off < W; i++) { const x = i * w - off; c.save(); if (i % 2) { c.translate(x + w, 0); c.scale(-1, 1); } else c.translate(x, 0); c.drawImage(im, 0, y, w + 0.5, h); c.restore(); } };
  if (I.heli_sky) c.drawImage(I.heli_sky, -20 - Math.min(20, t * 2), -12, W + 40, 382);
  if (st.shot === 1) {
    strip(I.heli_forest, 190, 222, 1);
    const im = st.talk && Math.sin(t * 13) > -0.45 ? I['heli_m' + st.talk] || I.heli_m : I.heli_m, z = 1.07 + Math.min(0.04, t * 0.005), bx = Math.sin(t * 2.1) * 2 + Math.sin(t * 31) * 0.4, by = Math.sin(t * 1.5) * 3 + Math.sin(t * 37) * 0.5;
    if (im) c.drawImage(im, W / 2 - W / 2 * z + bx, by - 4, W * z, W * z * im.height / im.width);
    if ((t * 18 | 0) % 2) { c.fillStyle = 'rgba(0,0,0,0.05)'; c.fillRect(0, 0, W, H); }   // тень лопастей
    return;
  }
  const q = st.shot === 2 ? t - (st.ht2 || 0) : t, s = 1.02, x = st.shot === 2 ? -14 - q * 40 : -190 + U.easeOut(Math.min(1, q / 2.6)) * 178, y = 4 + Math.sin(t * 1.7) * 5 + Math.sin(t * 29) * 0.4 - (st.shot === 2 ? q * q * 14 : 0);
  strip(I.heli_forest, 120, 214, 0.8);
  c.save(); c.translate(x, y); c.rotate(0.015 + Math.sin(t * 1.1) * 0.006); c.scale(s, s);
  if (I.heli_w) c.drawImage(I.heli_w, 0, 0, W, W * I.heli_w.height / I.heli_w.width);
  const R = I.heli_rotor; if (R) { const n = t * 26, f = Math.floor(n) % 4, ga = c.globalAlpha, dr = (i, a) => { c.globalAlpha = a; c.drawImage(R, 0, i * 148, 1280, 148, 0.5, 36 - 37, W, 74); }; dr((f + 3) % 4, 0.3); dr((f + 2) % 4, 0.15); dr(f, 0.85); c.globalAlpha = ga; }
  c.restore();
  strip(I.heli_forest, 420, 292, 1.5);
};
L6.sceneFinale = function (level) {
  const ar = level.arena, b = ar.boss, pl = ar.player;
  const st = level.sc = { fade: 0, heli: 0, poof: 0 };
  const vova = new G.Actor('vova6', L6.ARENA_X - 40, L6.GROUND, 1); vova.setAnim('run'); vova.voice = 300; vova.visible = false; vova.scale = 1;
  const wiz = new G.Actor('wiz6', L6.ARENA_X - 40, L6.GROUND, 1); wiz.voice = 420; wiz.visible = false; wiz.headH = 70; wiz.scale = 1;
  let wandOnGround = null;
  let poofT = -1;
  level.drawScene = c => {
    if (st.heli > 0) {
      c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
      c.globalAlpha = Math.min(1, st.heli);
      L6.drawHeli(c, st);
      c.globalAlpha = 1;
      Scene.drawDialog(c);
    } else {
      ar.draw(c);
      const cx = L6.ARENA_X;
      vova.draw(c, cx, 0);
      if (wandOnGround) Spr.drawC(c, 'items6', 2, wandOnGround.x - cx, L6.GROUND - 3, wandOnGround.r, 0.8);
      wiz.draw(c, cx, 0);
      L6.drawFront(c, ar.run.platSpr.filter(p => p.x >= cx - 60), cx, [{ x: b.x, y: b.y, force: true, redraw: () => b.draw(c, cx) }, { x: pl.x, y: pl.y, force: true, redraw: () => pl.draw(c, cx, 0) }, { x: vova.x, y: vova.y, force: true, redraw: () => vova.draw(c, cx, 0) }, { x: wiz.x, y: wiz.y, force: true, redraw: () => wiz.draw(c, cx, 0) }]);   // брёвна перед Вовой
      if (poofT >= 0 && poofT < 0.6) { const k = poofT / 0.6; c.globalAlpha = 1 - k; Spr.drawC(c, 'vfx6', 11, vova.x - cx, vova.y - 50, 0, 0.8 + k); Spr.drawC(c, 'gibs6', 6, vova.x - cx, vova.y - 50, 0, 1.2 + k * 1.6); c.globalAlpha = 1; }
      G.drawBubbles(c, cx, 0);
      Scene.drawDialog(c);
    }
    if (st.fade > 0) { c.fillStyle = `rgba(0,0,0,${st.fade})`; c.fillRect(0, 0, W, H); }
  };
  level.updateScene = dt => { if (st.heli) st.ht += dt; b.animT += dt; pl.animT += dt; vova.update(dt); wiz.update(dt); if (poofT >= 0) poofT += dt; FX.update(dt); G.updateBubbles(dt); };
  return function* () {
    Music.play('city');
    b.state = 'down'; b.play('ko'); pl.forcePose = null; pl.setAnim('stand'); pl.hasWand = true; ar.hint = null; ar.hintA = 0; ar.hintT = 0;
    yield 1.0;
    yield* Scene.say('valera', 'Готов... Теперь Вова свободен!', pl);
    vova.visible = true; vova.x = L6.ARENA_X - 30; vova.facing = 1;
    yield* Scene.moveTo(vova, pl.x - 90, 110, 'run');
    vova.setAnim('laugh');
    yield 0.6;
    yield* Scene.say('valera', 'Вова! Ты хотел куда-то меня привезти?', pl);
    vova.setAnim('point');
    yield* Scene.say('vova6', 'Отстань от меня! Иди в своё заводоуправление!', vova);
    poofT = 0; Sound.play('boom', 0.9); G.shake(5, 0.4); G.flash(0.15);
    yield 0.35;
    vova.setAnim('shroom'); vova.scale = 1.5;
    yield 0.9;
    pl.forcePose = 'dazed'; pl.setAnim('dazed');
    yield 0.8;
    yield* Scene.say('valera', 'Ладно... Пойду дальше один.', pl);
    // очкарик, у которого Валера забрал палочку, догоняет его
    pl.forcePose = null; pl.setAnim('stand'); pl.facing = 1;
    wiz.visible = true; wiz.x = L6.ARENA_X - 30; wiz.facing = 1;
    yield* Scene.moveTo(wiz, pl.x - 34, 120, 'sneak');
    wiz.setAnim('kick'); Sound.play('punch', 1.2); G.shake(5, 0.3);
    FX.burst(pl.x - 10, pl.y - 30, 10, { colors: ['#ffffff', '#ffd84a'], speed: 140, life: 0.4, grav: 0 });
    pl.forcePose = 'kicked'; pl.setAnim('kicked'); G.say(pl, 'АЙ!!!', 1.0);
    wandOnGround = { x: pl.x + 20, r: 0 };
    yield* Scene.tween(0.45, k => { pl.x += 2.4; wandOnGround.x += 4.2; wandOnGround.r = k * 6; });   // палочка вылетает вперёд, дальше Валеры
    pl.forcePose = 'rubKnees'; pl.setAnim('rubKnees'); pl.hasWand = false; Sound.play('hurt'); FX.dust(pl.x, pl.y, 6);
    yield 0.6;
    yield* Scene.moveTo(wiz, wandOnGround.x - 6, 160, 'sneak');   // бежит к упавшей палочке (руки пустые)
    wandOnGround = null; wiz.setAnim('grab'); yield 0.45;   // на кадре «хватает» палочка уже нарисована у руки
 Sound.play('pickup'); FX.burst(wiz.x + 14, L6.GROUND - 10, 12, { colors: ['#9fd4ff', '#ffffff', '#c8a0ff'], speed: 120, life: 0.5, grav: 0 });
    wiz.setAnim('run'); yield 0.3;
    yield* Scene.say('wiz', 'Палочку свою не отдам! Колдуй своими кулаками, Валера!', wiz);
    pl.forcePose = 'lookBack'; pl.setAnim('lookBack'); pl.facing = -1;
    yield* Scene.say('valera', 'Э! Это вообще-то я твоего грибного некроманта победил!', pl);
    yield* Scene.moveTo(wiz, L6.ARENA_X + W + 60, 210, 'run');
    wiz.visible = false;
    pl.forcePose = 'headScratch'; pl.setAnim('headScratch'); pl.facing = 1;
    yield* Scene.say('valera', 'Ни Вовы, ни палочки... Зато задница цела. Почти.', pl);
    yield* Scene.tween(0.7, k => { st.fade = k; });
    yield 0.3;
    st.heli = 1; st.fade = 1; st.ht = 0; st.shot = 0;
    yield* Scene.tween(0.8, k => { st.fade = 1 - k; });
    yield 2.2;   // общий план: вертолёт летит над осенним лесом
    yield* Scene.tween(0.25, k => { st.fade = k; }); st.shot = 1; yield* Scene.tween(0.25, k => { st.fade = 1 - k; });
    st.talk = 'a'; yield* Scene.say('commando', 'Ха-ха! Он остался один!', null);
    st.talk = 'b'; yield* Scene.say('commando2', 'Всё идёт по нашему плану!', null);
    st.talk = null; yield 0.6;
    yield* Scene.tween(0.25, k => { st.fade = k; }); st.shot = 2; st.ht2 = st.ht; yield* Scene.tween(0.25, k => { st.fade = 1 - k; }); yield 1.2;
    yield* Scene.tween(0.8, k => { st.fade = k; });
  };
};

// ---------- уровень ----------
L6.Level = class {
  constructor(carry) {
    this.id = 6;
    this.stats = { time: 0, dmg: 0, kills: 0, deflect: 0, secrets: 0, food: 0, deaths: 0 };
    this.score = 0; this.mode = null; this.grown = false; this.wand = false; this.startX = 90;
  }
  start(opts = {}) {
    G.portraits.valera = G.portraits.valera6 || G.portraits.valera;
    if (opts.at != null) { this.grown = opts.at > L6.EAT_X; this.wand = opts.at > L6.WIZ_X; this.startX = opts.at; this.startRun(); return; }   // ?l6&at=X — «Играть отсюда» из редактора
    if (opts.boss || opts.wand || opts.grown || opts.dunes) { this.grown = true; this.wand = !!(opts.boss || opts.wand || opts.dunes); this.startX = opts.boss ? L6.ARENA_X - 80 : opts.dunes ? 9450 : opts.wand ? L6.WIZ_X + 120 : 1800; this.startRun(); return; }
    this.startRun(true);
  }
  playScene(gen, next) { this.mode = 'scene'; Scene.run(gen, next); }
  startRun(intro) {
    FX.list = []; G.bubbles = [];
    this.run = new L6.Run(this);
    if (intro) { this.mode = 'scene'; this.playScene(L6.sceneStart(this, this.run), () => { this.mode = 'run'; this.run.player.controls = true; this.run.player.forcePose = null; Music.play('city'); }); }
    else { this.mode = 'run'; Music.play('city'); }
    if (!intro) this.run.player.controls = true;
  }
  sceneEat(run) { this.mode = 'scene'; run.player.controls = false; this.playScene(L6.sceneEat(this, run), () => { this.mode = 'run'; run.player.controls = true; run.player.forcePose = null; this.hp = run.player.hp; }); }
  sceneWand(run) { this.mode = 'scene'; run.player.controls = false; this.playScene(L6.sceneWand(this, run), () => { this.mode = 'run'; run.player.controls = true; run.player.forcePose = null; }); }
  reachArena(run) {
    this.carry = { hp: run.player.hp };
    this.arena = new L6.Arena(this, run);
    this.mode = 'boss';
    this.playScene(L6.sceneBossIntro(this), () => { this.mode = 'boss'; this.arena.player.forcePose = null; this.arena.startFight(); Pager.boss(6); });
  }
  restartBoss() {
    const run = this.run;
    const pl = new L6.Player((L6.arenaMark('hero').x || L6.ARENA_X + 120) + 20, L6.GROUND); pl.hasWand = true;
    run.player = pl;
    this.arena = new L6.Arena(this, run);
    this.arena.boss.hp = this.arena.boss.maxHp;
    this.arena.startFight();
    Music.play('boss');
    G.say(pl, 'Второй раунд, Ванделорд!', 1.5);
  }
  bossDefeated() { this.playScene(L6.sceneFinale(this), () => { this.mode = 'done'; G.onLevelComplete(this); }); }
  update(dt) {
    const hero = this.mode === 'boss' ? this.arena?.player : this.run?.player;
    if (hero?.mushroomFX > 0) hero.mushroomFX = Math.max(0, hero.mushroomFX - dt);
    if (this.mode === 'scene') { Scene.tick(dt); if (this.updateScene) this.updateScene(dt); }
    else if (this.mode === 'run') { this.run.update(dt); FX.update(dt); G.updateBubbles(dt); }
    else if (this.mode === 'boss') { this.arena.update(dt); FX.update(dt); G.updateBubbles(dt); }
  }
  draw(c) {
    if (this.mode === 'scene' && this.drawScene) { this.drawScene(c); if (Scene.t < 3) G.text('Esc — пропустить', W - 8, H - 12, { align: 'right', size: 8, color: 'rgba(255,255,255,0.5)' }); }
    else if (this.mode === 'run') this.run.draw(c);
    else if (this.mode === 'boss') this.arena.draw(c);
  }
  get canPause() { return this.mode === 'run' || this.mode === 'boss'; }
};
