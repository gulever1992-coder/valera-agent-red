'use strict';
// ============ УРОВЕНЬ 4: «ДИКИЕ КОШКИ» — клуб, отель с паролем, закрытый зал, чёрная комната, байкер, эскорт Вовы ============
const L4 = {};
G.L4 = L4;
L4.GROUND = 300;
L4.img = {};
// анимации персонажей уровня 4 (листы нарисованы лицом ВЛЕВО → flip)
{
  const A = (sheet, fr, fps = 1, o = {}) => Object.assign({ fr: fr.map(i => [sheet, i]), fps }, o);
  const F = { flip: true };
  Spr.ANIM.whip = { stand: A('l4a', [0], 1, F), walk: A('girls2', [0, 1], 5, F), wind: A('l4a', [2], 1, F), attack: A('l4a', [3], 1, F) };
  Spr.ANIM.sailor = { stand: A('l4a', [4], 1, F), walk: A('l4c', [4, 5], 5, F), attack: A('l4c', [6], 1, F), throw: A('l4a', [6], 1, F), salute: A('l4c', [7], 1, F), ko: A('l4a', [7], 1, F) };
  Spr.ANIM.sumo = { stand: A('l4b', [0], 1, F), walk: A('l4b', [1], 1, F), air: A('l4b', [2], 1, F), ko: A('l4b', [3], 1, F) };
  Spr.ANIM.gum = { stand: A('l4c', [0, 3], 1.5, F), walk: A('girls2', [2, 3], 5, F), air: A('l4b', [6], 1, F), wind: A('girls2', [4, 5, 6], 4.3, F), attack: A('girls2', [7], 1, F), ko: A('l4b', [7], 1, F) };
  Spr.ANIM.biker = { stand: A('biker', [0], 1, F), run: A('biker', [1, 0], 8, F), jump: A('biker', [2], 1, F), throw: A('biker', [3], 1, F), roar: A('biker', [4], 1, F), hurt: A('biker', [5], 1, F), land: A('biker', [6], 1, F), ko: A('biker', [7], 1, F) };
  Spr.ANIM.zombie = { stand: A('patrons', [4], 1, F), walk: A('patrons', [5, 6], 4, F), attack: A('patrons', [4], 1, F), ko: A('patrons', [7], 1, F) };
  // 9 видов клубных зомби: [ходьба, атака, падение] (null — падение поворотом)
  L4.ZV = [['zomba', 0, 'zombb', 0, 'zombb', 1], ['zomba', 1, 'zomba', 1, null], ['zomba', 2, 'zombb', 2, 'zombb', 3], ['zomba', 3, 'zombb', 4, 'zombb', 5], ['zomba', 4, 'zomba', 4, null], ['zomba', 5, 'zomba', 5, null], ['zomba', 6, 'zomba', 6, null], ['zomba', 7, 'zomba', 7, null], ['zombb', 6, 'zombb', 6, 'zombb', 7]];
  // медсестра, толстушка, сумо, бандана, усач: свои атаки и падения; второй шаг ходьбы
  L4.ZV[0] = ['zomba', 0, 'zombf', 2, 'zombf', 3]; L4.ZV[3] = ['zomba', 3, 'zombf', 0, 'zombf', 1]; L4.ZV[1] = ['zomba', 1, 'zombc', 0, 'zombc', 1]; L4.ZV[4] = ['zomba', 4, 'zombc', 2, 'zombc', 3]; L4.ZV[5] = ['zomba', 5, 'zombc', 4, 'zombc', 5];
  L4.ZV[6] = ['zomba', 6, 'zombc', 6, 'zombd', 0]; L4.ZV[7] = ['zomba', 7, 'zombc', 7, 'zombd', 1];
  const ZW = { 0: 7, 1: 2, 4: 3, 5: 4, 6: 5, 7: 6 };
  L4.ZV.forEach((z, i) => { Spr.ANIM['zomb' + i] = { stand: A(z[0], [z[1]], 1, F), walk: i < 8 ? { fr: [['zombw', i], ['zombw', 8 + i]], fps: 5, flip: true } : ZW[i] != null ? { fr: [[z[0], z[1]], ['zombd', ZW[i]]], fps: 4, flip: true } : A(z[0], [z[1]], 1, F), attack: A(z[2], [z[3]], 1, F), ko: z[4] ? A(z[4], [z[5]], 1, F) : A(z[0], [z[1]], 1, F) }; });
  Spr.ANIM.maid = { stand: A('maidgum', [0, 1, 0, 1, 2, 3, 4, 4, 5, 0], 2.5, F), walk: A('maidw', [0, 1, 2, 3, 4, 5, 6, 7], 8, F), beckon: A('hostess', [3], 1, F) };
  Spr.ANIM.nurse = { stand: A('hostess', [4], 1, F), walk: A('walk4', [4, 5, 6, 7], 6, F), shrug: A('hostess', [7], 1, F) };
  Spr.ANIM.vova = { stand: A('vova', [0]), walk: A('vova', [1, 2, 3, 4], 8), hurt: A('vova', [5]), ko: A('vova', [6]), chained: A('vova', [7]) };
  // финал у клуба (tools/build_endvova.py): ch0..ch5 — вешает цепь на ручки, bg0..bg7 — бульбулятор, sway — штормит
  for (let i = 0; i < 6; i++) Spr.ANIM.vova['ch' + i] = A('vovachain', [i]);
  for (let i = 0; i < 8; i++) Spr.ANIM.vova['bg' + i] = A('vovabong', [i]);
  Spr.ANIM.vova.sway = A('vovabong', [6, 7], 1.6);
  Spr.ANIM.bouncerA = { stand: A('bouncers', [0], 1, F), shove: A('bouncers', [1], 1, F), aside: A('bouncers', [2], 1, F), flex: A('bouncers', [3], 1, F) };
  Spr.ANIM.bouncerB = { stand: A('bouncers', [4], 1, F), shove: A('bouncers', [5], 1, F), lean: A('bouncers', [6], 1, F), laugh: A('bouncers', [7], 1, F) };
  Object.assign(Spr.ANIM.biker, { duck: A('biker3', [1], 1, { sc: 1.3 }), duckHi: A('biker2', [0]), hopback: A('biker2', [1]), windup: A('biker2', [2]), slam: A('biker2', [3]), dazed: A('biker2', [4]), shove: A('biker2', [5]), pull0: A('l4bikerlever', [0], 1, { sc: 1.2 }), pull1: A('l4bikerlever', [1], 1, { sc: 1.2 }), pull2: A('l4bikerlever', [2], 1, { sc: 1.2 }), pull3: A('l4bikerlever', [3], 1, { sc: 1.2 }) }); // biker2 смотрит ВПРАВО — без flip
  Spr.ANIM.biker.sing = A('l4fx2', [4], 1, F); Spr.ANIM.biker.taunt = A('l4fx2', [5], 1, F);
  Spr.ANIM.couple = { walk: A('couple', [0, 1, 2, 3], 7), climb: A('couple', [4, 5], 4), wink: A('couple', [6]), kiss: A('couple', [7]) };
  Spr.ANIM.vovagun = { hold: A('vovagun4', [0]), open: A('vovagun4', [1]), flip: A('vovagun4', [2]), green: A('vovagun4', [3]), proud: A('vovagun4', [4]), give: A('vovagun4', [5]) };
  Spr.ANIM.zharness = { crawl: A('zharness', [0, 1], 5), drop: A('zharness', [2]), pounce: A('zharness', [3], 1, F), land: A('zharness', [4], 1, F), bite: A('zharness', [5], 1, F), leap: A('zharness', [6]), ko: A('zharness', [7]) };
  Spr.ANIM.kesha4 = { sniff: A('kesha_a', [5]), thumbs: A('kesha_b', [5]) };
  Spr.ANIM.guy = { stand: A('patrons', [0]), walk: A('patrons', [0]) };
  Spr.ANIM.girl = { stand: A('patrons', [1]), walk: A('patrons', [1]) };
  // Валера: ползком, по лестнице, кулаками, в чужих руках, неловкий танец
  // Валера в полицейской фуражке — основной набор уровня 4
  const V = { crawl: A('v4_crawl6', [0, 1, 2, 3, 4, 5], 9)     /* цикл ур.7 в фуражке, tools/build_crawl14.py */, climb: A('v7_mv', [2, 3], 6), punchA: A('v7_mv', [4]), punchB: A('v7_mv', [5]), held: A('v7_mv', [6]), dance: A('v7_mv', [7, 8], 3), dizzy: A('v7_mv', [9]) };
  Spr.ANIM.valera4 = Object.assign({}, V, {
    stand: A('v7_act', [0]), angry: A('v7_idle', [7]), hips: A('v7_idle', [0, 1], 4.5), stomp: A('v7_idle', [0, 1], 4.5), scratch: A('v7_idle', [5]), yawn: A('v7_idle', [6]), belly: A('v7_idle', [2, 3, 2, 3, 4], 3),
    run: A('v17_runs', [0, 1, 2, 3], 9), walk: A('v17_runs', [0, 1, 2, 3], 6),
    crouch: A('v7_act', [1]), land: A('v7_act', [1]), jump: A('v7_act', [2]), fall: A('v7_act', [3]), hurt: A('v7_act', [4]), ko: A('v7_act', [5]),
    swatWind: A('v7_cap', [6]), swat: A('v7_act', [7]), fart: A('v7_cap', [7]), shoot: A('v7_act', [7]),
    angry: A('v16_stomp', [0, 1, 2, 3], 6), stomp: A('v16_stomp', [0, 1, 2, 3], 6), ko: A('v14_punch', [4]),
    swatWind: A('v14_swat', [0]), swat: A('v14_swat', [1]), swatLow: A('v14_swat', [2]), swatAir: A('v14_swat', [3]), swatUp: A('v14_swat', [4]),
    cSwatWind: A('v14_swat', [2]), cSwat: A('v14_swat', [2]), capGrab: A('v13_cap', [0]), capOff: A('v13_cap', [1]), capThrow: A('v13_cap', [2]), capHold: A('v13_cap', [3]), capOn: A('v13_cap', [4]), capFix: A('v13_cap', [5]),
  });
  // в арбузе (интро уровня): свой набор, чтобы не трогать уровень 3
  Spr.ANIM.valera4m = Object.assign({}, Spr.ANIM.valera4, {
    stand: A('v19_mact', [0]), angry: A('v19_mact', [0]), hips: A('v19_mact', [0]), run: A('v19_mrun', [0, 1, 2, 3], 9), walk: A('v19_mrun', [0, 1, 2, 3], 6),
    crouch: A('v19_mact', [1]), land: A('v19_mact', [1]), jump: A('v19_mact', [2]), fall: A('v19_mact', [3]), hurt: A('v19_mact', [4]), ko: A('v19_mact', [5]), swat: A('v19_mact', [7]),
  });
  // кулаки: без ракетки в руках
  Spr.ANIM.valera4fist = Object.assign({}, Spr.ANIM.valera4, {
    stand: A('v12_fist', [0]), angry: A('v12_fist', [0]), hips: A('v12_fist', [7]), stomp: A('v12_fist', [0, 7], 3), belly: A('v12_fist', [7]), scratch: A('v12_fist', [7]), yawn: A('v12_fist', [7]),
    run: A('v12_run', [0, 1, 2, 3], 9), walk: A('v12_run', [0, 1, 2, 3], 6),
    crouch: A('v12_fist', [1]), land: A('v12_fist', [1]), jump: A('v12_fist', [2]), fall: A('v12_fist', [3]), hurt: A('v12_fist', [4]), ko: A('v12_fist', [5]),
    punchA: A('v14_punch', [0]), punchB: A('v14_punch', [1]), punchLow: A('v14_punch', [2]), punchAir: A('v14_punch', [3]), swat: A('v14_punch', [1]), swatWind: A('v12_fist', [0]), shoot: A('v14_punch', [0]),
    angry: A('v14_stomp', [0, 1, 2, 3], 6), stomp: A('v14_stomp', [0, 1, 2, 3], 6), ko: A('v14_punch', [4]), hips: A('v14_stomp', [0]),
  });
  const GUN = g => ({ stand: A(g, [0]), angry: A(g, [0]), hips: A(g, [0]), scratch: A(g, [0]), yawn: A(g, [0]), belly: A(g, [0]), run: A(g + 'w', [0, 1, 2, 3], 9), walk: A(g + 'w', [0, 1, 2, 3], 6), shoot: A(g, [0]), jump: A(g, [6]), fall: A(g, [6]), crouch: A(g, [7]), land: A(g, [7]), aimU: A(g + 'aim', [0]), aimD: A(g + 'aim', [1]), aimJU: A(g + 'aim', [2]), aimJD: A(g + 'aim', [3]), aimUW: A(g + 'aimw', [0, 1, 2, 3], 7), aimDW: A(g + 'aimw', [4, 5, 6, 7], 7) });
  Spr.ANIM.valera4green = Object.assign({}, Spr.ANIM.valera4, V, GUN('v11_gun'), { angry: A('v15_gs', [4, 5, 6, 7], 6), stomp: A('v15_gs', [4, 5, 6, 7], 6) });
  Spr.ANIM.valera3gun = Object.assign({}, Spr.ANIM.valera4, V, GUN('v10_gun'), { angry: A('v15_gs', [0, 1, 2, 3], 6), stomp: A('v15_gs', [0, 1, 2, 3], 6) });
  Spr.ANIM.valera3gunOld = Object.assign({}, Spr.ANIM.valera4, V, {
    stand: A('v8_gun', [0]), angry: A('v8_gun', [0]), run: A('v8_gun', [1, 2, 3, 4], 10), walk: A('v8_gun', [1, 2, 3, 4], 7),
    shoot: A('v8_gun', [5]), jump: A('v8_gun', [6]), fall: A('v8_gun', [6]), crouch: A('v8_gun', [7]), land: A('v8_gun', [7]),
  });
}
L4.SKIN = {
  whip: { set: 'whip', stand: 'stand', walk: 'walk', wind: 'wind', attack: 'attack', hurt: 'stand', ko: 'stand', koRot: true },
  sailor: { set: 'sailor', stand: 'salute', walk: 'walk', wind: 'walk', attack: 'attack', throw: 'throw', hurt: 'stand', ko: 'ko' },
  sumo: { set: 'sumo', stand: 'stand', walk: 'walk', air: 'air', attack: 'walk', hurt: 'stand', ko: 'ko' },
  gum: { set: 'gum', stand: 'stand', walk: 'walk', air: 'air', wind: 'wind', attack: 'attack', hurt: 'stand', ko: 'ko' },
  zombie: { set: 'zombie', stand: 'stand', walk: 'walk', attack: 'attack', hurt: 'stand', ko: 'ko' },
};
L4.ZV.forEach((z, i) => { L4.SKIN['zomb' + i] = { set: 'zomb' + i, stand: 'stand', walk: 'walk', wind: 'stand', attack: 'attack', hurt: 'stand', ko: 'ko', koRot: !z[4], shamble: true }; });
Object.assign(WHO, {
  vova: { name: 'ВОВА', color: '#8cd0ff', voice: 250 },
  maid: { name: 'ГОРНИЧНАЯ', color: '#ff9ad0', voice: 380 },
  nurse: { name: 'МЕДСЕСТРА', color: '#ffd0e0', voice: 400 },
  hatch: { name: 'ГЛАЗА ИЗ ЛЮКА', color: '#c0c0c0', voice: 120 },
  biker: { name: 'БАЙКЕР', color: '#ff7040', voice: 110 },
  bouncer: { name: 'ОХРАННИК', color: '#b0b0b0', voice: 130 },
});
L4.load = async function () {
  const W3 = window.WALLS3 || {};
  await Promise.all(['club_lobby', 'club_hall', 'club_vip', 'club_leather', 'club_dark', 'club_lobby_z', 'club_hall_z', 'club_leather_z'].map(async k => { if (W3[k]) L3.img[k] = await G.loadImage(W3[k].img); }));
  L4.img.club_iside = await G.loadImage('assets/club_iside.png?v=992'); L4.img.club_sidewall = await G.loadImage('assets/club_sidewall.png?v=104'); L4.img.club_sidewall_z = await G.loadImage('assets/club_sidewall_z.png?v=104'); // боковая стена лобби с дверью в перспективе
  await Promise.all(['club_back', 'club_back2', 'club_back3', 'club_floor', 'hotel_floor2', 'hotel_f1', 'hotel_f2', 'hotel_f3', 'biker_bg', 'club_room', 'club_wc', 'club_wc2', 'club_wc3', 'comic4_darts', 'comic4_raid', 'comic4_end', 'l4_sq', 'end_street_bg3', 'room0', 'room1', 'room2', 'room3', 'room4', 'room5', 'room6', 'room7', 'room8', 'room9', 'room10', 'room11', ...Object.keys(L4.ROOM_NEW).map(n => 'room' + n + 'n')].map(async k => { L4.img[k] = await G.loadImage('assets/' + k + '.jpg?v=' + (k.startsWith('hotel_f') || k.endsWith('n') ? G.VER : 101)); }));
  await Promise.all(['cone_m', 'cone_c', 'cone_g'].map(async k => { L4.img[k] = await G.loadImage('assets/spr/' + k + '.png'); }));
  G.portraits = G.portraits || {};
  await Promise.all(['maid', 'nurse', 'vova', 'biker', 'hatch', 'valera4', 'valera4m'].map(async k => { G.portraits[k] = await G.loadImage('assets/spr/p_' + k + '.png'); }));
  G.portraits.valeraOrig = G.portraits.valeraOrig || G.portraits.valera;
  WHO.kesha = WHO.kesha || { name: 'КЕША', color: '#8cc8ff', voice: 210 };
};

// =====================================================================
// ВАЛЕРА: мухобойка, кулаки, потом «Осеменитель 3000»; умеет ползать
// =====================================================================
Game.PICK.seedgun = { name: '«ОСЕМЕНИТЕЛЬ 3000»!', special: 'seedgun' };
Game.PICK.tank = { name: 'Бак +60', ammo3: ['seed', 60] };
// бак «О-3000» как бутыль у Валеры на спине: обычный — прозрачная вода (assets/spr/seedcan_w.png, Flow по seedcan), после переделки Вовой — зелёный
G.loadImage('assets/spr/seedcan_w.png').then(im => { L4.tankW = im; }, () => {});
{ const dOld = Game.Pickup.prototype.draw; Game.Pickup.prototype.draw = function (c, cx, cy) { if (this.kind === 'tank') {
  const st = App.level && App.level.stage, green = st && st.player && st.player.green, y = this.y - cy - 18 + Math.sin(this.t * 4) * 2, im = L4.tankW;
  if (!green && im) { const h = 32,     /* как seedcan: 64 px атласа = 32 логических */ w = im.width * h / im.height; c.drawImage(im, this.x - cx - w / 2, y - h / 2, w, h); return; }
  Spr.drawC(c, Spr.sheets.seedcan ? 'seedcan' : 'icons4', Spr.sheets.seedcan ? 0 : 2, this.x - cx, y, 0, 1); return; } dOld.call(this, c, cx, cy); }; }
L4.WNAME = { swatter: 'МУХОБОЙКА', fists: 'КУЛАКИ', seed: 'ОСЕМЕНИТЕЛЬ 3000' };
L4.Player = class extends L3.Player {
  constructor(x, y) { super(x, y); this.animSet = 'valera4'; this.portraitKey = 'valera4'; this.ammo3 = { swatter: 100, chalk: 0, seed: 0 }; this.hasSeed = false; this.green = false; this.weapon = 'swatter'; this.punchN = 0; }
  switchWeapon() {
    const order = ['swatter', 'fists', 'seed'];
    let i = order.indexOf(this.weapon);
    for (let k = 1; k <= 3; k++) { const n = order[(i + k) % 3]; if (n !== 'seed' || (this.hasSeed && this.ammo3.seed > 0)) { this.weapon = n; Sound.play('select'); FX.popText(this.x, this.y - 96, L4.WNAME[n], '#ffd84a'); return; } }
  }
  attackUpdate(dt, world, ctl, I) {
    this.animSet = this.weapon === 'seed' ? (this.green ? 'valera4green' : 'valera3gun') : this.weapon === 'fists' ? 'valera4fist' : 'valera4'; this.portraitKey = 'valera4';
    const dir = ctl ? (I.held('right') ? 1 : 0) - (I.held('left') ? 1 : 0) : 0;
    this.crawling = this.crouch && this.onGround && dir !== 0; // ползком бить нельзя — только присев на месте
    const ctlA = ctl && !this.crawling;
    if (this.crawling) { this.x += dir * 80 * dt; this.facing = dir; }
    if (this.weapon === 'fists') {
      if (this.fartCool > 0) this.fartCool -= dt; if (this.fartT > 0) this.fartT -= dt;
      if (ctl && I.pressed('switch')) { this.switchWeapon(); return; }
      if (ctlA && I.pressed('throw') && this.fartCool <= 0 && !this.atk) { this.fartT = 0.6; this.fartCool = 9; Sound.play('fart'); G.say(this, U.choice(['Газовая атака!', 'Получите!']), 1.2); world.clouds.push({ x: this.x - this.facing * 10, y: this.y - 30, t: 0, life: 3.5, r: 70, player: true, row: 0 }); }
      if (ctlA && I.pressed('punch') && !this.atk && this.fartT <= 0) { this.atk = { t: 0, dur: 0.22, kind: 'punch', hit: new Set(), side: this.punchN++ % 2 }; Sound.play('punch'); }
      if (this.atk) {
        const a = this.atk; a.t += dt;
        if (a.kind === 'punch' && a.t > 0.06 && a.t < 0.14) world.playerAttack({ x: this.x + (this.facing > 0 ? 6 : -40), y: this.y - (this.crouch ? 40 : 66), w: 34, h: 30 }, 2, a, this);
        if (a.t >= a.dur) this.atk = null;
      }
      return;
    }
    if (this.weapon === 'seed') {
      if (this.fireT > 0) this.fireT -= dt;
      if (this.shootT > 0) this.shootT -= dt;
      if (ctl && I.pressed('switch')) { this.switchWeapon(); return; }
      if (this.ammo3.seed <= 0) { this.weapon = 'swatter'; return; }
      this.aimP = ctlA && I.held('up') && !this.crouch && (I.held('punch') || this.shootT > 0) ? (I.held('left') || I.held('right') ? 1 : 0) : -1;
      if (ctlA && I.held('punch') && this.fireT <= 0) {
        this.fireT = this.green ? 0.22 : 0.2; if (!G.Rewards.enabled.wand) this.ammo3.seed--; this.shootT = 0.2;
        const up = !this.crouch && I.held('up'), diag = I.held('left') || I.held('right'), base = up ? (diag ? -0.8 : -1.45) : 0;
        const ai = up && !this.crouch ? (this.onGround ? 0 : 2) + (diag ? 1 : 0) : -1; // кадр листа v10/v11_gunaim
        for (const a of this.green ? [-0.15, 0, 0.15] : [0]) {
          const ang = base + a, sp = 480;
          const mz = Spr.blasterTip(this,ai) || (ai >= 0 ? (this.green ? [[15, 92], [36, 60], [14, 91], [36, 60]] : [[21, 96], [35, 64], [13, 93], [38, 63]])[ai] // дуло по кадрам v10/v11_gunaim
            : this.green ? (this.crouch ? [34, 37] : [34, 46]) : (this.crouch ? [29, 27] : [30, 45])); // дуло по кадрам v10/v11_gun
          const s = new L3.Shot('juice', this.x + this.facing * mz[0], this.y - mz[1], this.facing);
          s.vx = Math.cos(ang) * sp * this.facing; s.vy = Math.sin(ang) * sp; if (up && base < -1.2) s.vx = Math.sin(a) * sp * 0.6 + this.facing * 20;
          s.grav = 60; s.dmg = this.green ? 2 : 3; s.green = this.green; s.seed = true; s.pierce = this.green ? 1 : 0;
          world.projs.push(s);
        }
        Sound.play('squeak');
      }
      return;
    }
    if (this.weapon === 'chalk') this.weapon = 'swatter';
    super.attackUpdate(dt, world, ctlA, I);
  }
  choosePose(dt) {
    if (this.held) { this.setAnim(this.held === 'dance' ? 'dance' : 'held'); return; }
    if (this.crawling && this.hurtT <= 0) { this.setAnim('crawl'); return; }
    if (this.atk && this.atk.kind === 'punch' && this.hurtT <= 0) { this.setAnim(!this.onGround ? 'punchAir' : this.crouch ? 'punchLow' : this.atk.side ? 'punchB' : 'punchA'); return; }
    if (this.atk && this.atk.kind === 'swat' && this.hurtT <= 0 && this.atk.t >= 0.12 && Spr.ANIM[this.animSet].swatLow) { this.setAnim(!this.onGround ? 'swatAir' : this.crouch ? 'swatLow' : 'swat'); return; }
    if (this.weapon === 'seed' && this.aimP >= 0 && this.hurtT <= 0 && Spr.ANIM[this.animSet].aimU) { const wk = this.onGround && Math.abs(this.vx) > 20 && Spr.ANIM[this.animSet].aimUW; this.setAnim(wk ? ['aimUW', 'aimDW'][this.aimP] : ['aimU', 'aimD', 'aimJU', 'aimJD'][this.aimP + (this.onGround ? 0 : 2)]); return; } // ходьба с прицелом — листы v10/v11_gunaimw
    if (this.weapon === 'seed' && this.shootT > 0 && this.onGround && Math.abs(this.vx) < 20 && !this.crouch && this.hurtT <= 0) { this.setAnim('shoot'); return; }
    super.choosePose(dt);
  }
};
{
  const drawOld = L3.Shot.prototype.draw;
  L3.Shot.prototype.draw = function (c, cx) {
    if (this.kind === 'juice' && this.seed) { c.save(); c.translate(this.x - cx, this.y); c.rotate(Math.atan2(this.vy, this.vx) + Math.PI); if (this.green) Spr.drawC(c, 'moth2', 4, 0, 0, 0, 0.7); else Spr.draw(c, 'moth2', 4, 0, 3, 1, { scale: 0.7, flash: '#f6f6ee' }); c.restore(); return; }
    drawOld.call(this, c, cx);
  };
}
L4.drawHUD = function (c, pl, wd) {
  const R = Art.R;
  Game.drawHUD(c, pl, wd);
  HUD.sub(c, 'ГАЗ', { k: 1 - (pl.fartCool > 0 ? pl.fartCool / 9 : 0) });     // под здоровьем: шкала перезарядки
};

// =====================================================================
// ВРАГИ
// =====================================================================
L4.FOE = {
  whip: { hp: 14, w: 26, h: 80, speed: 95, reach: 54, dmg: 10, score: 250, lines: ['Плохой мальчик!', 'На колени, рыжий!', 'Сейчас отшлёпаю!', 'Вон отсюда, это наш номер!'] },
  sailor: { hp: 14, w: 26, h: 80, speed: 75, reach: 46, dmg: 9, score: 250, march: true, lines: ['Полундра!', 'Раз-два, левой!', 'Свистать всех наверх!', 'Пшёл вон с палубы!'] },
  sumo: { hp: 26, w: 50, h: 96, speed: 55, bounce: true, dmg: 14, score: 450, lines: ['Хаккейо-о-о!', 'Раздавлю, как пельмень!'] },
  gum: { hp: 16, w: 40, h: 84, speed: 60, gum: true, dmg: 9, score: 300, lines: ['Хочешь жвачку, пупсик?', 'Бабл-гам атака!', 'Чпок!'] },
  zombie: { hp: 6, w: 26, h: 80, speed: 140, reach: 38, dmg: 12, score: 150, lines: ['Ы-ы-ы... танцуем...', 'Мозги-и... и коктейль...', 'Ам-ам-ам!', 'Вовочка-а-а...', 'Скушаю!'] },
  eyes: { hp: 1, w: 30, h: 22, speed: 55, dark: true, dmg: 3, score: 200, lines: ['Ты мне так нравишься...', 'Какой брутальный!', 'Третьим будешь?', 'Давай дружить!', 'Я тебя давно заметил...', 'Не уходи-и-и...'] },
};
L4.Foe = class {
  constructor(type, x, y, o = {}) {
    const d = L4.FOE[type];
    Object.assign(this, { type, d, x, y, facing: -1, hp: Math.round(d.hp * (o.hpMul || 1)), st: 0, t: Math.random() * 5, state: 'idle', vx: 0, vy: 0, flash: 0, dieT: null, dead: false, cool: 0.8 + Math.random(), score: d.score, headH: d.h + 14, voice: 250 + Math.random() * 150, said: false, onGround: true, home: x, pair: 0 }, o);
    if (d.dark) this.baseY = y;
  }
  get box() { const d = this.d; if (this.zv === 9 && (this.state === 'crawl' || this.state === 'drop')) return { x: this.x - 16, y: this.y, w: 32, h: 70 }; return d.dark ? { x: this.x - d.w / 2, y: this.y - d.h / 2, w: d.w, h: d.h } : { x: this.x - d.w / 2, y: this.y - d.h, w: d.w, h: d.h }; }
  set(s) { this.state = s; this.st = 0; }
  hit(dmg, dir) {
    if (this.dieT != null) return false;
    this.hp -= dmg; this.flash = 0.12;
    if (this.hp <= 0) { this.dieT = 0; this.vx = dir * 140; this.vy = -220; Sound.play('squeak'); if (this.d.dark) G.say(this, U.choice(['Ай! Грубиян...', 'Злюка!']), 1); return true; }
    if (!this.d.bounce && !this.d.dark) { this.set('hurt'); this.vx = dir * 110; }
    return false;
  }
  target(r) {
    const pl = r.player, v = r.vova;
    if (v && !v.dead && (pl.dead || Math.abs(v.x - this.x) < Math.abs(pl.x - this.x))) return v;
    return pl;
  }
  fall(dt, wd) {
    const py = this.y; this.vy = Math.min(700, this.vy + 1500 * dt); this.y += this.vy * dt;
    const g = wd.groundAt(this.x, py, this.y, 4);
    if (g && this.vy > 0) { this.y = g.y; this.vy = 0; this.onGround = true; return true; }
    this.onGround = false; return false;
  }
  update(dt, r) {
    const wd = r.world, d = this.d;
    this.t += dt; this.st += dt; if (this.flash > 0) this.flash -= dt; this.cool -= dt;
    if (this.dieT != null) { this.dieT += dt; this.x += this.vx * dt; this.vx *= 0.95; if (!d.dark && (this.zv !== 9 || this.y < L4.GROUND)) this.fall(dt, wd); else this.y += 60 * dt; if (this.dieT > 1.6) this.dead = true; return; }
    const tg = this.target(r), dx = tg.x - this.x, adx = Math.abs(dx);
    const aware = (this.aggro || adx < 380) && Math.abs(tg.y - this.y) < 160 && !tg.dead;
    const face = () => { this.facing = dx > 0 ? 1 : -1; };
    const talk = () => { if (!this.said && d.lines.length && Math.random() < 0.7) { this.said = true; G.say(this, U.choice(d.lines), 1.8); } };
    const hurtT = (dmg, from) => { if (tg.hurt) tg.hurt(dmg, from, wd); };
    if (this.state === 'hurt') { this.x += this.vx * dt; this.vx *= 0.85; this.fall(dt, wd); if (this.st > 0.3) this.set('chase'); return; }
    if (this.type === 'zombie') { this.zombieAI(dt, r, tg, dx, adx, face, hurtT); return; }
    if (d.dark) { // влюблённые глаза гуляют парами, признаются в любви и лезут обниматься
      const inDark = tg.x > L4.DARK_X0 + 10;
      if (!inDark) { this.x = this.home + Math.sin(this.t * 0.6 + this.pair) * 60; this.y = this.baseY + Math.sin(this.t * 2) * 8; return; }
      face();
      if (!this.said && adx < 200) { this.said = true; G.say(this, U.choice(d.lines), 2); }
      if (this.state === 'hug') { this.x = Math.max(L4.DARK_X0 + 40, this.x + this.vx * dt); this.y += this.vy * dt; if (U.overlap(this.box, tg.box)) hurtT(d.dmg, this.x); if (this.st > 0.6) { this.set('idle'); this.cool = U.rand(1.6, 2.6); this.said = false; } return; }
      // каждая пара заходит со своей стороны: слева, справа, сверху, снизу — и кружит вокруг
      const ang = this.pair * 2.39 + this.t * 0.45, R = 62 + Math.sin(this.t * 1.3 + this.pair) * 22;
      const gx = tg.x + Math.cos(ang) * R + (this.k ? 18 : -18), gy = U.clamp(tg.y - 58 + Math.sin(ang) * R * 0.75, 30, L4.GROUND - 16);
      this.x += U.clamp((gx - this.x) * 2.2, -170, 170) * dt; this.y += U.clamp((gy - this.y) * 2.2, -150, 150) * dt;
      this.x = Math.max(this.x, L4.DARK_X0 + 30);
      if (this.cool <= 0 && adx < 150) { this.set('hug'); const a = Math.atan2(tg.y - 50 - this.y, dx); this.vx = Math.cos(a) * 220; this.vy = Math.sin(a) * 220; G.say(this, U.choice(['Обнимашки!', 'Иди ко мне!']), 1); }
      return;
    }
    this.fall(dt, wd);
    if (!aware) { this.state = 'idle'; this.moving = false; return; }
    talk();
    if (d.bounce) {
      face();
      if (this.onGround) {
        this.vx *= 0.8;
        if (this.cool <= 0) { this.vy = -520; this.vx = U.clamp(dx * 1.4, -230, 230); this.onGround = false; this.cool = U.rand(0.8, 1.4); Sound.play('jump'); this.air = true; }
        else if (this.air) { this.air = false; G.shake(10, 0.35); Sound.play('stomp'); Sound.play('boom'); FX.dust(this.x, this.y, 12); if (Math.abs(tg.x - this.x) < 70 && tg.onGround) hurtT(d.dmg, this.x); }
      } else { this.x += this.vx * dt; if (this.vy > 0 && U.overlap(this.box, tg.box)) hurtT(d.dmg, this.x); }
      return;
    }
    if (d.gum) {
      face();
      if (this.state === 'wind') { if (this.st > 0.7) { this.set('attack'); r.world.globs.push(new L4.Missile('gum', this.x + this.facing * 20, this.y - 62, this.facing * 230, 0)); Sound.play('squeak'); } return; }
      if (this.state === 'attack') { if (this.st > 0.4) { this.set('idle'); this.cool = U.rand(1.5, 2.4); } return; }
      const want = adx < 170 ? -1 : adx > 260 ? 1 : 0;
      this.x += this.facing * want * d.speed * dt; this.moving = want !== 0;
      if (this.cool <= 0 && adx < 360 && Math.abs(tg.y - this.y) < 40) this.set('wind');
      return;
    }
    face();
    if (this.state === 'wind') { if (this.st > 0.3) { this.set('attack'); Sound.play('punch'); } return; }
    if (this.state === 'attack') { if (this.st < 0.15) { const hb = { x: this.x + (this.facing > 0 ? 4 : -d.reach), y: this.y - (d.march ? 40 : 64), w: d.reach, h: d.march ? 36 : 44 }; if (U.overlap(hb, tg.box)) hurtT(d.dmg, this.x); } if (this.st > 0.4) { this.set('chase'); this.cool = 0.7; } return; }
    if (this.state === 'throw') { if (this.st > 0.35 && !this.thrown) { this.thrown = true; r.world.globs.push(new L4.Missile('cap', this.x + this.facing * 14, this.y - 60, dx / 0.8, -300)); Sound.play('throw'); } if (this.st > 0.6) { this.thrown = false; this.set('chase'); this.cool = 1; } return; }
    if (d.march && adx > 150 && this.cool <= 0 && Math.random() < dt * 1.2) { this.set('throw'); return; }
    if (adx > d.reach * 0.7) { this.x += this.facing * d.speed * dt; this.moving = true; } else this.moving = false;
    if (adx < d.reach && this.cool <= 0 && Math.abs(tg.y - this.y) < 40) this.set('wind');
  }
  // зомби: 0 горничная, 1 медсестра, 2 охранник, 3 морячка, 4 толстушка, 5 сумоист, 6 бандана, 7 усач, 8 диско
  zombieAI(dt, r, tg, dx, adx, face, hurtT) {
    const wd = r.world, z = this.zv || 0;
    if (z === 9) { this.ceilingAI(dt, r, tg, dx, adx, hurtT); return; }
    const speed = [125, 120, 95, 110, 90, 75, 130, 120, 135][z], reach = z === 2 ? 50 : z === 5 ? 56 : 38, dmg = z === 2 ? 12 : z === 5 ? 14 : 8;
    if (this.drop) { if (this.fall(dt, r.world)) { this.drop = false; G.shake(10, 0.4); Sound.play('boom'); FX.dust(this.x, this.y, 14); if (Math.abs(tg.x - this.x) < 60) hurtT(14, this.x); } else return; }
    this.fall(dt, wd); face();
    if (!this.said && adx < 260 && Math.random() < 0.02) { this.said = true; G.say(this, U.choice(this.d.lines), 1.4); }
    if (this.state === 'wind') { this.moving = false; if (this.st > (z === 4 ? 0.45 : 0.25)) { this.set('attack');
        if (z === 3) { wd.globs.push(new L4.Missile('brain', this.x + this.facing * 14, this.y - 60, dx / 0.7, -280)); Sound.play('throw'); }
        else if (z === 4) { wd.globs.push(new L4.Missile('snot', this.x + this.facing * 20, this.y - 62, this.facing * 220, 0)); Sound.play('squeak'); }
        else Sound.play(z === 2 ? 'punch' : 'squeak'); }
      return; }
    if (this.state === 'attack') {
      if (z !== 3 && z !== 4 && this.st < 0.15) { const hb = { x: this.x + (this.facing > 0 ? 4 : -reach), y: this.y - 64, w: reach, h: 48 }; if (U.overlap(hb, tg.box) && hurtT(dmg, this.x) && z === 2 && tg.vx != null) tg.vx = this.facing * 260; }
      if (this.st > 0.35) { this.set('chase'); this.cool = z === 4 ? U.rand(0.35, 0.65) : z === 3 ? U.rand(0.9, 1.4) : U.rand(0.3, 0.6); }
      return;
    }
    const ranged = z === 3 || z === 4;
    if (ranged && adx > (z === 4 ? 60 : 90) && adx < (z === 4 ? 420 : 330) && this.cool <= 0) { this.set('wind'); return; }
    if (adx > reach * 0.7) { this.x += this.facing * speed * dt; this.moving = true; } else this.moving = false;
    if (adx < reach && this.cool <= 0 && Math.abs(tg.y - this.y) < 40) this.set('wind');
  }
  ceilingAI(dt, r, tg, dx, adx, hurtT) {
    const wd = r.world, CEIL = 0;
    if (this.state === 'idle' || this.state === 'crawl') { this.state = 'crawl'; this.y = CEIL; this.facing = dx > 0 ? 1 : -1; this.x += this.facing * 90 * dt; if (adx < 40 && this.cool <= 0) { this.set('drop'); this.vy = 0; G.say(this, U.choice(['Сверху!', 'Ам!']), 0.8); } return; }
    if (this.state === 'drop') { this.vy += 1500 * dt; this.y += this.vy * dt; if (this.y >= L4.GROUND) { this.y = L4.GROUND; this.set('bite'); G.shake(3, 0.15); } return; }
    if (this.state === 'bite') { this.facing = dx > 0 ? 1 : -1; if (this.st > 0.1 && this.st < 0.3 && adx < 44) hurtT(9, this.x); if (this.st > 0.7) { this.set('leap'); this.vy = -700; } return; }
    if (this.state === 'leap') { this.y += this.vy * dt; this.vy += 400 * dt; if (this.y <= CEIL) { this.y = CEIL; this.set('crawl'); this.cool = U.rand(1.5, 2.5); } return; }
  }
  draw(c, cx, cy) {
    const x = this.x - cx, y = this.y - cy;
    if (this.type === 'zombie' && this.zv === 9) {
      const s = this.state, fl = this.flash > 0 ? '#ffffff' : null, a = this.dieT != null ? Math.max(0, 1 - this.dieT / 1.6) : 1;
      if (this.dieT != null) Spr.draw(c, 'zharness', 7, x, y, this.facing, { alpha: a });
      else if (s === 'crawl') Spr.drawC(c, 'zharness', Math.floor(this.t * 6) % 2, x, y + 40, 0, 1);
      else if (s === 'drop') Spr.drawC(c, 'zharness', 2, x, y - 40, 0, 1);
      else if (s === 'leap') Spr.draw(c, 'zharness', 6, x, y, 1, { flash: fl });
      else Spr.draw(c, 'zharness', this.st < 0.15 ? 4 : 5, x, y, -this.facing, { flash: fl });
      return;
    }
    if (this.d.dark) { L4.drawEyes(c, x, y, this.facing, this.dieT != null ? 1 - this.dieT / 1.6 : 1, 'love'); return; }
    const sk = L4.SKIN[this.type === 'zombie' ? 'zomb' + (this.zv || 0) : this.type] || L4.SKIN.whip, s = this.state;
    const bounceAir = this.d.bounce && !this.onGround, crouch = this.d.bounce && this.onGround && this.cool < 0.25;
    const anim = this.dieT != null ? sk.ko : s === 'hurt' ? sk.hurt : s === 'wind' ? (sk.wind || sk.attack) : s === 'attack' ? sk.attack : s === 'throw' ? (sk.throw || sk.attack) : bounceAir ? sk.air : crouch ? sk.walk : this.moving ? sk.walk : sk.stand;
    const alpha = this.dieT != null && this.dieT > 1.1 ? (1.6 - this.dieT) / 0.5 : 1;
    const rot = this.dieT != null && sk.koRot ? -this.facing * Math.min(1.4, this.dieT * 5) : 0;
    const breathe = this.moving || this.dieT != null ? 1 : 1 + Math.sin(this.t * 3) * 0.015;
    const sh = sk.shamble && this.dieT == null ? Math.sin(this.t * (this.moving ? 11 : 3) + (this.zv || 0)) : 0;
    c.save(); c.translate(x, y - (sk.shamble && this.moving ? Math.abs(sh) * 3 : 0)); c.rotate(sh * 0.07); c.scale(1, breathe);
    Spr.drawAnim(c, sk.set, anim, this.t, 0, 0, this.facing, { flash: this.flash > 0 ? '#ffffff' : null, alpha, rot });
    c.restore();
  }
};
L4.drawEyes = function (c, x, y, facing, a = 1, kind) {
  c.save(); c.globalAlpha = a;
  const blink = kind !== 'hero' && (G.t * 0.7 + x * 0.01) % 3 < 0.08;
  if (!blink) { if (kind === 'love') Spr.drawC(c, 'l4fx2', Math.floor(G.t * 1.5 + x * 0.01) % 3, x, y, Math.sin(G.t * 2 + x) * 0.08, 0.9); else Spr.drawC(c, 'l4fx', kind === 'hero' ? 2 : kind === 'angry' ? 1 : 0, x, y, 0, kind === 'hero' ? 0.8 : 0.95); }
  c.restore();
};
L4.Missile = class {
  constructor(kind, x, y, vx, vy) { Object.assign(this, { kind, x, y, vx, vy, dead: false, t: 0, rot: 0, grav: kind === 'gum' || kind === 'snot' ? 0 : 800 }); }
  update(dt, wd, pl, floorY = L4.GROUND, r) {
    this.t += dt; this.vy += this.grav * dt; this.x += this.vx * dt; this.y += this.vy * dt; this.rot += dt * 10;
    if (this.kind === 'gum') this.y += Math.sin(this.t * 8) * 0.6;
    if (this.kind === 'snot') this.y += Math.cos(this.t * 5) * 80 * dt; // плывёт по волнам
    const tgs = [pl, r && r.vova].filter(v => v && !v.dead);
    for (const tg of tgs) if (U.overlap({ x: this.x - 8, y: this.y - 8, w: 16, h: 16 }, tg.box)) { this.dead = true; tg.hurt(this.kind === 'toy' ? 10 : 8, this.x, wd); if (this.kind === 'gum' || this.kind === 'snot') G.say(tg, this.kind === 'snot' ? 'Фу-у! Сопли!' : 'Фу! Липкая!', 1); return; }
    if (this.y > floorY || this.t > 3) { this.dead = true; FX.dust(this.x, floorY, 4); }
  }
  draw(c, cx, cy = 0) {
    if (this.kind === 'gum') { Spr.drawC(c, 'gumball', 0, this.x - cx, this.y - cy, 0, 1 + Math.sin(this.t * 12) * 0.08); return; }
    if (this.kind === 'snot') { // зелёный жвачный пузырь: раздувается у рта и качается на лету
      const k = Math.min(1, this.t / 0.35), sc = (0.4 + 0.6 * k) * (1 + Math.sin(this.t * 9) * 0.07);
      c.save(); if (!Spr.sheets.bubblegreen) c.filter = 'hue-rotate(150deg) saturate(1.3)';
      Spr.drawC(c, Spr.sheets.bubblegreen ? 'bubblegreen' : 'gumball', 0, this.x - cx, this.y - cy, 0, sc * 1.3); c.restore(); return; }
    if (this.kind === 'brain') { Spr.drawC(c, 'brain', Math.floor(this.t * 10) % 4, this.x - cx, this.y - cy, 0, 1); return; }
    Spr.drawC(c, 'l4fx', this.kind === 'cap' ? 3 : 4, this.x - cx, this.y - cy, this.kind === 'cap' ? this.rot * 0.3 : Math.sin(this.rot) * 0.4, 1);
  }
};

// =====================================================================
// МИРНЫЕ: тусовщики, горничная-проводник, охранники, флиртующие в закрытом зале
// =====================================================================
L4.Patron = class {
  constructor(x, o = {}) { Object.assign(this, { x, y: L4.GROUND, t: Math.random() * 6, facing: Math.random() < 0.5 ? 1 : -1, home: x, dance: true, headH: 90, voice: 300 + Math.random() * 100, said: false, fr: U.randi(0, 3), sheet: 'patrons' }, o); }
  update(dt, r) {
    this.t += dt;
    if (!this.dance) { this.x = this.home + Math.sin(this.t * 0.5) * 40; this.facing = Math.cos(this.t * 0.5) > 0 ? 1 : -1; }
    const pl = r.player;
    if (!this.said && Math.abs(pl.x - this.x) < 70 && Math.random() < dt * 2) { this.said = true; G.say(this, U.choice(r.patronLines || ['Приве-е-ет, рыжий!', 'Классная каска!', 'Потанцуем?']), 1.8); }
  }
  draw(c, cx, cy = 0) {
    const x = this.x - cx; if (x < -80 || x > W + 80) return;
    c.save(); c.translate(x, this.y - cy);
    if (this.sheet === 'patrons') Spr.draw(c, 'dancers', this.fr + (Math.floor(this.t * 2.6) % 2) * 4, 0, 0, this.facing);
    else Spr.draw(c, this.sheet, this.fr, 0, 0, this.sheet === 'men' ? -this.facing : this.facing);
    c.restore();
  }
};
L4.Guide = class {
  constructor(st) { Object.assign(this, { st, x: 250, y: L4.GROUND, t: 0, facing: 1, headH: 96, voice: 380, said: 0, done: false }); }
  update(dt, st) {
    this.t += dt; const pl = st.player, target = L4.DOOR_X - 70;
    const gap = this.x - pl.x;
    if (this.x < target && gap < 150) { this.x += 62 * dt; this.moving = true; this.facing = 1; } else { this.moving = false; this.facing = pl.x > this.x ? 1 : -1; if (gap >= 150 && Math.random() < dt * 0.4) G.say(this, U.choice(['Ну где ты там?', 'Не отставай, красавчик!']), 1.4); }
    const lines = [[700, 'Проходи-проходи, не стесняйся.'], [1180, 'Столики гостей обходи, не мешай людям отдыхать.'], [1640, 'Мальчики на баре — свои. Тебя не пустят, так что ползи под стойкой, хи-хи.'], [2380, 'Смотри, у нас даже кабаре есть!'], [target - 2, 'Вова — там, за железной дверью. Только тебя без пароля не пустят. И не забудь зайти убраться в туалете — твой друг там что-то химичил.']];
    if (this.said < lines.length && this.x >= lines[this.said][0]) { G.say(this, lines[this.said][1], this.said === lines.length - 1 ? 5 : 3); this.said++; if (this.said === lines.length) { this.done = true; st.level.guided = true; } }
  }
  draw(c, cx, cy = 0) { Spr.drawAnim(c, 'maid', this.moving ? 'walk' : this.done ? 'beckon' : 'stand', this.t, this.x - cx, this.y - cy, this.facing); }
};
L4.Bouncer = class {
  constructor(x, set, o = {}) { Object.assign(this, { x, y: L4.GROUND, set, t: Math.random() * 3, pose: 'stand', poseT: 0, facing: o.facing || -1, headH: 108, voice: 130 }, o); }
  update(dt, st) {
    this.t += dt; if (this.poseT > 0) this.poseT -= dt; else this.pose = this.idle || 'stand';
    const pl = st.player, g = st.guide;
    if (g && Math.abs(g.x - this.x) < 50) { this.pose = this.set === 'bouncerA' ? 'aside' : 'lean'; this.poseT = 0.2; }
    if (this.guard && !pl.crouch && !pl.dead && Math.abs(pl.x - this.x) < 34 && pl.onGround) {
      this.pose = 'shove'; this.poseT = 0.5; pl.x -= (this.x > pl.x ? 1 : -1) * 22; pl.vx = 0; Sound.play('punch'); G.shake(2, 0.1);
      if (!this.saidT || G.t - this.saidT > 2.5) { this.saidT = G.t; G.say(this, U.choice(['Куда прёшь? Бар для своих!', 'Стоять! Лицо не проходит.', 'Ты не в списке, рыжий.']), 1.6); }
    }
    if (this.pose === 'stand' && this.set === 'bouncerA' && (this.t % 7) < 1.2) this.pose = 'flex';
  }
  draw(c, cx, cy = 0) { const x = this.x - cx; if (x < -80 || x > W + 80) return; c.save(); c.translate(x, this.y - cy); c.scale(1, 1 + Math.sin(this.t * 2.5) * 0.012); Spr.drawAnim(c, this.set, this.pose, this.t, 0, 0, this.facing); c.restore(); }
};
L4.Flirt = class {
  constructor(x, kind, o = {}) { Object.assign(this, { x, y: L4.GROUND, kind, t: Math.random() * 5, facing: -1, st: 'idle', stT: 0, home: x, headH: 96, voice: 180 + Math.random() * 80 }, o); }
  get lines() { return ['Какой мужчина! Угостить коктейлем?', 'Привет, капитан! *подмигивает*', 'Пойдём ко мне на омлет?', 'Давай знакомиться!', 'Какая фуражка... Мне нравится.', 'Потанцуем, рыжий?']; }
  update(dt, st) {
    const pl = st.player; this.pl = pl; this.t += dt; this.stT += dt; const dx = pl.x - this.x, adx = Math.abs(dx);
    if (this.st === 'idle') {
      this.x = this.home + Math.sin(this.t * 0.8) * 26; this.facing = dx > 0 ? 1 : -1;
      if (!this.said && adx < 170) { this.said = true; G.say(this, U.choice(this.lines), 2); }
      if (!pl.held && !pl.dead && adx < (this.kind === 'carrier' ? 200 : 36) && Math.abs(pl.y - this.y) < 20 && !pl.crawling && (!this.coolT || G.t > this.coolT)) { this.st = this.kind === 'carrier' ? 'run' : 'grab'; this.stT = 0; }
    } else if (this.st === 'run') {
      this.facing = dx > 0 ? 1 : -1; this.x += this.facing * 230 * dt;
      if (pl.crawling && adx < 34) { this.st = 'back'; this.stT = 0; G.say(this, 'Эй, куда поднырнул?!', 1.2); }
      else if (adx < 24) { this.st = 'carry'; this.stT = 0; pl.held = 'carry'; pl.breakN = 0; G.say(this, U.choice(['Берём его, он стеснительный!', 'Ты с нами, капитан!']), 1.6); }
      if (this.stT > 2) { this.st = 'back'; this.stT = 0; }
    } else if (this.st === 'grab') {
      pl.held = 'dance'; pl.x = this.x + this.facing * 26; pl.facing = -this.facing;
      if (this.stT > 2 || this.freed(pl)) { pl.held = null; this.st = 'idle'; this.coolT = G.t + 3; G.say(this, 'Эх, до встречи на танцполе!', 1.2); }
    } else if (this.st === 'carry') {
      // несут над головой к выходу; можно вырваться
      this.facing = -1; this.x -= 110 * dt; pl.x = this.x; pl.y = this.y; pl.vy = 0;
      if (this.freed(pl)) { pl.held = null; pl.y = L4.GROUND; this.st = 'back'; this.stT = 0; pl.vy = -300; G.say(pl, 'Отстаньте, я по делу!', 1.2); }
      else if (this.stT > 2.4 || this.x < 90) { this.st = 'drop'; this.stT = 0; }
    } else if (this.st === 'drop') { // скидывают и уходят обратно
      if (this.stT > 0.25 && pl.held) { pl.held = null; pl.y = L4.GROUND - 40; pl.vy = -200; pl.vx = -120; G.say(this, 'Остынь на входе, красавчик!', 1.4); }
      if (this.stT > 0.7) { this.st = 'back'; this.stT = 0; }
    } else if (this.st === 'back') {
      this.facing = this.home > this.x ? 1 : -1; this.x += this.facing * 160 * dt; if (Math.abs(this.x - this.home) < 8) { this.st = 'idle'; this.coolT = G.t + 2.5; }
    }
  }
  freed(pl) { const I = G.Input; if (I.pressed('punch') || I.pressed('jump') || I.pressed('left') || I.pressed('right')) { pl.breakN = (pl.breakN || 0) + 1; FX.popText(pl.x, pl.y - 100, 'ВЫРЫВАЙСЯ!', '#ffd84a'); } return pl.breakN >= 6; }
  draw(c, cx, cy = 0) {
    const x = this.x - cx; if (x < -160 || x > W + 160) return;
    const y = this.y - cy, f = -this.facing; // листы мужчин смотрят влево
    if (this.kind === 'carrier') {
      if (this.st === 'idle') { const b = -Math.abs(Math.sin(this.t * 3)) * 2; Spr.draw(c, 'men', 6, x - 22, y + b, f); Spr.draw(c, 'men', 3, x + 22, y + b, f); return; }
      if (this.st === 'carry' || this.st === 'drop') {
        const b = -Math.abs(Math.sin(this.t * 10)) * 3;
        if (this.st === 'carry' || this.stT < 0.25) { Spr.draw(c, 'carry', Math.floor(this.t * 7) % 4, x, y, this.facing); return; }
        Spr.draw(c, 'men', 6, x - 30, y + b, -1); Spr.draw(c, 'men', 3, x + 30, y - b, 1);
        return;
      }
      // бегут/возвращаются вдвоём — свои циклы ходьбы
      const wf = Math.floor(this.t * (this.st === 'run' ? 11 : 8)) % 4, df = this.st === 'back' ? -f : f;
      Spr.draw(c, 'mwalk', 4 + wf, x - 18, y, df); Spr.draw(c, 'mwalk', 8 + (wf + 2) % 4, x + 18, y, df);
      return;
    }
    if (this.st === 'grab') { Spr.draw(c, 'spin', Math.floor(this.stT * 8) % 6, x, y, 1); return; }
    // усач прохаживается (ходьба), тянется к Валере, когда тот рядом, шлёт воздушный поцелуй
    const mv = Math.cos(this.t * 0.8), near = Math.abs(this.x - (this.pl ? this.pl.x : 0)) < 90;
    if (this.st === 'idle' && near) { Spr.draw(c, 'menact', 2, x, y, f); return; }
    if (this.st === 'idle' && Math.abs(mv) > 0.25) { Spr.draw(c, 'mwalk', Math.floor(this.t * 6) % 4, x, y, mv > 0 ? -1 : 1); return; }
    Spr.draw(c, 'menact', 8, x, y, f);
  }
};
L4.Vova = class {
  constructor(x, y) { Object.assign(this, { x, y, vx: 0, vy: 0, facing: 1, hp: 100, maxHp: 100, dead: false, hurtT: 0, inv: 0, t: 0, headH: 92, voice: 250 }); }
  get box() { return { x: this.x - 12, y: this.y - 80, w: 24, h: 80 }; }
  hurt(dmg, from) {
    if (this.dead || this.inv > 0) return false;
    this.hp -= Math.round(dmg * (G.DMG_MULT || 1) * 0.45); this.inv = 0.9; this.hurtT = 0.3; this.vx = (this.x > from ? 1 : -1) * 120;
    Sound.play('hurt'); if (Math.random() < 0.5) G.say(this, U.choice(['Ай! Валера, прикрой!', 'Они кусаются!', 'Я слишком молод!']), 1.2);
    if (this.hp <= 0) { this.hp = 0; this.dead = true; }
    return true;
  }
  update(dt, r) {
    const pl = r.player, wd = r.world; this.t += dt; if (this.inv > 0) this.inv -= dt; if (this.hurtT > 0) this.hurtT -= dt;
    if (this.dead) return;
    const want = pl.x - pl.facing * 46, d = want - this.x;
    if (this.hurtT > 0) this.x += this.vx * dt;
    else if (Math.abs(d) > 12) { this.x += Math.sign(d) * Math.min(Math.abs(d) * 3, 175) * dt; this.facing = Math.sign(d); this.moving = true; } else this.moving = false;
    const py = this.y; this.vy = Math.min(700, this.vy + 1500 * dt); this.y += this.vy * dt;
    const g = wd.groundAt(this.x, py, this.y, 4); if (g && this.vy > 0) { this.y = g.y; this.vy = 0; }
  }
  draw(c, cx, cy = 0) {
    if (this.inv > 0 && (G.t * 20 | 0) % 2) return;
    Spr.drawAnim(c, 'vova', this.dead ? 'ko' : this.hurtT > 0 ? 'hurt' : this.moving ? 'walk' : 'stand', this.t, this.x - cx, this.y - cy, this.facing);
  }
};

// =====================================================================
// ЛОКАЦИИ
// =====================================================================
L4.SIDE_X = -100; L4.WALL1 = 900; L4.BACK_X = 2660; L4.CLUB_W = 3300; L4.STAIRS_X = 2660 + 531; L4.DOOR_X = 2660 + 600; L4.HATCH_Y = 150;
L4.WC_X = 2660 + 464; L4.INNER_W = 3600; L4.DARK_X0 = 1800; L4.LEVER_X = 3480;
L4.ZONES = {
  club: [{ name: 'РЕСЕПШЕН', x0: 0, x1: L4.WALL1, wall: 'club_lobby' }, { name: 'ТАНЦПОЛ', x0: L4.WALL1, x1: L4.BACK_X, wall: 'club_hall' }, { name: 'ЗА КУЛИСАМИ', x0: L4.BACK_X, x1: L4.CLUB_W, wall: 'club_back' }],
  inner: [{ name: 'ЗАКРЫТЫЙ ЗАЛ', x0: 0, x1: L4.DARK_X0, wall: 'club_leather' }, { name: 'ЧЁРНАЯ КОМНАТА', x0: L4.DARK_X0, x1: L4.INNER_W, wall: 'club_dark' }],
};
L4.PROP = {
  pole: { sheet: 'cprops', fr: 0, crawl: true, scale: 1.3 }, speakers: { sheet: 'cprops', fr: 1, solid: [40, 88], scale: 1.35 }, bigspk: { sheet: 'cprops', fr: 1, solid: [52, 118], scale: 1.8 },
  bar: { sheet: 'cprops', fr: 4, crawl: true, scale: 1.2 }, rope: { sheet: 'cprops', fr: 6, scale: 1.3 },
  sofaA: { sheet: 'panim', fr: 0, anim: 4, scale: 0.62 }, tableA: { sheet: 'panim', fr: 1, anim: 4, scale: 0.62 }, table2A: { sheet: 'panim', fr: 2, anim: 4, scale: 0.62 }, djA: { sheet: 'panim', fr: 3, anim: 4, scale: 0.7 },
  slime: { sheet: 'acid', fr: 0, scale: 1.2 }, bed: { sheet: 'nerds', fr: 0 },
  lchair: { sheet: 'lprops', fr: 0 }, ltable: { sheet: 'lprops', fr: 1 }, lcage: { sheet: 'lprops', fr: 2 }, lbag: { sheet: 'lprops', fr: 3 }, lsofa: { sheet: 'lprops', fr: 4 }, lrack: { sheet: 'lprops', fr: 5 }, lsmall: { sheet: 'lprops', fr: 6 }, lplant: { sheet: 'lprops', fr: 7 },
  wcdoor: { sheet: 'stalls', fr: 7 }, stall: { sheet: 'stalls', fr: 0 },
};
L4.Stage = class {
  constructor(level, kind, o = {}) {
    this.level = level; this.kind = kind; this.o = o;
    const W0 = kind === 'club' ? L4.CLUB_W : kind === 'inner' ? L4.INNER_W : 640; // tower/room/wc/boss — один экран
    const wd = this.world = new Game.World(W0, H);
    this.W = W0;
    wd.stats = level.stats; level.cpScore = level.score; level.cpSecrets = level.stats.secrets; level.cpBadges = new Set(Object.values(level.rooms || {}).filter(r => r && r.badgePk && r.badgePk.dead)); wd.score = level.score;   // начало этапа = контрольная точка для очков
    wd.addScore = n => { wd.score += n; level.score = wd.score; };
    wd.globs = []; wd.clouds = []; wd.pickups = []; wd.enemies = [];
    wd.playerAttack = (hb, dmg, atk, pl) => this.playerAttack(hb, dmg, atk, pl);
    this.patrons = []; this.npcs = []; this.doors = []; this.props = []; this.walls = []; this.lights = []; this.dancers = [];
    this.fade = 1; this.hint = null; this.hintA = 0; this.hintT = 0; this.zoneIdx = -1; this.zoneT = 0; this.vova = null; this.dark = false;
    L4.BUILD[kind].call(this, wd, o);
    for (const p of this.props) { const d = L4.PROP[p.type]; p.d = d; if (p.scale == null && d.scale) p.scale = d.scale; if (!p.free && (p.solid || d.solid)) { const [w, h] = p.solid || d.solid; p.box = { x0: p.x - w / 2, x1: p.x + w / 2, top: (p.y || L4.GROUND) - h }; wd.addPlat({ x: p.box.x0, y: p.box.top, w, h: 8, oneway: true, look: 'none' }); } if (d.crawl) { const [w] = Spr.size(d.sheet, d.fr); const ww = w * (p.scale || 1); p.cr = { x0: p.x - ww / 2 + 8, x1: p.x + ww / 2 - 8 }; } }
    const pl = this.player = new L4.Player(o.x != null ? o.x : 80, o.y != null ? o.y : L4.GROUND);
    if (level.carry) { Object.assign(pl.ammo3, level.carry.ammo3); pl.hasSeed = level.carry.hasSeed; pl.green = level.carry.green; pl.weapon = level.carry.weapon === 'chalk' ? 'swatter' : level.carry.weapon; pl.hp = Math.max(level.carry.hp || pl.hp, 40); }
    if (o.facing) pl.facing = o.facing;
    this.camTo(true);
  }
  carry() { const p = this.player; this.level.carry = { ammo3: Object.assign({}, p.ammo3), hasSeed: p.hasSeed, green: p.green, weapon: p.weapon, hp: p.hp }; }
  say(text, t = 5) { this.hint = text; this.hintT = t; }
  playerAttack(hb, dmg, atk, pl) {
    const wd = this.world;
    if (this.boss && this.boss.dieT == null && !atk.hit.has(this.boss) && U.overlap(hb, this.boss.box)) { atk.hit.add(this.boss); this.boss.takeHit(dmg, pl.x, true); }
    for (const e of wd.enemies) {
      if (atk.hit.has(e) || e.dieT != null) continue;
      if (U.overlap(hb, e.box)) {
        atk.hit.add(e);
        const killed = e.hit(dmg, pl.facing);
        Sound.play('hit'); G.hitStop = 0.04; G.shake(2, 0.1);
        if (killed) { wd.addScore(e.score); wd.stats.kills++; FX.popText(e.x, e.y - 50, '+' + e.score); }
      }
    }
  }
  camTo(snap) {
    const wd = this.world, pl = this.player;
    const tx = U.clamp(pl.x - W * 0.42 + pl.facing * 24, this.kind === 'club' ? L4.SIDE_X : 0, Math.max(0, this.W - W)); // в клубе камера уходит левее нуля — там боковая стена с дверью
    const ty = 0;
    wd.cam.x = snap ? tx : U.lerp(wd.cam.x, tx, 0.12); wd.cam.y = snap ? ty : U.lerp(wd.cam.y, ty, 0.12);
  }
  blockers(pl, prevX) {
    for (const p of this.props) {
      if (p.box && pl.y > p.box.top + 3 && pl.x > p.box.x0 - 10 && pl.x < p.box.x1 + 10) { pl.x = prevX; pl.vx = 0; }
      if (p.cr && !this.o.escort && !pl.crouch && pl.onGround && pl.x > p.cr.x0 && pl.x < p.cr.x1) { pl.x = prevX; pl.vx = 0; if (!this.crawlHintT || G.t > this.crawlHintT) { this.crawlHintT = G.t + 4; this.say('Тут не пройти в полный рост — пригнись {down} и ползи.', 3); } }
    }
    if (this.guide && !this.guide.done && pl.x > this.guide.x - 26) { pl.x = Math.min(prevX, this.guide.x - 26); pl.vx = 0; }
  }
  update(dt) {
    const wd = this.world, pl = this.player, I = G.Input;
    wd.t += dt; this.level.stats.time += dt;
    if (this.fade > 0 && !this.respawning) this.fade = Math.max(0, this.fade - dt * 2);
    wd.updatePlats(dt);
    if (!pl.climb && (I.held('up') || I.held('down'))) for (const l of wd.ladders) { const cxl = l.x + l.w / 2; if (Math.abs(pl.x - cxl) < 30 && pl.y >= l.y - 4 && pl.y - 30 <= l.y + l.h && !(I.held('up') && pl.y <= l.y + 3) && !(I.held('down') && pl.y > l.y + 10)) pl.x = cxl; }
    const prevX = pl.x;
    if (!this.frozen && !pl.held) pl.update(dt, wd);
    else if (pl.held) { pl.animT += dt; pl.choosePose(dt); }
    this.blockers(pl, prevX);
    pl.x = this.kind === 'boss' ? U.clamp(pl.x, 62, 578) : (this.roomNew || this.bounds) ? U.clamp(pl.x, (this.roomNew || this.bounds).x0, (this.roomNew || this.bounds).x1) : U.clamp(pl.x, 12, this.W - 12);
    for (const p of wd.projs) {
      p.update(dt, wd);
      if (p.dead) continue;
      const wHit = this.projWalls && this.projWalls.find(r => p.x > r[0] && p.x < r[2] && p.y > r[1] && p.y < r[3]);
      if (p.wallIn === undefined) p.wallIn = wHit || null;   // вылетела изнутри стола (Валера стоит у него) — этот стол её не гасит
      else if (p.wallIn && wHit !== p.wallIn) p.wallIn = null;
      const wBlock = wHit && wHit !== p.wallIn;
      if (wBlock && p.kind !== 'wrench') { p.dead = true; p.poof(); Sound.play('hit'); continue; }
      if (wBlock && p.kind === 'wrench' && !p.back) { p.vx = -p.dir * 60; p.back = true; }
      if (this.boss && this.boss.dieT == null && U.overlap(p.box, this.boss.box)) { this.boss.takeHit(p.dmg, p.x - p.vx, false); p.dead = true; p.poof(); continue; }
      for (const e of wd.enemies) if (e.dieT == null && !(p.hitSet && p.hitSet.has(e)) && U.overlap(p.box, e.box)) {
        const killed = e.hit(p.dmg, Math.sign(p.vx) || 1); Sound.play('hit');
        if (killed) { wd.addScore(e.score); wd.stats.kills++; FX.popText(e.x, e.y - 50, '+' + e.score); if (e.type === 'zombie' && Math.random() < 0.07) wd.pickups.push(new Game.Pickup(Math.random() < 0.75 ? 'tank' : 'bread', e.x, L4.GROUND)); }
        if (p.pierce > 0) { p.pierce--; (p.hitSet || (p.hitSet = new Set())).add(e); } else { p.dead = true; p.poof(); break; }
      }
    }
    wd.projs = wd.projs.filter(p => !p.dead && p.x > wd.cam.x - 60 && p.x < wd.cam.x + W + 60);
    for (const e of wd.enemies) if (e.update) e.update(dt, this);
    if (this.roomNew) for (const e of wd.enemies) e.x = U.clamp(e.x, this.roomNew.x0, this.roomNew.x1); // враги не выходят из комнаты
    wd.enemies = wd.enemies.filter(e => !e.dead);
    for (const g of wd.globs) g.update(dt, wd, pl, this.floorY || L4.GROUND, this);
    wd.globs = wd.globs.filter(g => !g.dead);
    for (const p of wd.pickups) p.update(dt, wd, pl);
    wd.pickups = wd.pickups.filter(p => !p.dead);
    for (const p of this.patrons) p.update(dt, this);
    for (const n of this.npcs) n.update(dt, this);
    if (this.guide) this.guide.update(dt, this);
    if (this.vova) this.vova.update(dt, this);
    for (const cl of wd.clouds) { cl.t += dt; cl.dmgT = (cl.dmgT || 0) - dt; if (cl.dmgT <= 0) { cl.dmgT = 0.4; for (const e of wd.enemies) if (e.dieT == null && Math.abs(e.x - cl.x) < cl.r && e.hit(1, e.x > cl.x ? 1 : -1)) { wd.addScore(e.score); wd.stats.kills++; } } }
    wd.clouds = wd.clouds.filter(cl => cl.t < cl.life);
    if (this.o.escort && !pl.dead) for (const p of this.props) if (p.type === 'slime' && Math.abs(pl.x - p.x) < 26 && pl.y > L4.GROUND - 14 && pl.hurt && (pl.inv || 0) <= 0) { pl.hurt(5, p.x, wd); if (!this.slimeHint) { this.slimeHint = true; this.say('Зелёная жижа жжётся — перепрыгивай лужи!', 4); } break; } // лужи надо перепрыгивать
    if (this.onUpdate) this.onUpdate(dt);
    if (this.onTick) this.onTick(dt);
    if (this.zombieSpawner) this.spawnZombies(dt);
    if (this.kind === 'inner' && !this.o.escort && pl.x > L4.INNER_W - 140 && pl.controls && !pl.dead && !this.leaving) { this.leaving = true; this.level.enterLair(); return; }
    if (this.kind === 'inner' && this.dark && pl.x > L4.DARK_X0 + 10 && !pl.dead) {
      this.eyeT = (this.eyeT || 0) - dt;
      const n = wd.enemies.filter(e => e.d && e.d.dark && e.dieT == null).length;
      if (this.eyeT <= 0 && n < 5 && pl.x < L4.INNER_W - 700) {
        this.eyeT = U.rand(2, 3.2); const cx = wd.cam.x, side = U.randi(0, 2), pair = this.eyePair = (this.eyePair || 0) + 1;
        const x = side === 0 ? Math.max(L4.DARK_X0 + 30, cx - 20) : side === 1 ? cx + W + 20 : pl.x + U.rand(-200, 200), y = side === 2 ? 10 : L4.GROUND - U.rand(30, 150);
        wd.enemies.push(new L4.Foe('eyes', x, y, { pair }), new L4.Foe('eyes', x + 36, y + 6, { pair, k: 1 }));
      }
    }
    if (this.leverWait) { pl.vx = 0; if (I.pressed('up') || I.pressed('punch') || I.pressed('jump')) { this.leverWait = false; this.level.pullLever(); } return; }
    this.nearDoor = null;
    for (const d of this.doors) if (Math.abs(pl.x - d.x) < 28 && Math.abs(pl.y - d.y) < 10 && pl.onGround) this.nearDoor = d;
    const nd = this.nearDoor, can = nd && pl.controls && !pl.dead && !pl.climb;
    if (can && nd.dirs) { if (I.pressed('up') && nd.dirs[0]) nd.use(this, 1); else if (I.pressed('down') && nd.dirs[1]) nd.use(this, -1); }
    else if (can && I.pressed('up')) nd.use(this);
    const zs = L4.ZONES[this.kind];
    if (zs) { const zi = zs.findIndex(z => pl.x >= z.x0 && pl.x < z.x1); if (zi !== this.zoneIdx) { this.zoneIdx = zi; this.zoneT = 2.2; } if (this.zoneT > 0) this.zoneT -= dt; }
    if (this.hintT > 0) { this.hintT -= dt; this.hintA = Math.min(1, this.hintA + dt * 4); } else this.hintA = Math.max(0, this.hintA - dt * 3);
    if (pl.dead && pl.deadT > 1.6) this.respawning = true; // как на прошлых уровнях: полежал — экран гаснет — возрождение
    if (this.respawning) { this.fade = Math.min(1, this.fade + dt * 2.8); if (this.fade >= 1 && !this.restarted) { this.restarted = true; this.level.stats.deaths++; this.level.restartStage(); } }
    if (this.vova && this.vova.dead && !this.lost) { this.lost = true; pl.controls = false; G.say(this.vova, 'Валера-а-а... я всё...', 2); G.later(() => this.level.vovaDied(), 1800); }
    this.camTo(false);
  }
  drawProps(c, cx, cy, layer) {
    for (const p of this.props) {
      if ((p.layer || 'mid') !== layer) continue;
      const sx = p.x - cx; if (sx < -300 || sx > W + 300) continue;
      const fr = p.d.anim ? p.d.fr + (Math.floor(G.t * 1.4 + p.x * 0.01) % 2) * p.d.anim : p.d.fr;
      if (p.type === 'slime') { c.save(); c.translate(sx, (p.y || L4.GROUND) - cy + 6); c.scale(1, 0.45); Spr.draw(c, 'acid', Math.floor(G.t * 4 + p.x) % 4, 0, 0, 1, { scale: 1.2 }); c.restore(); continue; }
      const pl = this.player, under = p.cr && layer === 'front' && pl.crouch && pl.x > p.cr.x0 - 10 && pl.x < p.cr.x1 + 10; // ползущего видно сквозь мебель
      Spr.draw(c, p.sheet || p.d.sheet, p.seq ? p.seq[Math.floor(G.t * 2.8) % p.seq.length] : p.fr != null ? p.fr : fr, sx, (p.y || L4.GROUND) - cy + 2, p.flip ? -1 : 1, { alpha: under ? 0.55 : p.alpha, scale: p.scale });
    }
  }
  drawDancers(c, cx, cy, layer) {
    for (const d of this.dancers) {
      if (d.layer !== layer) continue;
      const sx = d.x - cx * d.par; if (sx < -200 || sx > W + 200) continue;
      Spr.draw(c, 'pole', Math.floor(G.t * 2.4 + d.ph) % 6, sx, d.y - cy, 1, { scale: d.scale, alpha: d.alpha });
    }
  }
  drawLights(c, cx) {
    if (!this.lights.length) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const L of this.lights) {
      const sx = L.x - cx; if (sx < -200 || sx > W + 200) continue;
      const a = Math.sin(G.t * L.sp + L.ph) * 0.55, on = (Math.sin(G.t * 3.1 + L.ph * 2) + 1) / 2;
      const img = L4.img[this.o.escort ? 'cone_g' : L.col ? 'cone_c' : 'cone_m']; if (!img) continue;
      c.save(); c.translate(sx, 22); c.rotate(a); c.globalAlpha = 0.45 + on * 0.4;
      c.drawImage(img, -img.width / 4, 8, img.width / 2, img.height / 2 * 1.4); c.restore();
    }
    c.restore();
    for (const L of this.lights) { const sx = L.x - cx; if (sx > -40 && sx < W + 40) Spr.drawC(c, 'pole', 8, sx, 14, Math.sin(G.t * L.sp + L.ph) * 0.55, 0.8); }
  }
  draw(c) {
    const wd = this.world, cx = Math.round(wd.cam.x), cy = Math.round(wd.cam.y);
    c.fillStyle = '#0d0a10'; c.fillRect(0, 0, W, H);
    c.save(); c.imageSmoothingEnabled = false;
    L4.DRAW_BG[this.kind].call(this, c, cx, cy);
    this.drawDancers(c, cx, cy, 'bg');
    this.drawProps(c, cx, cy, 'bg');
    for (const d of this.doors) if (!d.front) d.draw(c, cx, cy, this.nearDoor === d);
    for (const p of this.patrons) p.draw(c, cx, cy);
    // стены: у края зала — позади всех; между фонами — поверх всех, проходят сквозь дверной проём
    const drawWalls = back => { for (const w of this.walls) { const [wx, sp] = Array.isArray(w) ? w : [w, 'cdoorwall'], sx = wx - cx; if (back && sx > -200 && sx < W + 200) { const ex = sp === 'swall' || sp === 'iwall';
        if (sp === 'sidewall') { const im = this.o.escort && L4.img.club_sidewall_z || L4.img.club_sidewall; if (im) c.drawImage(im, Math.floor(sx), -cy, im.width / 2, im.height / 2); continue; }
        if (sp === 'cdoorwall') continue; // дверь между залами рисуется поверх Валеры — он проходит за ней
        Spr.draw(c, sp, 0, sx, (sp === 'iwall' ? L4.GROUND + 8 : ex ? L4.GROUND + 8 : H) - cy, 1, ex ? { scale: sp === 'swall' ? 1.12 : 1.3 } : undefined); } } };
    drawWalls(true);
    this.drawProps(c, cx, cy, 'mid');
    for (const p of wd.pickups) p.draw(c, cx, cy);
    for (const n of this.npcs) n.draw(c, cx, cy);
    if (this.guide) this.guide.draw(c, cx, cy);
    const dark = this.isDark();
    for (const e of wd.enemies) if (!dark || !e.d || e.d.dark) e.draw(c, cx, cy);
    if (this.boss) this.boss.draw(c, cx, cy);
    if (this.vova) this.vova.draw(c, cx, cy);
    if (!this.player.held && this.player.visible !== false) this.player.draw(c, cx, cy);
    this.drawProps(c, cx, cy, 'front');
    for (const d of this.doors) if (d.front) d.draw(c, cx, cy, this.nearDoor === d);
    for (const w of this.walls) { const [wx, sp] = Array.isArray(w) ? w : [w, 'cdoorwall'], sx = wx - cx; if (wx <= 40 || sx < -200 || sx > W + 200) continue;
      const pw = 27, top = 184 - cy; c.save(); c.beginPath(); if (sp === 'cdoorwall') c.rect(sx - 110, -cy - 10, 110 + pw + 2, H + cy + 20); else if (sp === 'ddoorwall') c.rect(sx - 1, -cy - 10, pw + 2, H + cy + 20); /* косяк чёрной комнаты на всю высоту — Валера уходит в тёмный проём, а не поверх стены */ else c.rect(sx - 1, -cy - 10, pw + 2, top + cy + 10); c.clip(); Spr.draw(c, sp, 0, sx, H - cy, 1); c.restore(); }
    for (const g of wd.globs) g.draw(c, cx, cy);
    for (const cl of wd.clouds) L3.drawCloud(c, cl, cx, cy);
    c.save(); c.translate(0, -cy); for (const p of wd.projs) p.draw(c, cx); c.restore();
    if (this.drawOverlay) this.drawOverlay(c, cx, cy);
    c.save(); c.translate(-cx, -cy); FX.draw(c); c.restore();
    this.drawLights(c, cx);
    this.drawDancers(c, cx, cy, 'fg');
    this.drawProps(c, cx, cy, 'fg');
    if (this.fgItems) for (const f of this.fgItems) Spr.draw(c, f.sheet, f.fr, f.x - cx * (f.par || 1), f.y - cy, 1, { scale: f.scale });
    if (dark) this.drawDark(c, cx, cy);
    G.drawBubbles(c, cx, cy);
    c.restore();
    L4.drawHUD(c, this.player, wd);
    if (this.boss && this.boss.dieT == null && !this.lairDark) {
      const b = this.boss;
      Art.R(c, 160, H - 26, 320, 16, '#111'); Art.R(c, 162, H - 24, 316, 12, '#3a1010');
      Art.R(c, 162, H - 24, Math.round(316 * b.hp / b.maxHp), 12, b.st === 'taunt' ? '#ffd84a' : b.hp < b.maxHp * 0.4 ? '#ff3020' : '#d83040');
      G.text('БАЙКЕР — КОРОЛЬ ДИСКОТЕКИ', W / 2, H - 40, { align: 'center', color: '#ffb080', outline: true });
    }
    if (this.vova) { // здоровье Вовы — шкала внизу экрана с подписью, без аватара
      const R = Art.R, v = this.vova, k = Math.max(0, v.hp / v.maxHp);
      R(c, 160, H - 26, 320, 16, '#111'); R(c, 162, H - 24, 316, 12, '#3a1010');
      R(c, 162, H - 24, Math.round(316 * k), 12, k > 0.5 ? '#48c048' : k > 0.25 ? '#e0b020' : '#e03030'); R(c, 162, H - 24, Math.round(316 * k), 3, 'rgba(255,255,255,0.3)');
      if (k < 0.3 && (G.t * 4 | 0) % 2) R(c, 162, H - 24, 316, 12, 'rgba(220,40,40,0.25)');
      G.text('ЗДОРОВЬЕ ВОВЫ', W / 2, H - 40, { align: 'center', color: '#8cd0ff', outline: true });
    }
    const zs = L4.ZONES[this.kind];
    if (zs && this.zoneT > 0 && this.zoneIdx >= 0) G.bigTitle(c, zs[this.zoneIdx].name, Math.min(1, this.zoneT), { size: 24, y: 110, color: '#ff8ad8' });
    const nd = this.nearDoor;
    if (nd && nd.dirs) G.text(nd.label + ':' + (nd.dirs[0] ? '  [ВВЕРХ] — ВЫШЕ' : '') + (nd.dirs[1] ? '  [ВНИЗ] — ' + (nd.downLabel || 'НИЖЕ') : ''), W / 2, H - 28, { align: 'center', color: '#ffd84a', outline: true });
    if (this.player.held === 'carry') G.text('ЖМИ КНОПКИ — ВЫРЫВАЙСЯ!', W / 2, 80, { align: 'center', color: '#ffd84a', outline: true, size: 16 });
    if (this.hint) Game.drawHint(c, this.hint, this.hintA);
    if (this.fade > 0) { c.fillStyle = `rgba(0,0,0,${this.fade})`; c.fillRect(0, 0, W, H); }
  }
  spawnZombies(dt) {
    const wd = this.world, pl = this.player, alive = wd.enemies.filter(e => e.dieT == null).length;
    this.spawnT = (this.spawnT == null ? 1 : this.spawnT) - dt;
    if (this.spawnT > 0 || alive >= 12) return;
    this.spawnT = U.rand(0.55, 1.1);
    const r0 = Math.random(), zv = r0 < 0.22 ? 9 : r0 < 0.4 ? 5 : U.randi(0, 8), cx = wd.cam.x;
    if (zv === 9) { wd.enemies.push(new L4.Foe('zombie', U.clamp(pl.x + (Math.random() < 0.5 ? -1 : 1) * U.rand(200, 320), 20, this.W - 20), 0, { zv, state: 'crawl' })); return; }
    if (zv === 5) { const z = new L4.Foe('zombie', U.clamp(pl.x + U.rand(-120, 120), 20, this.W - 20), -40, { zv, drop: true }); z.onGround = false; wd.enemies.push(z); G.say(z, 'У-у-у!', 0.8); return; }
    const side = Math.random() < 0.5 ? -1 : 1, x = U.clamp(side < 0 ? cx - 30 : cx + W + 30, 10, this.W - 10);
    wd.enemies.push(new L4.Foe('zombie', x, L4.GROUND, { zv }));
  }
  isDark() { return (this.dark && this.player.x > L4.DARK_X0 + 20) || (this.boss && this.boss.blackout) || this.lairDark; }
  drawDark(c, cx, cy) {
    const wd = this.world, pl = this.player;
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    c.save(); c.translate(0, -cy); for (const p of wd.projs) p.draw(c, cx); c.restore();
    for (const e of wd.enemies) if (e.d && e.d.dark) e.draw(c, cx, cy);
    if (this.boss) L4.drawEyes(c, this.boss.x - cx + this.boss.facing * 6, this.boss.y - cy - 112, this.boss.facing, 1, 'angry');
    L4.drawEyes(c, pl.x - cx + pl.facing * 4, pl.y - cy - 70 + Math.sin(G.t * 9), pl.facing, 1, 'hero');
  }
};
L4.Door = class {
  constructor(x, y, label, use, o = {}) { Object.assign(this, { x, y, label, use, done: false }, o); }
  draw(c, cx, cy, near) {
    const x = this.x - cx, y = this.y - cy;
    if (x < -80 || x > W + 80) return;
    if (this.tag) G.text(this.tag, x, y - 112, { align: 'center', size: 8, color: this.done ? '#6a6e74' : '#ffd84a', outline: true });
    const b = Math.abs(Math.sin(G.t * 5)) * 5;
    if (near && this.dirs) { const [u, d] = this.dirs, two = u && d; if (u) Spr.drawC(c, 'uiicons', 1, x - (two ? 12 : 0), y - 118 - b, 0, 1); if (d) Spr.drawC(c, 'uiicons', 2, x + (two ? 12 : 0), y - 118 + (two ? b - 5 : -b), 0, 1); }
    else if (near) Spr.drawC(c, 'uiicons', this.icon != null ? this.icon : 0, x, y - (this.ih || 118) - b, 0, 1);
  }
};

// 9 номеров — 9 разных фонов (золото, амстердам, сафари, неон, совок, подводный, космос, диско, старый)
L4.LEVER_SX = 200; L4.INNER_DOOR_X = 84;
L4.STAIR_UP = 479; L4.STAIR_DN = 586; // два прохода справа: лестница вверх и лестница вниз
L4.stairX = fl => L4.STAIR_DN;
L4.ROOM_IMG = [4, 5, 6, 7, 8, 9, 10, 11, 0];
// новые номера: маленькая комната в кирпичной стене; фон сдвинут на dy, чтобы пол совпал с L4.GROUND
// комната крупнее (владелец: дверь выше Валеры) — картинка растянута в ROOM_K раз вокруг точки (320, пол), персонажи прежнего размера
L4.ROOM_K = 1.3; L4.roomX = x => Math.round(320 + (x - 320) * L4.ROOM_K);
// туалет меньше (владелец: двери кабинок были огромные рядом с Валерой) — картинка сжата в WC_K раз вокруг (320, пол),
// вокруг кирпич и рамка из картинки номера (room4n), как в номерах
L4.WC_K = 0.73; L4.wcX = x => Math.round(320 + (x - 320) * L4.WC_K);
// рамка номера с кирпичом вокруг заданного проёма: кирпич в масштабе номеров (0.65 от исходника 1280x720), рамка растянута по проёму
L4.FRAME = { o: [190, 130, 1088, 584], i: [210, 146, 1070, 540], k: 0.65 };
L4.drawBrickFrame = function (c, img, ix0, iy0, ix1, iy1) {
  const F = L4.FRAME, k = F.k, [o0, o1, o2, o3] = F.o, [i0, i1, i2, i3] = F.i;
  const sx = (ix1 - ix0) / (i2 - i0), sy = (iy1 - iy0) / (i3 - i1);     // масштаб рамки — так, чтобы её проём совпал с заданным точно (иначе по краям видна комната из картинки)
  const fx0 = ix0 - (i0 - o0) * sx, fx1 = ix1 + (o2 - i2) * sx, fy0 = iy0 - (i1 - o1) * sy, fy1 = iy1 + (o3 - i3) * sy;
  const cols = [[0, fx0, o0 - fx0 / k, o0], [fx0, fx1, o0, o2], [fx1, W, o2, o2 + (W - fx1) / k]];
  const rows = [[0, fy0, o1 - fy0 / k, o1], [fy0, fy1, o1, o3], [fy1, H, o3, o3 + (H - fy1) / k]];
  for (const [y0, y1, sy0, sy1] of rows) for (const [x0, x1, sx0, sx1] of cols) if (x1 > x0 && y1 > y0) c.drawImage(img, sx0, sy0, sx1 - sx0, sy1 - sy0, x0, y0, x1 - x0, y1 - y0);
};
L4.ROOM_NEW = {}; for (const k of [4, 5, 6, 7, 8, 9, 10, 11, 0]) L4.ROOM_NEW[k] = { dy: 44, x0: L4.roomX(118), x1: L4.roomX(522), door: L4.roomX(230), bed: L4.roomX(452) };
L4.HOTEL_G = 242; L4.BOSS_G = 296; L4.TOWER_FH = 300; L4.FLOORS = 3; L4.TOWER_H = L4.FLOORS * L4.TOWER_FH + 60;
L4.floorY = i => L4.TOWER_H - 40 - i * L4.TOWER_FH;
L4.BUILD = {
  club(wd, o) {
    wd.addPlat({ x: 0, y: L4.GROUND, w: L4.CLUB_W, h: 60, oneway: false, look: 'none' });
    this.walls = [[L4.SIDE_X, 'sidewall'], L4.WALL1, L4.BACK_X];
    if (o.escort) this.doors.push(new L4.Door(30, L4.GROUND, 'ВЫХОД', st => { st.player.x = 20; }));
    const P = (type, x, o2 = {}) => this.props.push(Object.assign({ type, x }, o2));
    const esc = !!o.escort;
    // ресепшен: диван с гостем и хостес (задний план); колонки; канат
    if (!esc) P('sofaA', 560, { layer: 'bg', y: L4.GROUND - 16 }); P('speakers', 800);
    // танцпол: столики с гостями — задний план; перепрыгнуть колонки; проползти под сценой шеста и стойкой
    if (!esc) { P('tableA', 1060, { layer: 'bg', y: L4.GROUND - 18 }); P('djA', 1620, { layer: 'bg', y: L4.GROUND - 22 }); P('table2A', 2150, { layer: 'bg', y: L4.GROUND - 18 }); P('tableA', 2290, { layer: 'bg', y: L4.GROUND - 18, flip: true }); }
    P('pole', 1320, { layer: 'front' }); P('speakers', 1500); P('bar', 1880, { layer: 'front', y: L4.GROUND + 16 }); P('speakers', 2260);
    if (esc) for (const x of [420, 700, 1100, 1450, 1700, 2100, 2500, 2800, 3050]) P('slime', x + U.rand(-40, 40), { layer: 'bg' });
    this.fgItems = [{ sheet: 'fg2', fr: 1, x: 680, y: H + 20, par: 1.3, scale: 1.1 }, { sheet: 'fg2', fr: 0, x: 2520, y: H + 34, par: 1.3 }, { sheet: 'fg2', fr: 4, x: 1150, y: H + 30, par: 1.3 }, { sheet: 'fg2', fr: 5, x: 2900, y: H + 30, par: 1.3 }];
    this.dancers = [
      { x: 1180, y: L4.GROUND - 40, par: 1, scale: 0.72, alpha: 0.8, layer: 'bg', ph: 0 },
      { x: 1760, y: L4.GROUND - 40, par: 1, scale: 0.72, alpha: 0.8, layer: 'bg', ph: 2 },
      { x: 1450, y: H + 70, par: 1.3, scale: 1.25, alpha: 1, layer: 'fg', ph: 4 },
    ];
    if (esc) this.dancers = [];
    for (let x = 1000; x < 2600; x += 160) if (esc) this.lights.push({ x, sp: 0.9 + Math.random(), ph: Math.random() * 6 });
    for (let x = 1000; x < 2600; x += 160) this.lights.push({ x, sp: 0.6 + Math.random() * 0.8, ph: Math.random() * 6, col: Math.random() < 0.5 });
    [[1000, 0], [1240, 1], [1600, 2], [2050, 3], [2200, 1], [620, 2]].forEach(([x, fr]) => this.patrons.push(new L4.Patron(x, { fr })));
    this.npcs.push(new L4.Bouncer(1702, 'bouncerA', { guard: true, facing: -1 }), new L4.Bouncer(2062, 'bouncerB', { guard: true, facing: -1 }));
    if (!esc && !o.scene) this.npcs.push(new L4.Bouncer(350, 'nurse', { facing: -1, headH: 96 }));
    this.npcs.push(new L4.Bouncer(L4.STAIRS_X - 46, 'bouncerB', { idle: 'lean', facing: -1 }));
    if (!this.level.stairsOpen) this.props.push({ type: 'rope', x: L4.STAIRS_X, layer: 'mid' });
    this.doors.push(new L4.Door(L4.STAIRS_X, L4.GROUND, 'ЛЕСТНИЦА В ОТЕЛЬ', st => st.level.enterTower(), { icon: 1 }));
    this.doors.push(new L4.Door(L4.DOOR_X, L4.GROUND, 'ЖЕЛЕЗНАЯ ДВЕРЬ', st => st.level.metalDoor()));
    this.doors.push(new L4.Door(L4.WC_X, L4.GROUND, 'ТУАЛЕТ', st => st.level.enterWC(), { icon: 4 }));
    if (!o.escort && !o.scene && !this.level.guided) this.guide = new L4.Guide(this);
    if (o.escort) { this.patrons = []; this.npcs = []; this.zombieSpawner = true; }
    this.patronLines = ['Приве-е-ет, рыжий!', 'Классная фуражка!', 'Потанцуем?', 'Бар — налево!', 'Ты к кому, красавчик?'];
    this.drawOverlay = (c, cx, cy) => { const hx = L4.DOOR_X - cx; if (hx > -40 && hx < W + 40) Spr.drawC(c, 'hatch', this.hatchFr || 0, hx, L4.HATCH_Y - cy, 0, 1); };
  },
  tower(wd, o) {
    const lv = this.level, fl = this.floor = o.floor || 0;
    wd.addPlat({ x: 0, y: L4.HOTEL_G, w: 640, h: 60, oneway: false, look: 'none' });
    [91, 224, 357].forEach((x, k) => {
      const id = fl * 3 + k, room = lv.rooms[id];
      this.doors.push(new L4.Door(x, L4.HOTEL_G, 'НОМЕР ' + (fl + 1) + '0' + (k + 1) + (room.cleared ? ' (ПУСТО)' : ''), st => st.level.enterRoom(id), { icon: 4 }));
    });
    // лестница справа: {up} — выше, {down} — ниже (на 1 этаже вниз — выход в клуб)
    if (fl < L4.FLOORS - 1) this.doors.push(new L4.Door(L4.STAIR_UP, L4.HOTEL_G, 'ЛЕСТНИЦА ВВЕРХ', (st, d) => st.level.stairs(1), { dirs: [true, false] }));
    this.doors.push(new L4.Door(L4.STAIR_DN, L4.HOTEL_G, 'ЛЕСТНИЦА ВНИЗ', (st, d) => st.level.stairs(-1), { dirs: [false, true], downLabel: fl === 0 ? 'В КЛУБ' : 'НИЖЕ' }));
    this.fgItems = [{ sheet: 'fg2', fr: 6, x: 30, y: H + 30, scale: 1 }];
  },
  room(wd, o) {
    const r = o.room;
    wd.addPlat({ x: 0, y: L4.GROUND, w: 640, h: 60, oneway: false, look: 'none' });
    const rn = this.roomNew = L4.ROOM_NEW[L4.ROOM_IMG[r.id % 9]];
    if (rn) this.doors.push(new L4.Door(rn.door, L4.GROUND, 'ВЫЙТИ', st => st.level.leaveRoom(), { icon: 4, ih: 128 }));
    else this.doors.push(new L4.Door(({ 4: 68, 5: 58, 6: 56, 7: 58, 8: 57, 9: 62, 10: 56, 11: 77, 0: 65 })[L4.ROOM_IMG[r.id % 9]], L4.GROUND, 'ВЫЙТИ', st => st.level.leaveRoom(), { icon: 4, ih: 128 }));
    this.fgItems = rn ? [] : [{ sheet: 'fg2', fr: [7, 1, 5, 4][o.room.id % 4], x: 600, y: H + 30, scale: 1 }];
    if (!r.cleared) r.foes.forEach((t, k) => wd.enemies.push(new L4.Foe(t, rn ? (k ? 490 : 330) : k ? 590 : 290, L4.GROUND, { aggro: true })));
    // кровать с ботаником — крупная, неподвижная, стоит на полу; её надо перепрыгивать
    if (rn) { const sheet = 'nerdbed' + L4.ROOM_IMG[r.id % 9], [bw, bh] = Spr.size(sheet, 0); this.props.push({ type: 'bed', x: rn.bed, y: L4.GROUND + 11, sheet, fr: 0, seq: [0, 0, 1, 1, 0, 0, 2, 2, 2, 3, 3, 0, 0, 1, 0, 0], flip: true, scale: 1, layer: 'mid', solid: [bw * 0.8, bh * 0.42] }); }
    else { const i = L4.ROOM_IMG[r.id % 9], sheet = 'beds9', fr = { 4: 0, 5: 1, 6: 2, 7: 3, 8: 4, 9: 6, 10: 7, 11: 8, 0: 5 }[i], sc = 1;
      const [bw, bh] = Spr.size(sheet, fr); this.props.push({ type: 'bed', x: 470, y: L4.GROUND - 4, sheet, fr, scale: sc, layer: 'mid', solid: [bw * sc * 0.8, bh * sc * 0.42] }); }
    { const i = L4.ROOM_IMG[r.id % 9]; this.nerd = i >= 4 && i <= 8 ? i : [9, 10, 11, 0].indexOf(i); } // ботаник под тему комнаты
    this.roomData = r;
  },
  inner(wd, o) {
    wd.addPlat({ x: 0, y: L4.GROUND, w: L4.INNER_W, h: 60, oneway: false, look: 'none' });
    this.walls = [[L4.DARK_X0, 'ddoorwall']]; // выход в клуб нарисован в фоне (club_iside)
    if (o.escort) this.doors.push(new L4.Door(L4.INNER_DOOR_X, L4.GROUND, 'ВЫХОД', st => { st.player.x = 20; }));
    else this.doors.push(new L4.Door(L4.INNER_DOOR_X, L4.GROUND, 'ВЫХОД В КЛУБ', st => st.level.leaveInner(), { icon: 4, front: true }));
    this.dark = !o.lightsOn;
    if (!o.escort) {
      for (const x of [460, 1000, 1480]) this.npcs.push(new L4.Flirt(x, 'dancer'));
      for (const x of [720, 1260]) this.npcs.push(new L4.Flirt(x, 'carrier'));
      // остальные гости зала: подмигивают, машут, зовут выпить
      [[300, 1], [600, 3], [880, 4], [1130, 7], [1380, 5], [1640, 2]].forEach(([x, fr]) => this.patrons.push(new L4.Patron(x, { sheet: 'men', fr, dance: Math.random() < 0.5 })));
      this.patronLines = ['Какой мужчина!', 'Коктейль «Северное сияние» — за мой счёт!', 'Приходи ко мне на омлет!', 'Подмигну-ка я тебе...', 'Капитан, вы к нам надолго?', 'Какие плечи!'];
      let pair = 0;
      for (let x = 2000; x < 3300; x += U.randi(240, 320)) { const y = L4.GROUND - U.rand(60, 120); wd.enemies.push(new L4.Foe('eyes', x, y, { pair })); wd.enemies.push(new L4.Foe('eyes', x + 36, y + 6, { pair, k: 1 })); pair++; }
      this.eyePair = pair;
    }
    for (let x = 200; x < L4.DARK_X0; x += 200) this.lights.push({ x, sp: 0.5 + Math.random(), ph: Math.random() * 6, col: Math.random() < 0.5 });
    this.fgItems = [{ sheet: 'fg2', fr: 2, x: 500, y: H + 30, par: 1.3 }, { sheet: 'fg2', fr: 0, x: 900, y: H + 34, par: 1.3 }, { sheet: 'fg2', fr: 4, x: 1200, y: H + 30, par: 1.3 }];
    for (const x of [560, 1180]) this.props.push({ type: 'speakers', x, free: true, layer: 'bg' }); // колонки в закрытом зале — декор, не преграда
    // закрытый зал: мебель кожа/хром — задний, средний и передний планы
    if (!o.escort) this.props.push({ type: 'lsofa', x: 250, layer: 'bg', y: L4.GROUND - 14, scale: 1.3 }, { type: 'lchair', x: 690, layer: 'bg', y: L4.GROUND - 14, scale: 1.3 }, { type: 'lsmall', x: 1060, layer: 'bg', y: L4.GROUND - 14, scale: 1.3 }, { type: 'lsofa', x: 1560, layer: 'bg', y: L4.GROUND - 14, scale: 1.3, flip: true });
    this.props.push({ type: 'lcage', x: 830, layer: 'bg', y: L4.GROUND - 10, scale: 1.2 }, { type: 'lrack', x: 140, layer: 'bg', y: L4.GROUND - 12, scale: 1.2 }, { type: 'lbag', x: 1320, layer: 'mid', scale: 1.3 }, { type: 'ltable', x: 1720, layer: 'mid', scale: 1.35 });
    this.fgItems.push({ sheet: 'lprops', fr: 7, x: 360, y: H + 34, par: 1.3, scale: 1.5 }, { sheet: 'lprops', fr: 1, x: 1450, y: H + 40, par: 1.3, scale: 1.5 }, { sheet: 'lprops', fr: 0, x: 760, y: H + 40, par: 1.3, scale: 1.5 });
    if (o.escort) { this.zombieSpawner = true; for (const x of [400, 900, 1500, 2300, 3000]) this.props.push({ type: 'slime', x, layer: 'bg' }); }
  },
  wc(wd, o) {
    wd.addPlat({ x: 0, y: L4.GROUND, w: 640, h: 60, oneway: false, look: 'none' });
    this.doors.push(new L4.Door(L4.wcX(82), L4.GROUND, 'ВЫЙТИ', st => st.level.leaveWC()));
    this.bounds = { x0: L4.wcX(40), x1: L4.wcX(615) };     // стены уменьшенного туалета
    const esc = !!o.escort;
    this.stalls = [{ x: 236, x0: 189, x1: 282, what: 'kesha', locked: esc }, { x: 341, x0: 293, x1: 388, what: 'hookah' }, { x: 448, x0: 400, x1: 497, what: 'bum' }, { x: 556, x0: 509, x1: 603, what: 'gun' }];
    for (const s of this.stalls) { s.o = { x: s.x, x0: s.x0, x1: s.x1, what: s.what }; s.x = L4.wcX(s.x); s.x0 = L4.wcX(s.x0); s.x1 = L4.wcX(s.x1); }     // o — в координатах картинки (для рисования)
    for (const s of this.stalls) { s.open = this.level.stallsOpen && this.level.stallsOpen[s.what] && !s.locked; this.doors.push(new L4.Door(s.x, L4.GROUND, s.locked ? 'ЗАПЕРТО' : 'ОТКРЫТЬ КАБИНКУ', st => st.level.openStall(s), { icon: s.locked ? 5 : 3 })); }
    this.fgItems = [];     // шляпа с боа слева убрана (владелец)
  },
  boss(wd) {
    wd.addPlat({ x: -40, y: L4.BOSS_G, w: 720, h: 60, oneway: false, look: 'none' });
    this.platsB = [[22, 212, 160], [456, 212, 164], [222, 116, 196]];
    for (const [x, y, w] of this.platsB) wd.addPlat({ x, y, w, h: 10, oneway: true, look: 'none' });
    for (const x of [26, 614]) this.props.push({ type: 'bigspk', x, y: L4.BOSS_G });
    // столы и колонки — укрытия: снаряды Валеры о них гаснут (бока/низ; сверху по столу можно стоять и стрелять)
    this.projWalls = [[22, 212, 182, 296], [456, 212, 620, 296], [222, 118, 418, 160], [0, 178, 52, 296], [588, 178, 640, 296]];
    this.floorY = L4.BOSS_G;
  },
};
L4.drawWallStrip = function (c, key, x0, x1, cx, cy, tint) {
  const W3 = window.WALLS3, m = W3 && W3[key], img = L3.img[key];
  if (!img) return;
  const hd = L4.GROUND / m.floor, wd = m.w / m.h * hd, sx0 = x0 - cx, sx1 = x1 - cx;
  if (sx1 < 0 || sx0 > W) return;
  c.save(); c.beginPath(); c.rect(Math.max(0, sx0), 0, Math.min(W, sx1) - Math.max(0, sx0), H); c.clip();
  for (let x = sx0 + Math.floor(Math.max(0, -sx0) / wd) * wd; x < Math.min(W, sx1); x += wd) c.drawImage(img, Math.floor(x), -cy, Math.ceil(wd) + 1, hd);
  if (tint) { c.fillStyle = tint; c.fillRect(0, 0, W, H); }
  c.restore();
};
L4.DRAW_BG = {
  wc(c) {
    const K = L4.WC_K, ix0 = L4.wcX(0), ix1 = L4.wcX(W), iy0 = Math.round(L4.GROUND - L4.GROUND * K), iy1 = 318;
    if (L4.img.room4n) L4.drawBrickFrame(c, L4.img.room4n, ix0, iy0, ix1, iy1);
    c.save(); c.beginPath(); c.rect(ix0, iy0, ix1 - ix0, iy1 - iy0); c.clip();
    c.translate(320, L4.GROUND); c.scale(K, K); c.translate(-320, -L4.GROUND);     // дальше — в исходных координатах картинки туалета
    if (L4.img.club_wc2) c.drawImage(L4.img.club_wc2, 0, 0, W, H);
    for (const s0 of this.stalls) { const s = s0.o;
      // внутренность кабинки — ровно в проём между столбиками, до пола; створка открыта от правого столбика
      if (!s0.open) continue;
      const fr = s.what === 'hookah' ? 1 : s.what === 'gun' ? (this.level.gunTaken ? 0 : 2) : s.what === 'bum' ? 3 : 0;
      // открытая кабинка — тот же фон, только с распахнутой дверцей; внутри унитаз
      const k = this.stalls.indexOf(s0), ox = 178 + k * 108; if (L4.img.club_wc3) c.drawImage(L4.img.club_wc3, ox * 2, 170, 216, 354, ox, 85, 108, 177);
      c.save(); c.beginPath(); c.rect(s.x0, 60, s.x1 - s.x0, 262 - 60); c.clip();
      Spr.draw(c, 'toilets', fr, (s.x0 + s.x1) / 2, 249, 1);
      if (s.what === 'kesha') Spr.drawAnim(c, 'kesha4', Math.floor(G.t * 0.7) % 2 ? 'thumbs' : 'sniff', G.t, s.x, 258, 1, { scale: 0.9 / K });     // Кеша в росте Валеры
      c.restore();

    }
    c.restore();
  },
  club(c, cx) {
    if (cx < 0) { const k = this.o.escort && L3.img.club_lobby_z ? 'club_lobby_z' : 'club_lobby', m = window.WALLS3[k]; L4.drawWallStrip(c, k, -m.w / m.h * (L4.GROUND / m.floor), 0, cx, 0, null); } // пол под боковой стеной, левее нуля
    for (const z of L4.ZONES.club) if (z.wall !== 'club_back') L4.drawWallStrip(c, this.o.escort && L3.img[z.wall + '_z'] ? z.wall + '_z' : z.wall, z.x0, z.x1, cx, 0, null);
    const bx = L4.BACK_X - cx; if (bx < W && L4.img.club_back3) c.drawImage(L4.img.club_back3, bx, 0, L4.CLUB_W - L4.BACK_X, H);
    const kx = 2470 - cx; if (!this.o.escort && kx > -200 && kx < W + 200) Spr.draw(c, 'cabstage', this.o.escort ? 3 : [0, 1, 0, 2, 0, 3][Math.floor(G.t * 2.4) % 6], kx, L4.GROUND - 10, 1, { scale: 0.7 });
  },
  tower(c) { const im = L4.img['hotel_f' + (this.floor + 1)] || L4.img.hotel_floor2; if (im) c.drawImage(im, 0, 0, 640, H); G.text('ЭТАЖ ' + (this.floor + 1), 20, 44, { size: 8, color: '#ff8ad8', outline: true }); },
  room(c) { // стена сжата, пол растянут: линия плинтуса поднята на ~20 px, ноги и мебель стоят на полу, а не на стыке
    const r = this.roomData, k = L4.ROOM_IMG[r.id % 9], rn = L4.ROOM_NEW[k], nimg = rn && L4.img['room' + k + 'n'];
    if (nimg) { const K = L4.ROOM_K; c.save(); c.translate(320, L4.GROUND); c.scale(K, K); c.translate(-320, -L4.GROUND); c.drawImage(nimg, 0, rn.dy, W, H); c.drawImage(nimg, 0, 0, nimg.width, nimg.height * rn.dy / H, 0, 0, W, rn.dy); c.restore(); return; }
    const img = L4.img['room' + k]; if (!img) return;
    const b = ({ 4: 600, 5: 597, 6: 600, 7: 608, 8: 608, 9: 582, 10: 600, 11: 600, 0: 600 })[k], wall = L4.GROUND - 20;
    c.drawImage(img, 0, 0, img.width, b * img.height / 720, 0, 0, W, wall); c.drawImage(img, 0, b * img.height / 720, img.width, img.height - b * img.height / 720, 0, wall, W, H - wall);
  },
  inner(c, cx) {
    for (const z of L4.ZONES.inner) L4.drawWallStrip(c, this.o.escort && L3.img[z.wall + '_z'] ? z.wall + '_z' : z.wall, z.x0, z.x1, cx, 0, z.x0 > 0 && !this.o.escort ? 'rgba(0,0,0,0.5)' : null);
    const iw = L4.img.club_iside; if (iw && cx < iw.width / 2) c.drawImage(iw, -Math.floor(cx), 0, iw.width / 2, iw.height / 2); // боковая стена с дверью в клуб
    if (this.dark) { const dx0 = L4.DARK_X0 - cx; if (dx0 < W) { c.fillStyle = '#000'; c.fillRect(Math.max(0, dx0), 0, W, H); } }
  },
  boss(c) {
    if (L4.img.biker_bg) c.drawImage(L4.img.biker_bg, 0, 0, W, H);
    Spr.draw(c, 'statue', this.level.leverOn ? 1 : 0, L4.LEVER_SX, L4.BOSS_G + 2, 1); // статуя качка, рычаг в пряжке пояса
    if (!this.level.vovaFree) Spr.drawAnim(c, 'vova', 'chained', G.t, 320, L4.BOSS_G - 150, 1, { alpha: 0.95 });
    if (this.level.bikerDown != null && !this.boss) Spr.drawAnim(c, 'biker', 'ko', G.t, this.level.bikerDown, L4.BOSS_G, -1);
  },
};

// =====================================================================
// БОСС: БАЙКЕР
// =====================================================================
L4.Biker = class {
  // Байкер с «интеллектом»: фазы по HP (66%/33%), уклонения от снарядов с перезарядкой, отход при серии попаданий,
  // наказание за стояние на месте (прыжок на позицию, волны по полу, радуга с упреждением), окна уязвимости после серий.
  constructor(st) {
    Object.assign(this, { st, x: 520, y: L4.BOSS_G, vx: 0, vy: 0, facing: -1, hp: Math.round(300 * (G.BOSS_MULT || 1)), t: 0, s: 'idle', stT: 0, cool: 1.5, onGround: true, flash: 0, headH: 140, voice: 110, dieT: null, waves: [], rays: [], shocks: [], tires: [], blackout: false, blackT: 0, leverCD: 7, leverT: 0 });
    Object.assign(this, { maxHp: this.hp, phase: 1, dodgeCD: 2, retreatCD: 3, hitLog: [], combo: 0, comboMax: 3, stillT: 0, ax: null, ay: 0, plVx: 0, lastPX: null, tele: 0, dodges: 0, zx: null, zy: 0, zoneT: 0, punCD: 4, punT: 0 });
  }
  static get PH() { return [null,
    { spd: 1.1, dodge: 0.9, dcd: 0.5, combo: 4, tired: 2.2, still: 2.0, streak: 7 },
    { spd: 1.3, dodge: 0.95, dcd: 0.35, combo: 5, tired: 2.0, still: 1.6, streak: 6 },
    { spd: 1.5, dodge: 0.98, dcd: 0.25, combo: 5, tired: 1.8, still: 1.3, streak: 5 }]; }
  get K() { return L4.Biker.PH[this.phase]; }
  get box() { return this.s === 'duck' || this.s === 'slide' ? { x: this.x - 30, y: this.y - 70, w: 60, h: 70 } : { x: this.x - 26, y: this.y - 126, w: 52, h: 126 }; }
  set(s) { if ((s === 'rainbow' || s === 'rage') && (this.tires.length || this.s === 'lever_pull')) s = 'taunt';   // лазер не во время дождя колёс — хохочет у статуи, можно бить
    this.s = s; this.stT = 0; this.hitDone = false; this.recKind = null; this.afterDuck = null; this.rayHit = false; }
  talk(text, dur, o) { if (this.sayCD > 0 || text === this.lastSay) return; this.lastSay = text; this.sayCD = 5.5; G.say(this, text, dur, Object.assign({ top: 44 }, o)); }   // мелкие подколки не чаще раз в 5.5 с и без повторов
  // читаемое предупреждение: «!» над головой, звук, красное мигание силуэта (this.tele)
  warn(txt, col) { FX.popText(this.x, this.y - 150, txt || '!', col || '#ff4a3a', 12); Sound.play('warn'); this.tele = 0.5; }
  toIdle(k) { this.vx = 0; this.set('idle'); this.cool = U.rand(0.06, 0.16) * (k == null ? 1 : k) / this.K.spd; }   // 1051: почти без пауз между атаками
  endAttack(k) { this.combo++; this.toIdle(k); }
  takeHit(dmg, fx, melee) {
    if (this.dieT != null) return;
    const camp = this.stillT > this.K.still + 1.2, mul = camp ? 0.03 : this.s === 'taunt' ? 2 : this.s === 'stun' ? 1.5 : (this.s === 'djump' || this.s === 'fjump') ? 0.2 : 0.35; // стоит столбом — окна не работают // вне окон уязвимости почти не берёт
    this.hp -= dmg * mul; this.flash = mul < 1 ? 0 : 0.12; this.chip = mul < 1 ? 0.08 : 0; Sound.play(mul < 1 ? 'clank' : 'hit'); this.st.world.addScore(Math.round(40 * dmg * mul));
    if (camp && Math.random() < 0.04) this.talk(U.choice(['Стоишь столбом? Не пробьёшь!', 'Хе! Как комар!']), 1.2);
    if (mul < 1) FX.burst(fx, this.y - 60, 3, { colors: ['#9a9a9a', '#fff'], speed: 90, grav: 300, life: 0.25 });
    if (mul > 1) { FX.popText(this.x, this.y - 140, 'x' + mul + '!', '#ffd84a'); if (Math.random() < 0.3) this.talk(U.choice(['Ай-ай-ай!', 'Больно же!']), 1); }
    if (this.hp <= 0) { this.hp = 0; this.dieT = 0; this.blackout = false; this.blackT = 0; this.rays = []; this.waves = []; this.shocks = []; this.tires = []; this.st.level.leverOn = false; this.st.level.bossDown(); return; }
    // смена фазы: рёв-веер, дальше быстрее и хитрее
    const ph = this.hp < this.maxHp * 0.33 ? 3 : this.hp < this.maxHp * 0.66 ? 2 : 1;
    if (ph > this.phase) { this.phase = ph; this.combo = 0; this.aim = null; this.snd = false; this.vx = 0; this.set('rage'); this.tele = 0.5; Sound.play('shout'); return; }
    if (!this.lever50 && this.hp <= this.maxHp * 0.5 && this.s !== 'lever_run' && this.s !== 'lever_pull') { this.lever50 = true; this.combo = 0; this.vx = 0; this.tires = []; this.set('lever_run'); this.leverCD = 12; G.say(this, 'Ну всё! Щас устрою шиномонтаж!', 1.4); return; }   // половина HP — сразу к статуе за рычагом
    // серия попаданий — отходит (не во время «подставленного зада» и оглушения: окно наказания честное)
    // 2 попадания за ~1 с — срочная реакция: таран прямо на Валеру или отход на балкон/другой край.
    // В окнах (зад, оглушение) не перебивается — реагирует сразу после окна.
    this.hitLog.push(this.t); this.hitLog = this.hitLog.filter(t => this.t - t < 1.0);
    if (this.hitLog.length >= 2 && this.retreatCD <= 0) { this.hitLog = []; this.urgent = true; }
    if (this.urgent) this.tryUrgent();
  }
  free() { return ['idle', 'move', 'recover'].includes(this.s); }
  canDodge() { return this.onGround && (['idle', 'move', 'flee', 'recover', 'sing', 'hop', 'retreat'].includes(this.s) || (this.s === 'rainbow' && this.stT < 0.6)); }
  tryUrgent() {
    if (!this.urgent || !this.onGround || ['taunt', 'stun', 'rage', 'charge', 'charge_w', 'bash_w', 'bash', 'retreat', 'flee'].includes(this.s) || this.dieT != null) return;
    const pl = this.st.player, d = Math.abs(pl.x - this.x); this.urgent = false; this.retreatCD = [0, 2.4, 2.0, 1.6][this.phase];
    if (this.stillT > this.K.still && this.y > L4.BOSS_G - 10 && Math.random() < 0.5) { if (d < 130) { this.set('bash_w'); this.warn('!'); } else { this.set('move'); this.tx = U.clamp(pl.x - Math.sign(pl.x - this.x) * 70, 80, 560); } return; } // стоит столбом — подойти и толкнуть
    const ram = this.y > L4.BOSS_G - 10 && pl.y > L4.BOSS_G - 30 && d > 70 && (d < 260 ? Math.random() < 0.6 : Math.random() < 0.35);
    if (ram) { this.vx = 0; this.set('duck'); this.afterDuck = 'ram'; this.facing = pl.x > this.x ? 1 : -1; this.warn('!'); this.talk(U.choice(['Ну всё, задавлю!', 'Получай!', 'ВР-Р-РУМ!']), 0.9); }
    else { this.vx = 0; this.set('duck'); this.afterDuck = 'retreat'; } // пригнулся — и отход
  }
  retreat() {
    const pl = this.st.player; this.hitLog = []; this.retreatCD = [0, 1.6, 1.3, 1.0][this.phase];
    this.talk(U.choice(['Ах так?! Лови меня!', 'Щекотно! Побегаем!', 'Не догонишь!']), 1.2);
    const far = this.st.platsB.slice().sort((a, b) => Math.abs(b[0] + b[2] / 2 - pl.x) - Math.abs(a[0] + a[2] / 2 - pl.x))[0];
    if (this.onGround && Math.random() < 0.6) { this.hop(far[0] + far[2] / 2, far[1]); this.s = 'retreat'; }
    else { this.set('flee'); this.runDir = pl.x > this.x ? -1 : 1; if ((this.runDir < 0 && this.x < 140) || (this.runDir > 0 && this.x > 500)) this.runDir = -this.runDir; }
  }
  hop(tx, ty) { // прыжок в точку (платформа или пол)
    const g = 1500, h = Math.max(50, this.y - ty + 40), vy = -Math.sqrt(2 * g * h), tt = (-vy + Math.sqrt(Math.max(0, vy * vy + 2 * g * (ty - this.y)))) / g;
    this.set('hop'); this.vy = vy; this.vx = (U.clamp(tx, 72, 568) - this.x) / tt; this.onGround = false; Sound.play('jump'); this.facing = this.st.player.x > this.x ? 1 : -1; // смотрит на Валеру: прыжок от него — кадр отскока
  }
  hidden(pl) { const [mx, my] = this.mouth(), a = Math.atan2(pl.y - 50 - my, pl.x - mx), r = this.castRay(a); return r.len + 10 < Math.hypot(pl.x - mx, pl.y - 50 - my); }
  tiltNow() { if (this.s === 'rainbow' && this.aim != null) { const a = this.facing > 0 ? this.aim : Math.PI - this.aim; let n = a; while (n > Math.PI) n -= Math.PI * 2; return U.clamp(n * 0.35, -0.35, 0.35) * this.facing; } return this.s === 'sing' ? Math.sin(this.t * 8) * 0.06 : 0; }
  // рот в кадре «рёв» (с учётом наклона корпуса вокруг ступней)
  mouth() { const t = this.tiltNow(), px = this.facing * 23, py = -104; return [this.x + px * Math.cos(t) - py * Math.sin(t), this.y + px * Math.sin(t) + py * Math.cos(t)]; }
  castRay(ang) {
    const [mx, my] = this.mouth(), dx = Math.cos(ang), dy = Math.sin(ang);
    let len = 900;
    for (const [bx, by, bw] of this.st.platsB || []) for (let t = 10; t < len; t += 4) { const x = mx + dx * t, y = my + dy * t; if (x > bx && x < bx + bw && y > by && y < (by < 150 ? by + 24 : L4.BOSS_G)) { len = t; break; } }
    for (const p of this.st.props) { if (!p.box) continue; for (let t = 10; t < len; t += 6) { const x = mx + dx * t, y = my + dy * t; if (x > p.box.x0 && x < p.box.x1 && y > p.box.top && y < L4.BOSS_G) { len = t; break; } } }
    for (let t = 10; t < len; t += 6) if (my + dy * t > L4.BOSS_G) { len = t; break; }
    return { x0: mx, y0: my, ang, len };
  }
  rayHits(r, pl) { const b = pl.box; for (let t = 0; t < r.len; t += 8) { const x = r.x0 + Math.cos(r.ang) * t, y = r.y0 + Math.sin(r.ang) * t; if (x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) return true; } return false; }
  // видит летящие снаряды Валеры: пригнуться от высокого, перепрыгнуть низкий
  scanDodge(wd) {
    if (this.dodgeCD > 0 || !this.canDodge()) return;
    const pl = this.st.player, dch = this.combo > 0 ? 0.15 : this.K.dodge;   // в серии атак почти не уворачивается — прёт в атаку
    if (!pl.onGround && pl.vy > -80 && Math.abs(pl.x - this.x) < 120 && pl.y < this.y - 40 && Math.random() < dch) { this.dodgeCD = 1.5; this.dodges++; this.set('duck'); FX.dust(this.x, this.y, 5); return; }   // Валера прыгает на него сверху — пригнулся, пропустил над собой
    for (const p of wd.projs) {
      if (p.dead || !p.vx) continue;
      const rel = this.x - p.x; if (Math.sign(p.vx) !== Math.sign(rel) || Math.abs(rel) > 250) continue;
      const tt = (Math.abs(rel) - 28) / Math.abs(p.vx); if (tt < 0.03 || tt > 0.5) continue;
      const yy = p.y + (p.vy || 0) * tt; if (yy < this.y - 130 || yy > this.y + 4) continue;
      if (Math.random() > dch + (this.stillT > this.K.still ? 0.1 : 0)) { this.dodgeCD = 0.4; return; } // не заметил
      this.dodgeCD = 1.5; this.dodges++;   // не чаще 1 уворота в 1.5 с
      const high = yy < this.y - 78,   // присед (biker3) ~72 px: уходит под выстрел только из прыжка; от выстрела стоя (45 px) — прыжок/отскок
      d = Math.abs(pl.x - this.x), late = tt < 0.13, toPl = pl.x > this.x ? 1 : -1;
      const r = Math.random();
      if (high && (late || r < 0.45)) { this.set('duck'); FX.dust(this.x, this.y, 5); } // пуля на уровне груди — пригнулся, она над ним
      else if (high && r < 0.62 && d > 110) { this.set('slide'); this.facing = toPl; this.vx = toPl * 330 * this.K.spd; FX.dust(this.x, this.y, 8); Sound.play('throw'); } // рывок под пулей к Валере
      else if (!late && r < 0.5) { this.set('slide'); this.facing = toPl; this.vx = -toPl * 230 * this.K.spd; FX.dust(this.x, this.y, 6); } // отход пригнувшись
      else if (late) { this.set('djump'); this.facing = toPl; this.vy = -500; this.vx = -toPl * 120; this.onGround = false; Sound.play('jump'); } // поздно заметил низкую пулю — подпрыгнул
      else if (r < 0.62 || d < 110) { this.set('djump'); this.facing = toPl; this.vy = -470; this.vx = -toPl * 190; this.onGround = false; Sound.play('jump'); } // отскок назад
      else if (r < 0.8) { this.set('duck'); this.afterDuck = d < 200 && this.phase >= 2 ? 'ram' : null; FX.dust(this.x, this.y, 5); }
      else { this.set('fjump'); this.facing = toPl; this.vy = -600; this.vx = toPl * 220; this.onGround = false; Sound.play('jump'); } // прыжок через пулю вперёд
      if (Math.random() < 0.2) this.talk(U.choice(['Мимо!', 'Хе-хе!', 'Косой!', 'Не попал!']), 0.8);
      return;
    }
  }
  weave() {   // финт под прицелом: не даёт Валере спокойно целиться
    const pl = this.st.player, toPl = pl.x > this.x ? 1 : -1, r = Math.random(), sp = this.K.spd, edge = this.x < 130 || this.x > 510;
    this.dodgeCD = 1.5; this.dodges++; this.facing = toPl; FX.dust(this.x, this.y, 5);
    if (r < 0.35 && !edge) { this.set('slide'); this.vx = -toPl * 260 * sp; }                          // перекат назад пригнувшись
    else if (r < 0.65) { this.set('djump'); this.vy = -450; this.vx = (edge ? toPl : U.choice([-1, 1])) * 160 * sp; this.onGround = false; Sound.play('jump'); } // прыжок вбок
    else if (r < 0.85 && Math.abs(pl.x - this.x) > 140) { this.set('slide'); this.vx = toPl * 320 * sp; Sound.play('throw'); }   // рывок под прицел — к Валере
    else { this.set('duck'); }                                                                        // присел
  }
  punishZone() {   // ПРАВИЛО ВЛАДЕЛЬЦА: топчется на пятачке — подбегает и выталкивает (таран/толчок с сильным отбросом)
    const pl = this.st.player, d = Math.abs(pl.x - this.x); this.zoneT = 0; this.punCD = [0, 7, 6, 5][this.phase]; this.punT = 3.5; this.combo = 0;
    if (Math.abs(pl.y - this.y) > 30) { const q = (this.st.platsB || []).find(q => pl.x > q[0] - 10 && pl.x < q[0] + q[2] + 10 && Math.abs(pl.y - q[1]) < 16), side = pl.x > this.x ? -1 : 1;   // Валера на столе/мостке или босс наверху — прыгает к нему и выталкивает
      G.say(this, U.choice(['Прописался тут? Выселяю!', 'Это моя парковка!', 'А ну, слезай!']), 1.4, { top: 44 }); this.punHop = true; this.hop(U.clamp(pl.x + side * 46, q ? q[0] + 8 : 72, q ? q[0] + q[2] - 8 : 568), q ? q[1] : L4.BOSS_G); return; }
    this.talk(U.choice(['Прописался тут? Выселяю!', 'Это моя парковка!', 'А ну, подвинься!']), 1.4);
    if (d < 130) { this.set('bash_w'); this.warn('!'); }
    else if (pl.y > L4.BOSS_G - 20 && d > 160) { this.set('charge_w'); this.warn('!'); }
    else { this.set('move'); this.tx = U.clamp(pl.x - Math.sign(pl.x - this.x) * 70, 80, 560); }
  }
  flingPl() { if (this.punT <= 0) return; this.punT = 0; this.st.player.fling(this.x, 470, 430); this.st.player.inv = Math.max(this.st.player.inv, 1.5); Sound.play('boom'); FX.dust(this.st.player.x, L4.BOSS_G, 12); this.talk(U.choice(['Вон с моей поляны!', 'Не стой на дороге!']), 1.2); }
  backstep() { const pl = this.st.player, away = pl.x > this.x ? -1 : 1; this.set('djump'); this.facing = -away; this.vy = -470; this.vx = (this.x + away * 120 < 80 || this.x + away * 120 > 560 ? -away : away) * 170; this.onGround = false; Sound.play('jump'); this.noCounter = true; }
  counter() { // мгновенная контратака после уклонения
    const pl = this.st.player, d = Math.abs(pl.x - this.x); if (this.noCounter) { this.noCounter = false; return false; }
    if (Math.random() < 0.85 + this.phase * 0.05) {   // увернулся — сразу в атаку, а не в стойку
      if (d < 150) { this.set('bash_w'); this.stT = 0.15; this.warn('!'); return true; }
      if (pl.y > L4.BOSS_G - 20 && this.y > L4.BOSS_G - 10) { this.set('charge_w'); this.stT = 0.2; this.warn('!'); return true; }
      if (pl.y < L4.BOSS_G - 30 && this.y > L4.BOSS_G - 10) { this.punishZone(); return true; }   // Валера на столе — прыжок к нему и удар
    }
    return false;
  }
  choose(st) {
    const pl = st.player, K = this.K, d = Math.abs(pl.x - this.x), onPlat = this.y < L4.BOSS_G - 10, plLow = pl.y > L4.BOSS_G - 20;
    const still = this.stillT > K.still, hid = this.hidden(pl);
    this.facing = pl.x > this.x ? 1 : -1;
    if (this.combo >= this.comboMax) { // окно уязвимости после серии: устал и дразнится задом
      this.combo = 0; this.comboMax = K.combo + (this.phase >= 2 && Math.random() < 0.5 ? 1 : 0);
      if (!still && this.tauntCD <= 2) { this.set('taunt'); this.tauntCD = 9; return; } // стоит столбом — без окна, сразу следующая серия

    }
    const opts = [];
    const add = (w, f) => { if (w > 0) opts.push([w, f]); };
    add(hid || this.tires.length ? 0 : still ? 1.8 : 1.1, () => this.set('rainbow'));
    add(plLow ? (still ? 3.5 : 2.6) : 0.4, () => { this.set('slam_w'); this.warn('!'); });
    add(still ? 3 : 1.4, () => { this.set('drop_w'); this.warn('!'); });
    add(!onPlat && plLow && d > 90 ? (still ? 2.5 : 4.2) : 0, () => { this.set('charge_w'); this.warn('!'); });
    add(!onPlat && d < 130 ? 4 : 0, () => { this.set('bash_w'); this.warn('!'); });
    add(this.waves.length < 1 + this.phase ? (this.singCD <= 0 ? (hid ? 3.5 : 2.6) : hid ? 1.6 : 0.6) : 0, () => { this.set('sing'); this.singCD = 6; });
    add(!still && this.tauntCD <= 0 && !this.tires.length ? 0.8 : 0, () => { this.set('taunt'); this.tauntCD = 9; });   // дразнится задом и без серии — окно уязвимости
    add(this.phase >= 2 && !this.blackT ? 0.7 : 0, () => this.set('remote'));
    add(this.phase >= 3 ? 0.5 : 0, () => this.set('rage'));
    // «дождь колёс»: подбегает к статуе, дёргает рычаг в пряжке — с потолка сыплются мотоколёса
    add(this.leverCD <= 0 && !onPlat && !this.tires.length ? (still ? 2.6 : 1.5) : 0, () => { this.set('lever_run'); this.leverCD = [0, 16, 13, 11][this.phase]; this.talk(U.choice(['Щас устрою шиномонтаж!', 'Запасные колёса — к бою!', 'Лови резину!']), 1.3); });
    // смена позиции: на платформу / вниз / подойти ближе
    add(onPlat ? 1.0 : 0.4, () => this.reposition(st, true));
    add(!onPlat && d > 130 ? (still ? 4.5 : d > 230 ? 2.4 : 1.8) : 0, () => { this.set('move'); this.tx = U.clamp(pl.x - Math.sign(pl.x - this.x) * 70, 80, 560); this.repo = true; });
    let sum = 0; for (const o of opts) sum += o[0]; let r = Math.random() * sum;
    for (const o of opts) { r -= o[0]; if (r <= 0) { o[1](); return; } }
    opts[opts.length - 1][1]();
  }
  reposition(st, isRepo) {
    const pl = st.player, onPlat = this.y < L4.BOSS_G - 10;
    if (onPlat || Math.random() < 0.4) { const x = Math.random() < 0.5 ? U.rand(200, 260) : U.rand(380, 440); this.hop(Math.abs(x - pl.x) < 60 ? 640 - x : x, L4.BOSS_G); }
    else { const ps = st.platsB.filter(p => !(pl.x > p[0] && pl.x < p[0] + p[2])); const p = U.choice(ps.length ? ps : st.platsB); this.hop(p[0] + p[2] / 2 + U.rand(-30, 30), p[1]); }
    this.repo = isRepo;
  }
  update(dt, st) {
    const pl = st.player, wd = st.world, K = this.K; this.t += dt; this.stT += dt; if (this.flash > 0) this.flash -= dt; if (this.chip > 0) this.chip -= dt; if (this.sayCD > 0) this.sayCD -= dt; if (this.tele > 0) this.tele -= dt;
    if (this.dieT != null) { this.dieT += dt; return; }
    // наблюдение за игроком: стоит ли на месте, куда бежит (для упреждения)
    if (this.lastPX != null) this.plVx = U.lerp(this.plVx, (pl.x - this.lastPX) / Math.max(dt, 1e-3), Math.min(1, dt * 4)); this.lastPX = pl.x;
    if (pl.hurtT > 0 || pl.dead) { this.ax = pl.x; this.ay = pl.y; this.stillT += dt; } // отброс от удара — не считается движением
    else if (this.ax == null || Math.hypot(pl.x - this.ax, pl.y - this.ay) > 60) { this.ax = pl.x; this.ay = pl.y; this.stillT = 0; } else this.stillT += dt;
    // ЗОНА: Валера топчется на пятачке ~150 px (≈5 м) — набегает «кемпинг», босс приходит выселять
    if (this.zx == null || Math.abs(pl.x - this.zx) > 75 || Math.abs(pl.y - this.zy) > 90) { this.zx = pl.x; this.zy = pl.y; this.zoneT = 0; } else if (!pl.dead) this.zoneT += dt;
    if (pl.y < L4.BOSS_G - 30 && Math.abs(pl.y - this.y) > 30 && !pl.dead) this.tableT = (this.tableT || 0) + dt; else if (pl.onGround) this.tableT = 0;   // сколько Валера сидит на столе/мостке
    this.punCD -= dt; if (this.punT > 0) this.punT -= dt;
    if (this.tableT > 1.5 && this.onGround && this.y > L4.BOSS_G - 10 && !this.tires.length && (['idle', 'move', 'retreat', 'recover', 'sing', 'taunt', 'flee'].includes(this.s) || (this.s === 'rainbow' && this.stT < 0.3))) { this.tableT = 0; this.vx = 0; this.punishZone(); }   // на столе/мостке дольше 1.5 с — прыгает к нему (из любой спокойной позы)
    this.dodgeCD -= dt; this.retreatCD -= dt; this.leverCD -= dt; this.tauntCD = (this.tauntCD || 0) - dt; this.singCD = (this.singCD || 0) - dt;
    if (this.leverT > 0 && (this.leverT -= dt) <= 0) this.st.level.leverOn = false;
    const py = this.y; this.vy = Math.min(800, this.vy + 1500 * dt); this.y += this.vy * dt; this.x += this.vx * dt;
    const wasAir = !this.onGround, g = wd.groundAt(this.x, py, this.y, 6);
    if (g && this.vy > 0) { if (!this.onGround && this.vy > 300) { G.shake(6, 0.25); Sound.play('stomp'); FX.dust(this.x, g.y, 10); } this.y = g.y; this.vy = 0; this.onGround = true; } else if (!g) this.onGround = false;
    this.x = U.clamp(this.x, 70, 570); if (this.y > L4.BOSS_G) { this.y = L4.BOSS_G; this.vy = 0; this.onGround = true; } if (this.y < 40) this.y = 40;
    const landed = wasAir && this.onGround;
    // таран идёт плечом вперёд — через него можно перепрыгнуть (ударная зона 78 px от пола)
    if (U.overlap({ x: this.x - 26, y: this.y - 78, w: 52, h: 78 }, pl.box) && ['charge', 'flee'].includes(this.s) && !pl.dead && (this.hitT = (this.hitT || 0) - dt) <= 0) { this.hitT = 0.8; if (pl.hurt(14, this.x, wd)) this.flingPl(); }
    this.cool -= dt;
    for (const w of this.waves) {
      w.t += dt;
      if (w.t < 8) { // преследуют Валеру; сбиваются выстрелом
        for (const p of wd.projs) if (!p.dead && Math.abs(p.x - w.x) < 16 && Math.abs(p.y - w.y) < 16) { p.dead = true; w.t = 14; FX.burst(w.x, w.y, 10, { colors: ['#ff6ad5', '#6af0ff', '#ffd84a'], speed: 120, grav: 100, life: 0.4 }); Sound.play('blip'); this.st.world.addScore(20); break; }
        const tx = pl.x, ty = pl.y - 40, a = Math.atan2(ty - w.y, tx - w.x), sp = 95 * (0.9 + this.phase * 0.1);
        w.vx = U.lerp(w.vx, Math.cos(a) * sp, dt * 1.6); w.vy = U.lerp(w.vy, Math.sin(a) * sp, dt * 1.6);
        if ((w.hitT = (w.hitT || 0) - dt) <= 0 && !pl.dead && Math.hypot(pl.x - w.x, pl.y - 40 - w.y) < 20) { w.hitT = 1; pl.hurt(9, w.x, wd); G.shake(3, 0.15); }
      } else { w.vy -= 200 * dt; } // улетают
      w.x += w.vx * dt; w.y += w.vy * dt;
    }
    this.waves = this.waves.filter(w => w.y > -60 && w.t < 14);
    // ударные волны по полу — перепрыгнуть
    for (const s of this.shocks) {
      s.t += dt; if (s.t < 0) continue; s.x += s.dir * s.sp * dt;
      const gy = s.gy || L4.BOSS_G;
      if ((s.dT = (s.dT || 0) - dt) <= 0) { s.dT = 0.05; FX.dust(s.x, gy, 2); }
      if (!s.hit && !pl.dead && Math.abs(pl.x - s.x) < 16 && pl.y > gy - 22 && pl.y < gy + 6) { s.hit = true; pl.hurt(10, s.x - s.dir * 20, wd); }
      if (s.x < (s.x0 ?? -60) || s.x > (s.x1 ?? 700)) s.dead = true;
    }
    this.shocks = this.shocks.filter(s => !s.dead);
    // колёса с потолка: сначала «!» на полу (0.75 с), потом падают, отскакивают и катятся — перепрыгнуть/отбежать
    for (const r of this.tires) {
      r.t += dt; if (r.t < 0.75) continue;
      if (!r.fall) { r.fall = true; Sound.play('throw'); }
      const py0 = r.y; r.vy = Math.min(900, r.vy + 1500 * dt); r.y += r.vy * dt; r.x += r.vx * dt; r.rot += (r.vx || r.vy * 0.2 * r.dir) * dt / 15;
      const g = r.y > 120 ? wd.groundAt(r.x, py0, r.y, 6) : null, gy = g ? g.y : r.y >= L4.BOSS_G ? L4.BOSS_G : null;
      if (gy != null && r.vy > 0) { r.y = gy; if (r.bounce < 1) { r.bounce++; r.vy = -320; r.vx = r.dir * 150 * K.spd; Sound.play('stomp'); FX.dust(r.x, gy, 6); G.shake(2, 0.1); } else { r.vy = 0; r.roll = (r.roll || 0) + dt; } }
      if (!r.hit && !pl.dead && Math.abs(pl.x - r.x) < 18 + pl.box.w / 2 && pl.y > r.y - 24 && pl.y - 70 < r.y) { r.hit = true; pl.hurt(8, r.x, wd); }
      if (r.x < 50 || r.x > 590 || r.roll > 1.4) r.dead = true;
    }
    this.tires = this.tires.filter(r => !r.dead);
    const shock = (n, delay) => { const pb = this.y < L4.BOSS_G - 10 && (st.platsB || []).find(q => this.x > q[0] - 8 && this.x < q[0] + q[2] + 8 && Math.abs(this.y - q[1]) < 14), gy = pb ? pb[1] : L4.BOSS_G, x0 = pb ? pb[0] + 4 : -60, x1 = pb ? pb[0] + pb[2] - 4 : 700; /* по полу — за край экрана */ for (let i = 0; i < n; i++) for (const dir of [-1, 1]) this.shocks.push({ x: this.x + dir * 24, dir, sp: 230 * K.spd, t: -i * delay, gy, x0, x1 }); };   // волна идёт по той поверхности, по которой ударил
    this.rays = [];
    this.tryUrgent();
    this.scanDodge(wd);
    switch (this.s) {
      case 'idle':
        this.vx *= 0.8; this.facing = pl.x > this.x ? 1 : -1;
        if (this.tableT > 1.5 && this.onGround && this.y > L4.BOSS_G - 10) { this.tableT = 0; this.punishZone(); break; }   // на столе дольше 1.5 с — запрыгивает и бьёт
        if (this.zoneT > [0, 3.6, 3.1, 2.6][this.phase] && this.punCD <= 0 && this.onGround) { this.punishZone(); break; }
        // под прицелом не стоит: пританцовывает — отскок, перекат пригнувшись, прыжок (сбивает прицел Валере)
        if (this.onGround && this.cool > 0.1 && this.dodgeCD <= 0 && this.y > L4.BOSS_G - 10 && (pl.facing || 1) === (this.x > pl.x ? 1 : -1) && Math.abs(pl.y - this.y) < 60 && this.combo === 0 && Math.random() < dt * (0.5 + this.phase * 0.25)) { this.weave(); break; }
        if (this.cool <= 0 && this.onGround) this.choose(st);
        break;
      case 'move': { // сокращает дистанцию
        const dx = this.tx - this.x; this.facing = Math.sign(dx) || this.facing; this.vx = this.facing * 230 * K.spd;
        if (Math.abs(dx) < 12 || this.stT > 2) { this.toIdle(0.3); if (Math.abs(pl.x - this.x) < 130) { this.set('bash_w'); this.warn('!'); } }
        break;
      }
      case 'flee': // убегает к дальней стене, потом контратака радугой
        this.vx = this.runDir * 320 * K.spd; this.facing = this.runDir;
        if ((this.runDir < 0 && this.x <= 80) || (this.runDir > 0 && this.x >= 560) || this.stT > 2.2) { this.vx = 0; this.aim = null; this.set('rainbow'); }
        break;
      case 'hop': case 'retreat':
        if (this.onGround && this.stT > 0.2) { const ret = this.s === 'retreat'; this.vx = 0; if (this.punHop) { this.punHop = false; this.facing = pl.x > this.x ? 1 : -1; this.set('bash_w'); this.warn('!'); } else if (ret) { this.aim = null; this.set('rainbow'); } else this.toIdle(this.repo ? 0.4 : 1); }
        break;
      case 'duck': this.vx = 0;
        if (this.afterDuck === 'ram') { if (this.stT > 0.3) { this.afterDuck = null; this.set('charge_w'); this.stT = Math.max(0, 0.75 / K.spd - 0.35); } break; }
        if (this.afterDuck === 'retreat') { if (this.stT > 0.25) this.retreat(); break; } // пригнулся — и таран
        if (this.stT > 0.5 && !this.counter()) this.toIdle(0.4); break;
      case 'slide': this.vx *= Math.pow(0.2, dt); if (this.stT > 0.4) { this.vx = 0; if (!this.counter()) this.toIdle(0.4); } break;
      case 'fjump':
      case 'djump': if (this.onGround && this.stT > 0.2) { this.vx = 0; if (!this.counter()) this.toIdle(0.4); } break;
      case 'charge_w': // замах перед тараном: стоит, красное мигание
        this.vx = 0; this.facing = pl.x > this.x ? 1 : -1;
        if (this.stT > 0.75 / K.spd) { this.set('charge'); this.brake = this.phase >= 2 && Math.random() < 0.35 + this.phase * 0.1; this.vx = this.facing * 330 * K.spd; Sound.play('shout'); this.talk(U.choice(['ВР-Р-РУМ!', 'С дороги!']), 1); }
        break;
      case 'charge':
        if (this.brake && ((this.x <= 125 && this.vx < 0) || (this.x >= 515 && this.vx > 0))) { this.brake = false; this.vx = 0; FX.dust(this.x, this.y, 10); Sound.play('clank'); this.talk(U.choice(['Не-не, в стену не пойду!', 'Учёный уже!', 'Тормоза — для умных!']), 1.2); this.set('recover'); this.recT = 0.45; this.combo++; break; }   // со 2-й фазы помнит про стену — тормозит юзом
        if ((this.x <= 72 && this.vx < 0) || (this.x >= 568 && this.vx > 0)) { this.vx = 0; this.set('stun'); G.shake(7, 0.3); Sound.play('clank'); FX.burst(this.x + this.facing * 26, this.y - 100, 12, { colors: ['#ffd84a', '#fff'], speed: 140, grav: 200, life: 0.5 }); G.say(this, 'Ой... звёздочки...', 1.2); }
        else if (this.stT > 2.5) { this.vx = 0; this.endAttack(); }
        break;
      case 'stun': // окно уязвимости после тарана в стену
        this.vx = 0; if (Math.random() < dt * 2) FX.burst(this.x, this.y - 135, 2, { colors: ['#ffd84a'], speed: 50, grav: -30, life: 0.5 });
        if (this.stT > [0, 1.3, 1.0, 0.85][this.phase]) { this.combo++; this.backstep(); } // очухался — отскок от стены
        break;
      case 'bash_w': this.vx = 0; this.facing = pl.x > this.x ? 1 : -1; if (this.stT > 0.4 / K.spd) { this.set('bash'); Sound.play('punch'); } break;
      case 'bash': // толчок с подшагом
        this.vx = this.facing * 220;
        if (!this.hitDone && !pl.dead && U.overlap({ x: this.x + (this.facing > 0 ? 0 : -64), y: this.y - 110, w: 64, h: 100 }, pl.box)) { this.hitDone = true; if (pl.hurt(12, this.x, wd)) this.flingPl(); }
        if (this.stT > 0.3) { this.vx = 0; this.combo++; if (Math.random() < 0.6) this.backstep(); else { this.set('recover'); this.recT = 0.5; } }
        break;
      case 'slam_w': this.vx = 0; if (this.stT > 0.45 / K.spd) { this.set('slam_air'); this.vy = -640; this.onGround = false; Sound.play('jump'); } break;
      case 'slam_air':
        if (landed || (this.onGround && this.stT > 0.25)) { shock(this.phase >= 3 ? 2 : 1, 0.45); Sound.play('boom'); G.shake(8, 0.35); this.set('recover'); this.recT = 0.5; this.recKind = 'slam'; this.combo++; }
        break;
      case 'drop_w': { // приседает, целится в точку, где Валера (с упреждением со 2-й фазы)
        this.vx = 0; this.facing = pl.x > this.x ? 1 : -1;
        this.tgt = U.clamp(pl.x + (this.phase >= 2 ? this.plVx * 0.5 : 0), 80, 560);
        this.tgtY = ((st.platsB || []).find(q => pl.x > q[0] - 10 && pl.x < q[0] + q[2] + 10 && Math.abs(pl.y - q[1]) < 16) || [0, L4.BOSS_G])[1];   // Валера на столе — прыгает на стол
        if (this.stT > 0.45 / K.spd) { this.hop(this.tgt, this.tgtY); this.s = 'drop_air'; G.say(this, 'Сверху!', 0.8); }
        break;
      }
      case 'drop_air':
        if (this.onGround && this.stT > 0.2) {
          { Sound.play('boom'); G.shake(8, 0.35); if (!pl.dead && Math.abs(pl.x - this.x) < 50 && Math.abs(pl.y - this.y) < 40) pl.hurt(16, this.x, wd); if (this.phase >= 2) shock(1, 0); }
          this.vx = 0; this.set('recover'); this.recT = 0.55; this.combo++;
        }
        break;
      case 'recover': this.vx = 0; if (this.stT > (this.recT || 0.6)) { if (this.recKind === 'slam' && Math.random() < 0.3) this.backstep(); else this.toIdle(0.3); } break;
      case 'sing':
        this.vx = 0;
        if (this.stT - dt <= 0) this.talk(U.choice(['♪ Я — байкер, я — ветер! ♪', '♪ Мой гараж — мой дом! ♪', '♪ Мото-мото-любовь! ♪']), 2.2);
        if (Math.random() < dt * 6) G.shake(3, 0.15);
        if (this.stT > 0.4 && Math.floor(this.stT * 1.2) !== Math.floor((this.stT - dt) * 1.2) && this.waves.length < 1 + this.phase) { for (const p of st.props) this.waves.push({ x: p.x, y: L4.BOSS_G - 80, vx: p.x < 320 ? 120 : -120, vy: -30, t: 0 }); Sound.play('boom'); G.shake(5, 0.3); }
        if (this.stT > 2.6) this.endAttack();
        break;
      case 'remote':
        this.vx = 0;
        if (this.stT > 0.4 && !this.blackT) { this.blackT = U.rand(4, 7); Sound.play('lever'); G.say(this, 'А теперь — интим!', 1.4); }
        if (this.stT > 0.9) this.toIdle();
        break;
      case 'lever_run': { // бежит к статуе дёрнуть рычаг
        const tx = L4.LEVER_SX + (this.x < L4.LEVER_SX ? -30 : 30), dx = tx - this.x; this.facing = Math.sign(dx) || this.facing; this.vx = this.facing * 300 * K.spd;
        if (Math.abs(dx) < 10) { this.vx = 0; this.x = tx; this.facing = L4.LEVER_SX > this.x ? 1 : -1; this.pulled = false; this.set('lever_pull'); }   // колёса — только дёрнув рычаг у статуи
        else if (this.stT > 4) { this.vx = 0; this.leverCD = 2; this.endAttack(0.3); }   // не добежал — отмена, попробует снова
        break;
      }
      case 'lever_pull':
        this.vx = 0;
        if (this.stT > 0.3 && !this.pulled) {
          this.pulled = true; this.st.level.leverOn = true; Sound.play('lever'); G.shake(4, 0.3); this.talk(U.choice(['Дождь из колёс!', 'Резиновый ливень!', 'Шины-шины-шины!']), 1.4);
          const n = [0, 7, 9, 11][this.phase], span = 2.4, lead = this.phase >= 2 ? this.plVx * 0.5 : 0; let last = -999;
          for (let i = 0; i < n; i++) { // каждое второе — по Валере (с упреждением), остальные — вразброс, не кучей
            let x = i % 2 === 0 || this.stillT > K.still ? pl.x + lead + U.rand(-20, 20) : U.rand(80, 560);
            if (Math.abs(x - last) < 40) x += 60 * (Math.random() < 0.5 ? -1 : 1); x = U.clamp(x, 76, 564); last = x;
            this.tires.push({ x, y: -40, vx: 0, vy: 60, t: -i * span / n, rot: Math.random() * 6, dir: Math.random() < 0.5 ? -1 : 1, bounce: 0, f: i % 4 });
          }
          this.leverT = span + 1.2;
        }
        if (this.stT > 1.3) { this.pulled = false; this.endAttack(1.4); } // хохочет у статуи — можно бить
        break;
      case 'rainbow': {
        this.vx = 0; this.facing = pl.x > this.x ? 1 : -1;
        const lead = this.phase >= 2 ? this.plVx * 0.35 : 0, [mx, my] = this.mouth(), want = Math.atan2(pl.y - 50 - my, pl.x + lead - mx);
        if (this.aim == null) this.aim = want;
        let dA = want - this.aim; while (dA > Math.PI) dA -= Math.PI * 2; while (dA < -Math.PI) dA += Math.PI * 2;
        this.aim += U.clamp(dA, -dt * 1.05 * K.spd, dt * 1.05 * K.spd);
        if (this.stT > 0.75 && this.stT < 1.8) { const ray = this.castRay(this.aim); this.rays.push(ray); if (!this.rayHit && !pl.dead && pl.hurtT <= 0 && this.rayHits(ray, pl) && pl.hurt(10, this.x, wd)) this.rayHit = true; if (!this.snd) { this.snd = true; Sound.play('steam'); } }
        if (this.stT > 2.0) { this.snd = false; this.aim = null; this.endAttack(); }
        break;
      }
      case 'taunt': // подставляет зад: урон x2, не уклоняется
        this.vx = 0; this.facing = pl.x > this.x ? -1 : 1;
        if (this.stT - dt <= 0) this.talk(U.choice(['Ну давай, ударь!', 'Слабо сюда, рыжий?', 'Вот сюда, по мишени!', 'Уф... перекур!']), 2.2);
        if (this.stT > K.tired * (this.stillT > K.still ? 0.4 : 1)) { this.backstep(); this.dodgeCD = Math.min(this.dodgeCD, 0.3); }   // игрок стоит столбом — перекур короткий
        break;
      case 'rage':
        this.vx = 0;
        if (this.stT - dt <= 0) G.say(this, this.phase >= 3 ? 'ВСЁ! ТЕПЕРЬ ПО-ВЗРОСЛОМУ!' : 'А-А-А! ВСЕХ РАСКРАШУ!', 1.6, { shout: true });
        if (this.stT > 0.7 && this.stT < 3.2) { for (let k = 0; k < 7; k++) { const ray = this.castRay(Math.PI + k * (Math.PI / 6) + Math.sin(this.stT * 1.2) * 0.3); this.rays.push(ray); if (!this.rayHit && !pl.dead && pl.hurtT <= 0 && this.rayHits(ray, pl) && pl.hurt(11, this.x, wd)) this.rayHit = true; } if (Math.random() < dt * 8) G.shake(2, 0.1); }
        if (this.stT > 3.4) { this.toIdle(); this.dodgeCD = 0; }
        break;
      default: this.toIdle();
    }
    if (this.blackT > 0 && this.s === 'idle' && this.cool > 0.4) this.cool = 0.4;
    if (this.blackT > 0) { this.blackT -= dt; this.blackout = Math.floor(G.t * 1.6) % 2 === 0; if (this.blackT <= 0) { this.blackT = 0; this.blackout = false; } }
  }
  draw(c, cx, cy) {
    const s = this.s, air = !this.onGround;
    const anim = this.dieT != null ? 'ko' : s === 'stun' ? 'dazed' : s === 'duck' || s === 'slide' ? 'duck' : this.flash > 0 && s !== 'taunt' ? 'hurt'
      : s === 'charge' || s === 'flee' || s === 'move' || s === 'lever_run' ? 'run' : s === 'lever_pull' ? 'pull' + (this.stT < 0.15 ? 0 : this.stT < 0.3 ? 1 : this.stT < 0.8 ? 2 : 3) : s === 'remote' ? 'throw' : s === 'bash' ? 'shove' : s === 'sing' ? 'sing'
      : s === 'charge_w' || s === 'bash_w' ? 'windup' : s === 'rainbow' || s === 'rage' ? 'roar' : s === 'taunt' ? 'taunt'
      : s === 'djump' || (air && this.vx * this.facing < -40) ? 'hopback' : air ? 'jump' : s === 'recover' && this.recKind === 'slam' ? 'slam' : s === 'slam_w' || s === 'drop_w' ? 'duckHi' : s === 'recover' ? 'land' : 'stand';
    const tilt = this.tiltNow(), wind = s === 'charge_w' || s === 'bash_w' || s === 'slam_w' || s === 'drop_w';
    const fl = this.flash > 0 ? '#ffffff' : this.chip > 0 ? '#ffe0a0' : (wind || this.tele > 0) && (G.t * 14 | 0) % 2 ? '#ff5a3a' : null;
    Spr.drawAnim(c, 'biker', anim, this.t, this.x - cx, this.y - cy, this.facing, { rot: tilt });
    if (fl) Spr.drawAnim(c, 'biker', anim, this.t, this.x - cx, this.y - cy, this.facing, { flash: fl, rot: tilt, alpha: this.flash > 0 ? 0.5 : this.chip > 0 ? 0.3 : 0.45 });   // полупрозрачная подсветка, а не сплошной силуэт
    if (s === 'taunt' && (G.t * 6 | 0) % 2) G.text('x2', this.x - this.facing * 26 - cx, this.y - 80 - cy, { align: 'center', size: 16, color: '#ffd84a', outline: true });
    if ((s === 'drop_w' || s === 'drop_air') && this.tgt != null && (G.t * 8 | 0) % 2) G.text('!', this.tgt - cx, L4.BOSS_G - 14 - cy, { align: 'center', size: 16, color: '#ff4a3a', outline: true });
    if (s === 'rainbow' && this.stT < 0.75 && this.aim != null) { const r = this.castRay(this.aim); c.save(); c.globalAlpha = 0.3 + Math.sin(G.t * 30) * 0.2; L4.drawRay(c, r, cx, cy, 0.25); c.restore(); }
    for (const r of this.rays) L4.drawRay(c, r, cx, cy, 1);
    for (const w of this.waves) { c.save(); c.translate(w.x - cx, w.y - cy); c.rotate(Math.atan2(w.vy, w.vx)); c.globalAlpha = w.t > 8 ? Math.max(0, 1 - (w.t - 8) / 3) : 1; Spr.drawC(c, 'l4fx2', 3, 0, 0, 0, 1 + Math.sin(w.t * 8) * 0.1); c.restore(); }
    for (const r of this.tires) {
      if (r.t < 0) continue;
      if (r.t < 0.75) { if ((G.t * 8 | 0) % 2) G.text('!', r.x - cx, L4.BOSS_G - 14 - cy, { align: 'center', size: 16, color: '#ff4a3a', outline: true }); continue; }
      if (!r.bounce) { const k = Math.max(0.25, Math.min(1, (r.y + 40) / (L4.BOSS_G + 40))); c.save(); c.globalAlpha = 0.25 + k * 0.35; c.fillStyle = '#000'; c.beginPath(); c.ellipse(r.x - cx, L4.BOSS_G - 2 - cy, 16 * k, 4 * k, 0, 0, Math.PI * 2); c.fill(); c.restore(); }   // тень на полу — куда упадёт
      Spr.drawC(c, 'l4tire', r.f, r.x - cx, r.y - 18 - cy, r.rot, 1);
    }
    for (const w of this.shocks) if (w.t >= 0) Spr.drawC(c, 'l4fx2', 3, w.x - cx, (w.gy || L4.BOSS_G) - 12 - cy, w.dir > 0 ? 0 : Math.PI, 0.7 + Math.sin(w.t * 20) * 0.08);
  }
};
L4.drawRay = function (c, r, cx, cy, sc) {
  // тонкая у рта, расширяется к концу, полупрозрачная (как лучи прожекторов)
  // сплошная лента из середины кадра радуги (без рваных краёв), плавно расширяется от рта
  const s = Spr.sheets.l4fx, f = s && s.f[6]; if (!f || !s.img) return;
  const sy = f[1] + 7, sh = f[3] - 14, sw = f[2];
  c.save(); c.translate(r.x0 - cx, r.y0 - cy); c.rotate(r.ang); c.globalAlpha *= 0.62; c.globalCompositeOperation = 'lighter'; c.imageSmoothingEnabled = false;
  const scroll = (G.t * 120) % sw;
  for (let x = 0; x < r.len; x += 2) {
    const h = Math.min(1, 0.08 + x / 140) * 42 * sc, u = f[0] + Math.floor((x + scroll) % sw);
    c.drawImage(s.img, u, sy, 1, sh, x, -h / 2, 2.2, h);
  }
  c.restore();
};

// =====================================================================
// КОНТРОЛЛЕР УРОВНЯ
// =====================================================================
L4.Level = class {
  constructor() {
    this.id = 4;
    this.stats = { time: 0, dmg: 0, kills: 0, deflect: 0, secrets: 0, food: 0, deaths: 0 };
    this.score = 0; this.mode = null; this.hasPassword = false; this.carry = null; this.stairsOpen = false;
    this.makeRooms();
  }
  makeRooms() {
    const types = ['whip', 'sailor', 'sumo', 'gum'];
    const pal = [[0, 1], [40, 1.2], [300, 1.1], [200, 0.9], [120, 1.2], [260, 1.3], [170, 0.7], [80, 1.1], [330, 1.4]];
    this.rooms = [];
    for (let i = 0; i < 9; i++) { const a = U.choice(types); let b; do { b = U.choice(types); } while (b === a && Math.random() < 0.8); this.rooms.push({ id: i, foes: [a, b], cleared: false, loot: U.choice(['pelmeni3', 'bread', 'battery', 'pelmeni3']), hue: pal[i][0], sat: pal[i][1] }); }
    this.passRoom = U.randi(3, 8);
    this.rooms[this.passRoom].loot = 'password';
    for (let f = 0; f < 3; f++) this.rooms[f * 3 + U.randi(0, 2)].badge = true;     // по значку «Ударник» на каждом этаже, в случайном номере
  }
  start(opts = {}) {
    if (opts.boss) { this.carry = { ammo3: { swatter: 100, chalk: 0, seed: 150 }, hasSeed: true, green: false, weapon: 'seed' }; this.startBoss(); return; }
    if (opts.escort) { this.carry = { ammo3: { swatter: 100, chalk: 0, seed: 200 }, hasSeed: true, green: true, weapon: 'seed' }; this.startEscort(); return; }
    if (opts.tower) { this.stairsOpen = true; this.setStage('tower', { x: L4.stairX(0), y: L4.HOTEL_G, floor: 0 }); return; }
    if (opts.inner) { this.carry = { ammo3: { swatter: 100, chalk: 0, seed: 150 }, hasSeed: true, weapon: 'seed' }; this.setStage('inner', { x: 66 }); return; }
    this.playScene(L4.sceneIntro(this), () => { this.setStage('club', { x: 120 }); this.stage.say('Иди за горничной. {jump} — прыжок, {down} — присесть и ползти, {punch} — удар, {switch} — оружие.', 7); Music.play('epic'); });
  }
  playScene(gen, next) { this.mode = 'scene'; Scene.run(gen, next); }
  setStage(kind, o = {}) {
    if (this.stage && this.stage.player) this.stage.carry();
    this.stageArgs = [kind, o];
    this.stage = new L4.Stage(this, kind, o); this.mode = 'stage'; FX.list = []; G.bubbles = [];
  }
  restartStage() { if (this.cpScore != null) this.score = this.cpScore; if (this.cpSecrets != null) { this.stats.secrets = this.cpSecrets; Object.values(this.rooms || {}).forEach(r => { if (r && r.badgePk && r.badgePk.dead && !this.cpBadges.has(r)) r.badgePk = null; }); } const [k, o] = this.stageArgs; if (this.carry) this.carry.hp = 100; if (this.stage && (this.stage.vova || (this.stage.o && this.stage.o.escort))) { this.startEscort(this.escortPart); return; } const r = this.stage.roomData; if (k === 'boss') { this.startBoss(); return; } this.stage = null; this.setStage(k, Object.assign({}, o)); if (r && k === 'room') { this.stage.roomData = r; this.stage.onUpdate = dt => this.roomTick(dt); } }
  enterTower() {
    if (!this.stairsOpen) { const b = this.stage.npcs.find(n => n.idle === 'lean'); if (b) { b.pose = 'shove'; b.poseT = 0.6; G.say(b, 'Только для гостей отеля. Номер снимал? Нет? Гуляй.', 2.2); } return; }
    this.setStage('tower', { x: L4.stairX(0), y: L4.HOTEL_G, floor: 0, facing: -1 }); if (!this.hasPassword) this.stage.say('Три этажа, девять номеров. Где-то тут записан пароль. Лестница справа: {up} — выше, {down} — ниже.', 6);
  }
  stairs(dir) {
    const fl = this.stage.floor || 0;
    if (dir < 0) { if (fl === 0) { this.leaveTower(); return; } this.setStage('tower', { x: L4.STAIR_UP, y: L4.HOTEL_G, floor: fl - 1, facing: -1 }); Sound.play('jump'); return; }
    if (fl < L4.FLOORS - 1) { this.setStage('tower', { x: L4.STAIR_DN, y: L4.HOTEL_G, floor: fl + 1, facing: -1 }); Sound.play('jump'); }
  }
  leaveTower() { this.setStage('club', { x: L4.STAIRS_X, facing: -1 }); if (this.hasPassword) this.stage.say('Пароль есть! Теперь — к железной двери.', 4); }
  enterRoom(id) {
    const r = this.rooms[id], st = this.stage; this.towerPos = { x: st.player.x, y: st.player.y, floor: st.floor };
    this.setStage('room', { x: (L4.ROOM_NEW[L4.ROOM_IMG[r.id % 9]] || {}).door || 90, room: r, facing: 1 });
    if (!r.cleared) G.say(this.stage.player, U.choice(['Опа... У вас тут весело.', 'Здрасьте! Я от Вовы.', 'Кажется, я не вовремя.']), 1.8);
    this.stage.onUpdate = dt => this.roomTick(dt);
  }
  roomTick() {
    const st = this.stage, r = st.roomData;
    if (r.badge && r.cleared && !(r.badgePk && st.world.pickups.includes(r.badgePk)) && !(r.badgePk && r.badgePk.dead)) { r.badgePk = new Game.Pickup('badge', 240, L4.GROUND - 118); /* висит под потолком номера — подпрыгнуть */ st.world.pickups.push(r.badgePk); }     // значок лежит, пока не подобран (после выхода из номера — снова)
    if (!r.cleared && st.world.enemies.every(e => e.dieT != null)) {
      r.cleared = true;
      const loot = r.loot;
      if (loot === 'password') { this.hasPassword = true; st.world.pickups.push(new Game.Pickup('tp', 330, L4.GROUND)); G.say(st.player, 'Записка на тумбочке: «Пароль — ЧЁРНАЯ КОМНАТА». Ага!', 3); st.say('Пароль найден! Возвращайся к железной двери за кулисами.', 6); Sound.play('checkpoint'); }
      else if (loot === 'seedgun') st.world.pickups.push(new Game.Pickup('seedgun', 330, L4.GROUND));
      else { st.world.pickups.push(new Game.Pickup(loot, 330, L4.GROUND)); if (!this.hasPassword && Math.random() < 0.6) G.say(st.player, U.choice(['Пароля тут нет...', 'Пусто. Дальше!', 'Эх, не тут...']), 1.6); }
    }
  }
  leaveRoom() {
    const st = this.stage;
    if (!st.roomData.cleared) { G.say(st.player, 'Не выпускают! Сначала разберусь с ними.', 1.6); st.say('Из номера не уйти, пока не победишь обоих.', 3); return; }
    const p = this.towerPos || { x: 320, y: L4.HOTEL_G, floor: 0 }; this.setStage('tower', { x: p.x, y: L4.HOTEL_G, floor: p.floor || 0 });
  }
  metalDoor() {
    const st = this.stage; st.carry();
    const couple = !this.stairsOpen && !this.hasPassword;
    this.playScene(L4.sceneHatch(this, this.hasPassword, couple), () => {
      if (this.hasPassword) { this.setStage('inner', { x: 66 }); this.stage.say('Просто иди вправо — в самый конец зала. Назад в клуб — {up} у двери.', 6); }
      else { this.stairsOpen = true; this.setStage('club', { x: L4.DOOR_X, facing: 1 }); this.stage.say('Отель наверху открыт — ищи пароль в номерах. Лестница — [ВВЕРХ] у двери рядом.', 6); }
    });
  }
  enterWC() {
    this.guided = true; // горничная уже довела — после туалета она не появляется снова в начале
    const esc = !!this.stage.vova, hp = esc ? this.stage.vova.hp : 0;
    this.setStage('wc', { x: L4.wcX(110), facing: 1, escort: esc });
    const st = this.stage;
    if (esc) { this.addVova(true); st.vova.hp = hp; st.zombieSpawner = true; }
    st.onTick = () => {
      if (esc && Math.random() < 1 / 240) G.say({ x: 231, y: 250, headH: 110, voice: 210 }, U.choice(['А-а-а! Они лезут!', 'Наташка! Забери меня отсюда скорее!', 'Наташ, я больше не буду нюхать! Спаси!', 'Не открывайте, тут занято-о-о!']), 2.2, { shout: true });
      const bum = st.stalls.find(s => s.what === 'bum' && s.open); if (bum && Math.random() < 1 / 200) { Sound.play('fart'); G.say({ x: bum.x, y: 250, headH: 100, voice: 120 }, U.choice(['*храп*', 'Хр-р-р... *пук*']), 1.2); }
    };
    if (!this.gunTaken && !esc) G.say(st.player, 'Фу-у... Ну и где тут Вова «химичил»? Проверю кабинки.', 2.2);
  }
  openStall(s) {
    const st = this.stage, pl = st.player;
    if (s.locked) { Sound.play('clank'); G.say(pl, 'Заперто. Кеша, держись там!', 1.4); return; }
    if (s.open) return;
    s.open = true; Sound.play('door'); (this.stallsOpen || (this.stallsOpen = {}))[s.what] = true;
    if (s.what === 'kesha') G.say({ x: s.x, y: 250, headH: 110, voice: 210 }, 'О! Валера! Ну Валера — настоящий мужчина! *шмыг*', 2.6);
    if (s.what === 'hookah') G.say(pl, 'Вовин самодельный бульбулятор! Значит, он тут был...', 2.4);
    if (s.what === 'bum') { Sound.play('fart'); st.world.clouds.push({ x: s.x, y: 230, t: 0, life: 2.5, r: 50, row: 0 }); G.say(pl, 'Фу-у-у! Бомж! Закрою обратно...', 2); }
    if (s.what === 'gun' && !this.gunTaken) {
      this.gunTaken = true; pl.hasSeed = true; pl.ammo3.seed = (pl.ammo3.seed || 0) + 150; pl.weapon = 'seed';
      Sound.play('checkpoint'); FX.popText(s.x, L4.GROUND - 130, '«ОСЕМЕНИТЕЛЬ 3000»', '#ffffff');
      G.say(pl, 'Селёдкой пахнет... «Осеменитель 3000» — Вовина наработка!', 3);
    }
  }
  leaveWC() { const esc = !!this.stage.vova, hp = esc && this.stage.vova.hp; this.setStage('club', { x: L4.WC_X, facing: -1, escort: esc }); if (esc) { this.addVova(); this.stage.vova.hp = hp; } }
  enterLair() { this.pullLever(); } // без кнопок: дошёл до конца комнаты — сразу рубильник и босс
  leaveInner() { this.stage.carry(); this.setStage('club', { x: L4.DOOR_X, facing: -1 }); }
  pullLever() { this.stage.carry(); this.leverOn = false; this.playScene(L4.sceneLever(this), () => this.startBoss()); }
  startBoss() {
    Pager.boss(4);
    this.setStage('boss', { x: 80, y: L4.BOSS_G });
    { const p = this.stage.player; p.ammo3 = Object.assign({}, p.ammo3); p.ammo3.seed = Math.max(p.ammo3.seed || 0, 220); } // повтор боя — с полным запасом
    this.bikerDown = null; const st = this.stage; st.boss = new L4.Biker(st);
    st.onUpdate = dt => { st.boss.update(dt, st); st.dropT = (st.dropT == null ? 4 : st.dropT) - dt; if (st.dropT <= 0 && st.boss.dieT == null) { st.dropT = U.rand(7, 10); const pk = new Game.Pickup(Math.random() < 0.6 ? 'tank' : 'bread', st.player.x < 320 ? U.rand(390, 540) : U.rand(100, 250), 0)   /* бутылки падают в другой половине арены — за ними надо бегать, кемпинг не кормит */; pk.falling = true; st.world.pickups.push(pk); } };
    Music.play('epicBoss'); st.say('Просто палить бесполезно — уворачивается и держит удар. Бей в окна: подставил зад — урон втрое, врезался в стену — вдвое. Таран и волны по полу перепрыгивай, от радуги прячься под балконы.', 9);
  }
  bossDown() {
    const st = this.stage; this.bikerDown = st.boss.x; st.player.controls = false; Music.stop(); G.shake(8, 0.6);
    G.later(() => { st.carry(); this.playScene(L4.sceneAfterBoss(this), () => this.startEscort()); }, 1400);
  }
  startEscort(part) {
    if (part === 2) { // контрольная точка: клуб
      this.escortPart = 2; this.carry = { ammo3: { swatter: 100, chalk: 0, seed: 300 }, hasSeed: true, green: true, weapon: 'seed', hp: 100 };
      this.setStage('club', { x: L4.CLUB_W - 140, escort: true, facing: -1 }); this.addVova();
      this.stage.say('Ещё немного — к выходу из клуба!', 4); Music.play('epic'); return;
    }
    if (this.carry) { this.carry.green = true; this.carry.hasSeed = true; this.carry.ammo3.seed = Math.max(this.carry.ammo3.seed || 0, 300); this.carry.weapon = 'seed'; }
    this.escortPart = 1; this.setStage('inner', { x: L4.INNER_W - 120, escort: true, lightsOn: true, facing: -1 });
    // Вова переключил «Осеменитель» на зелёный режим: ставим после смены сцены (setStage перезаписывает carry)
    { const p = this.stage.player; p.green = true; p.hasSeed = true; p.ammo3.seed = Math.max(p.ammo3.seed || 0, 300); p.weapon = 'seed'; }
    this.addVova();
    this.stage.say('Выведи Вову из клуба! Если Вова погибнет — миссия провалена.', 6);
    Music.play('epic');
  }
  addVova() {
    const st = this.stage; st.vova = new L4.Vova(st.player.x + 40, L4.GROUND);
    st.onUpdate = () => {
      if (st.player.x < 40 && !st.leaving) {
        st.leaving = true;
        if (this.escortPart === 1) { this.escortPart = 2; const hp = st.vova.hp; st.carry(); this.setStage('club', { x: L4.CLUB_W - 140, escort: true, facing: -1 }); this.addVova(); this.stage.vova.hp = hp; this.stage.say('Ещё немного — к выходу из клуба!', 4); }
        else { st.carry(); this.playScene(L4.sceneEnd(this), () => { this.mode = 'done'; G.onLevelComplete(this); }); }
      }
    };
  }
  vovaDied() { this.stats.deaths++; const part = this.escortPart; this.playScene(function* () { yield* Scene.say('valera', 'Вова-а-а! Нет! Попробуем ещё раз...', null); }, () => this.startEscort(part)); }
  update(dt) {
    if (this.mode === 'scene') { Scene.tick(dt); if (this.updateScene) this.updateScene(dt); FX.update(dt); G.updateBubbles(dt); }
    else if (this.mode === 'stage') { this.stage.update(dt); FX.update(dt); G.updateBubbles(dt); }
  }
  draw(c) {
    if (this.mode === 'scene') { if (this.drawScene) this.drawScene(c); Scene.drawDialog(c); if (Scene.t < 3) G.text('Esc — пропустить', 8, H - 12, { size: 8, color: 'rgba(255,255,255,0.5)' }); }
    else if (this.mode === 'stage') this.stage.draw(c);
  }
  get canPause() { return this.mode === 'stage'; }
};
{
  const upd = Game.Pickup.prototype.update;
  Game.Pickup.prototype.update = function (dt, world, pl) {
    if (this.kind === 'seedgun' && !this.dead && !pl.dead && U.overlap(this.box, pl.box)) {
      this.dead = true; pl.hasSeed = true; pl.ammo3.seed = (pl.ammo3.seed || 0) + 150; pl.weapon = 'seed';
      Sound.play('checkpoint'); G.flash(0.2, '#ffffff');
      G.say(pl, 'Селёдкой пахнет... «Осеменитель 3000» — Вовина наработка!', 2.8);
      FX.popText(this.x, this.y - 30, '«ОСЕМЕНИТЕЛЬ 3000»', '#ffffff');
      return;
    }
    upd.call(this, dt, world, pl);
  };
}

// =====================================================================
// КАТСЦЕНЫ
// =====================================================================
L4.sceneStage = (level, kind, o) => { const st = new L4.Stage(level, kind, Object.assign({ scene: true }, o)); st.fade = 0; level.drawScene = c => st.draw(c); level.updateScene = dt => { for (const p of st.patrons) p.update(dt, st); for (const n of st.npcs) if (n.t != null) n.t += dt; st.world.t += dt; st.player.animT = (st.player.animT || 0) + dt; }; return st; };
L4.sceneIntro = level => function* () {
  const st = L4.sceneStage(level, 'club', { x: 60 }); st.player.controls = false; st.player.animSet = 'valera4m';
  if (G.portraits.valera4m || G.portraits.valera3) G.portraits.valera = G.portraits.valera4m || G.portraits.valera3;
  const v = st.player, maid = new G.Actor('maid', 300, L4.GROUND, -1), nurse = new G.Actor('nurse', 350, L4.GROUND, -1);
  st.patrons.push({ update() {}, draw: (c, cx) => { maid.draw(c, cx, 0); nurse.draw(c, cx, 0); } });
  yield* Scene.moveTo(v, 230, 90, 'walk'); v.animSet = 'valera4'; v.setAnim('capGrab');
  yield 0.5;
  yield* Scene.say('valera', 'Так... В приличное заведение в арбузе не ходят.', v);
  v.setAnim('capOff'); yield 0.5;
  v.setAnim('capThrow'); Sound.play('throw'); yield 0.12;
  v.setAnim('capHold');
  const melon = { x: v.x - 20, y: L4.GROUND - 92, vx: -140, vy: -220, rot: 0 };
  st.patrons.push({ update() {}, draw: (c, cx) => { if (melon.y < L4.GROUND - 6) { Art.item(c, 'melon', melon.x - cx, melon.y, melon.rot, 1.1); } } });
  yield* Scene.tween(0.8, k => { melon.vy += 900 * G.dt; melon.x += melon.vx * G.dt; melon.y += melon.vy * G.dt; melon.rot += G.dt * 9; });
  Sound.play('splash');
  yield 0.3;
  v.setAnim('capOn'); Sound.play('pickup'); yield 0.5;
  v.setAnim('capFix'); if (G.portraits.valera4) G.portraits.valera = G.portraits.valera4;
  yield* Scene.say('valera', 'Вот. Совсем другое дело. Капитан Валера на службе.', v);
  v.setAnim('stand');
  yield* Scene.say('maid', 'Добро пожаловать в «Дикие кошки»! Вы к кому, товарищ капитан?', maid);
  yield* Scene.say('valera', 'Я к Вове.', v);
  yield* Scene.say('nurse', '...', nurse);
  maid.setAnim('beckon');
  yield* Scene.say('maid', 'Следуйте за мной. И не отставайте.', maid);
  nurse.setAnim('shrug');
  yield* Scene.say('nurse', 'Ещё один голубчик... Сколько их тут уже.', nurse);
};
L4.sceneHatch = (level, hasPass, showCouple) => function* () {
  const st = L4.sceneStage(level, 'club', { x: L4.DOOR_X, facing: 1 }); st.player.controls = false;
  Sound.play('door'); st.hatchFr = 0;
  yield 0.4;
  Sound.play('clank'); st.hatchFr = 1;
  yield* Scene.say('hatch', 'ПАРОЛЬ?', null);
  if (hasPass) {
    yield* Scene.say('valera', 'Чёрная комната.', st.player);
    st.hatchFr = 3;
    yield* Scene.say('hatch', '...Проходи. Добро пожаловать в закрытый клуб.', null);
    Sound.play('door'); G.shake(4, 0.4);
    return;
  }
  yield* Scene.say('valera', 'Э-э-э... Я к Вове?', st.player);
  st.hatchFr = 2;
  yield* Scene.say('hatch', 'Без пароля — никак. Иди отсюда, рыжий.', null);
  Sound.play('clank'); st.hatchFr = 0;
  if (!showCouple) { yield* Scene.say('valera', 'Ладно... Пароль где-то в отеле наверху.', st.player); return; }
  const cp = new G.Actor('couple', L4.STAIRS_X - 260, L4.GROUND, 1); cp.setAnim('walk');
  st.patrons.push({ update(dt) { cp.update(dt); }, draw: (c, cx) => cp.draw(c, cx, 0) });
  yield* Scene.say('valera', 'Хм... А кто это там?', st.player);
  const guard = st.npcs.find(n => n.idle === 'lean'); if (guard) { guard.idle = 'stand'; guard.pose = 'stand'; }
  st.props = st.props.filter(p => !(p.type === 'rope' && p.x === L4.STAIRS_X));
  yield* Scene.tween(2.2, k => { cp.x = U.lerp(L4.STAIRS_X - 260, L4.STAIRS_X - 10, k); });
  cp.setAnim('wink'); G.say(cp, 'Мы в номер, не скучай, капитан!', 1.6); yield 1;
  cp.setAnim('kiss'); yield 0.6;
  Sound.play('door'); cp.setAnim('climb');
  yield* Scene.tween(1.2, k => { cp.x = L4.STAIRS_X - 10 + k * 12; cp.alpha = 1 - k; cp.y = L4.GROUND - k * 30; });
  cp.visible = false;
  yield* Scene.say('valera', 'Отель наверху! Пароль наверняка кто-то из постояльцев записал. Проскочу, пока открыто.', st.player);
};
L4.sceneLever = level => function* () {
  const st2 = L4.sceneStage(level, 'boss', { x: L4.LEVER_SX - 30, y: L4.BOSS_G, facing: 1 }); st2.player.controls = false; st2.lairDark = true;
  yield* Scene.say('valera', 'Тут рубильник... Ну-ка...', st2.player);
  st2.player.setAnim('swatWind'); yield 0.35;
  st2.player.setAnim('swat'); level.leverOn = true; Sound.play('lever'); G.shake(3, 0.2);
  yield 0.45;
  Sound.play('clank'); yield 0.25;
  st2.lairDark = false; G.flash(0.5, '#ffffff'); Sound.play('boom');
  st2.player.setAnim('stand');
  yield 0.5;
  const biker = new G.Actor('biker', 540, L4.BOSS_G, -1); biker.headH = 140; biker.voice = 110;
  level.drawScene = c => { st2.draw(c); biker.draw(c, 0, 0); };
  yield 0.5;
  yield* Scene.say('vova', 'Валера! Друг! Я больше уже не могу! Меня тут держат на цепях третий день!', null);
  yield* Scene.say('valera', 'Держись, Вова! Сейчас освобожу!', st2.player);
  biker.setAnim('roar'); G.shake(5, 0.4);
  yield* Scene.say('biker', 'Не так быстро, рыжий. Я с вами справлюсь!', biker);
};
L4.sceneAfterBoss = level => function* () {
  const st = L4.sceneStage(level, 'boss', { x: 200, y: L4.BOSS_G }); st.player.controls = false;
  yield* Scene.say('valera', 'Отдыхай, железный конь. Вова, я иду!', st.player);
  yield* Scene.moveTo(st.player, 300, 120, 'run'); st.player.setAnim('stand');
  Sound.play('rope'); level.vovaFree = true; const vv = new G.Actor('vova', 340, L4.BOSS_G, -1); st.patrons.push({ update() {}, draw: (c, cx) => vv.draw(c, cx, 0) });
  yield* Scene.say('vova', 'Свобода! Валера, ты лучший!', null);
  Sound.play('glassHit'); G.shake(4, 0.4);
  yield* L4.raidScene(level);
  level.drawScene = c => { st.draw(c); }; level.updateScene = dt => { for (const p of st.patrons) p.update(dt, st); st.world.t += dt; };
  yield* Scene.say('vova', 'Ты видел?! От их яда все в клубе превратились в зомби! И охрана, и танцовщицы — все!', null);
  st.patrons = st.patrons.filter(p => !p.vv); const vg = new G.Actor('vovagun', 340, L4.BOSS_G, -1); vg.setAnim('hold');
  st.patrons.push({ vv: true, update(dt) { vg.update(dt); }, draw: (c, cx) => vg.draw(c, cx, 0) });
  vv.visible = false;
  yield* Scene.say('vova', 'Дай-ка «Осеменитель 3000». У зомби совсем другой обмен веществ...', vg);
  vg.setAnim('open'); yield 0.7;
  vg.setAnim('flip'); Sound.play('lever'); G.shake(2, 0.2); yield 0.7;
  vg.setAnim('green'); G.flash(0.3, '#8cff60'); Sound.play('steam'); yield 0.8;
  vg.setAnim('proud');
  yield* Scene.say('vova', 'Щёлк — зелёный режим! Теперь бьёт в два раза злее.', vg);
  vg.setAnim('give'); yield 0.5;
  yield* Scene.say('vova', 'Держи и выводи меня отсюда!', vg);
};
// рейд: танцпол, все персонажи уровня отдыхают; спецназ спускается на тросах и стреляет дротиками; каждый поражённый превращается в зомби
L4.raidScene = function* (level) {
  const st = new L4.Stage(level, 'club', { x: 1500, scene: true }); st.fade = 0; st.player.visible = false; st.guide = null; st.npcs = []; st.patrons = [];
  st.world.cam.x = 1180;
  const crowd = [
    ['hostess', 0, 1250, 'zomba', 0], ['hostess', 4, 1330, 'zomba', 1], ['bouncers', 0, 1410, 'zomba', 2], ['l4a', 4, 1490, 'zomba', 3], ['l4c', 0, 1570, 'zomba', 4],
    ['l4b', 0, 1650, 'zomba', 5], ['men', 3, 1730, 'zomba', 6], ['men', 1, 1810, 'zomba', 7], ['dancers', 0, 1370, 'zombb', 6], ['dancers', 1, 1700, 'zomba', 1],
  ].map(([sh, fr, x, zs, zf], i) => ({ sh, fr, x, zs, zf, t: Math.random() * 6, hit: -1, flip: sh === 'dancers' || sh === 'patrons' ? 1 : -1 }));
  const cmd = [{ x: 1300, y: -200, tx: 1300, ty: 42 }, { x: 1535, y: -240, tx: 1535, ty: 14 }, { x: 1770, y: -210, tx: 1770, ty: 52 }, { x: 1655, y: -260, tx: 1655, ty: 26 }];
  const darts = [];
  level.drawScene = c => {
    st.draw(c); const cx = st.world.cam.x;
    for (const p of crowd) {
      const x = p.x - cx, beat = p.hit < 0 ? -Math.abs(Math.sin(p.t * 4)) * 3 : Math.sin(p.t * 9) * 2;
      if (p.hit >= 0 && p.hit < 0.35) Spr.draw(c, p.sh, p.fr, x, L4.GROUND, p.flip, { flash: (G.t * 20 | 0) % 2 ? '#8cff60' : null });
      else if (p.hit >= 0.35) Spr.draw(c, p.zs, p.zf, x + beat, L4.GROUND, -1);
      else Spr.draw(c, p.sh, p.sh === 'dancers' ? p.fr + (Math.floor(p.t * 2.6) % 2) * 4 : p.fr, x, L4.GROUND + beat, p.flip);
    }
    for (const m of cmd) { // висят на тросах: трос — верхняя полоска кадра, повторённая до потолка
      const fr = m.y < m.ty - 2 ? 3 : m.shotT > 0 ? 1 : m.aimDown ? 2 : 0, fy = m.y + 160, f = m.face || 1, x = m.x - cx, top = fy - Spr.frame('cmdrope', fr)[3] / 2;
      if (m.landed) { // спустились: встали на пол, трос уезжает вверх
        const end = (top - 40) * Math.max(0, 1 - m.ropeT / 0.7);
        for (let yy = end; yy > -12; yy -= 12) { c.save(); c.beginPath(); c.rect(x - 60, yy - 12, 120, 12.5); c.clip(); Spr.draw(c, 'cmdrope', 3, x, fy + (yy - 12 - top), f); c.restore(); }
        Spr.drawAnim(c, 'commando', 'rifle', G.t, x + f * 6, L4.GROUND, f, { scale: 0.9 }); continue;
      }
      for (let yy = top; yy > -12; yy -= 12) { c.save(); c.beginPath(); c.rect(x - 60, yy - 12, 120, 12.5); c.clip(); Spr.draw(c, 'cmdrope', fr, x, fy + (yy - 12 - top), f); c.restore(); }
      Spr.draw(c, 'cmdrope', fr, x, fy, f);
    }
    for (const d of darts) { c.save(); c.translate(d.x - cx, d.y); c.rotate(Math.atan2(d.vy, d.vx)); Spr.drawC(c, 'moth2', 4, 0, 0, 0, 0.35); c.restore(); }
  };
  level.updateScene = dt => {
    st.world.t += dt;
    for (const p of crowd) { p.t += dt; if (p.hit >= 0) p.hit += dt; }
    for (const m of cmd) { m.y = U.lerp(m.y, m.ty, Math.min(1, dt * 2)); if (m.shotT > 0) m.shotT -= dt; if (m.landed) m.ropeT += dt; }
    for (const d of darts) { d.x += d.vx * dt; d.y += d.vy * dt; if (!d.done && Math.abs(d.x - d.tg.x) < 10) { d.done = true; d.tg.hit = 0; Sound.play('squeak'); FX.burst(d.tg.x, L4.GROUND - 60, 6, { colors: ['#8cff60', '#c8ff90'], speed: 90, life: 0.4 }); } }
    for (let i = darts.length - 1; i >= 0; i--) if (darts[i].done) darts.splice(i, 1);
  };
  Sound.play('rope');
  yield 1.2;
  yield* Scene.say('commando2', 'Отряд, огонь дротиками по всему клубу! Операция «Кошки»!', null);
  const order = crowd.slice().sort(() => Math.random() - 0.5);
  for (const tg of order) {
    const m = cmd.reduce((a, b) => Math.abs(b.x - tg.x) < Math.abs(a.x - tg.x) ? b : a), f = tg.x < m.x ? -1 : 1; m.face = f; m.shotT = 0.18; m.aimDown = Math.abs(tg.x - m.x) < 120; const sx = m.x + f * 28, sy = m.y + 160 - 80;
    const T = 0.35; darts.push({ x: sx, y: sy, vx: (tg.x - sx) / T, vy: (L4.GROUND - 60 - sy) / T, tg }); Sound.play('throw');
    yield 0.3;
  }
  // съезжают на пол, тросы втягиваются
  for (const m of cmd) m.ty = L4.GROUND - 160; Sound.play('rope');
  yield 1.1;
  for (const m of cmd) { m.landed = true; m.ropeT = 0; }
  yield 0.6;
  G.say({ x: 1500, y: L4.GROUND, headH: 110, voice: 140 }, 'Ы-ы-ы... МОЗГИ-И-И...', 1.8);
  yield 1.8;
};
// ФИНАЛ: Валера и Вова выходят из клуба, запирают дверь на засов (зомби ломятся), идут к «копейке»; Вова достаёт бульбулятор
L4.END = { doorX: 107, doorY: 291, doorTop: 198, carX: 308, chainX: 107, chainY: 240 };
L4.sceneEnd = level => function* () {
  const bg = L4.img.end_street_bg3 || L4.img.comic4_end, E = L4.END, GY = L4.GROUND;
  const val = new G.Actor('valera4green', E.doorX, GY, 1), vov = new G.Actor('vova', E.doorX, GY, 1);
  val.visible = vov.visible = false;
  let bang = 0, shake = 0, smoke = [], t = 0, glow = 0, chained = false, sway = 0;
  const hasAnim = !!(Spr.sheets.vovachain && Spr.sheets.vovabong);
  if (!L4.img.endchain) G.loadImage('assets/spr/endchain.png').then(im => { L4.img.endchain = im; }, () => {});
  const play = function* (seq) { for (const [a, d] of seq) { vov.setAnim(a); yield d; } };     // кадры Вовы по очереди
  level.drawScene = c => {
    c.drawImage(bg, 0, 0, W, H);
    if (shake > 0 && bg === L4.img.end_street_bg3) { // дверь содрогается под ударами
      const dx = E.doorX - 32, dw = 65, dy = E.doorTop, dh = E.doorY - E.doorTop, o = Math.sin(t * 60) * 1.6 * Math.min(1, shake);
      c.save(); c.beginPath(); c.rect(dx, dy, dw, dh); c.clip(); c.drawImage(bg, dx * 2, dy * 2, dw * 2, dh * 2, dx + o, dy, dw, dh); c.restore();
    }
    if (glow > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = glow * 0.45; c.fillStyle = '#ff2050'; c.fillRect(E.doorX - 31, E.doorTop + 6, 62, E.doorY - E.doorTop - 10); c.restore(); }
    if (chained && L4.img.endchain) c.drawImage(L4.img.endchain, E.chainX - 6 + (shake > 0 ? Math.sin(t * 60) * 0.6 : 0), E.chainY, 12, 17);     // цепь с замком ровно от ручки к ручке (владелец: так корректно)
    const vx = vov.x; vov.x += sway; vov.draw(c); vov.x = vx; val.draw(c);
    for (const p of smoke) { c.globalAlpha = Math.max(0, 0.55 - p.t * 0.25); c.fillStyle = '#d8dce8'; c.beginPath(); c.arc(p.x + Math.sin(p.t * 3 + p.s) * 5, p.y - p.t * 28, 3 + p.t * 5, 0, 7); c.fill(); c.globalAlpha = 1; }
  };
  level.updateScene = dt => {
    t += dt; val.update(dt); vov.update(dt);
    for (const p of smoke) p.t += dt; smoke = smoke.filter(p => p.t < 2.2);
    if (glow > 0) glow = Math.max(0, glow - dt * 1.4);
    if (shake > 0) { bang -= dt; if (bang <= 0) { bang = U.rand(0.5, 0.9); Sound.play('punch'); G.shake(2, 0.12); if (Math.random() < 0.5) G.say({ x: E.doorX + 20, y: E.doorTop + 40, headH: 0, voice: 150 }, U.choice(['Ы-ы-ы... мозги...', 'Откр-р-рой...', 'У-у-у!', 'Танцу-у-уем...']), 1.1); } }
    if (vov.anim === 'sway') sway = Math.sin(t * 2.6) * 3;     // штормит — покачивается
  };
  // 1. выход из клуба
  Sound.play('door'); glow = 1;
  vov.visible = val.visible = true; val.x = E.doorX - 6; vov.x = E.doorX + 6;
  yield* Scene.tween(0.4, k => { val.alpha = vov.alpha = k; });
  yield* Scene.moveTo(val, E.doorX + 55, 90, 'run'); val.facing = -1; val.setAnim('stand');
  yield* Scene.moveTo(vov, E.doorX + 24, 90, 'walk'); vov.facing = -1;     // у ручек двери — вешать цепь
  // 2. дверь закрывается, засов
  shake = 1; bang = 0.2;
  yield* Scene.say('valera', 'Запирай, быстро! Они прут!', val);
  Sound.play('door'); yield 0.3;
  if (hasAnim) {     // Вова лицом к двери: достаёт цепь, продевает в ручки, затягивает, щёлкает замком
    vov.facing = -1;
    yield* play([['ch0', 0.6], ['ch1', 0.5], ['ch2', 0.6]]);
    Sound.play('clank', 0.5); yield* play([['ch3', 0.7]]);
    chained = true; vov.setAnim('ch4'); Sound.play('clank'); G.shake(3, 0.2); FX.popText(E.chainX, E.chainY - 6, 'ЩЁЛК!', '#ffd84a'); yield 0.6;
    yield* play([['ch5', 0.4]]);
  } else { chained = true; Sound.play('clank'); }
  yield* Scene.say('vova', 'Цепью замотал! Теперь пусть стучат сколько влезет.', vov);
  vov.setAnim('stand');
  yield* Scene.say('valera', 'Железная... Надеюсь, надолго её хватит.', val);
  // 3. к машине
  shake = 0.6;
  val.setAnim('run'); vov.setAnim('walk');
  yield* Scene.moveTo(val, E.carX - 20, 85, 'run'); val.facing = 1;
  yield* Scene.moveTo(vov, E.carX - 80, 70, 'walk'); vov.facing = 1;     // левее Валеры — бульбулятор не перекрыт
  shake = 0.3;
  yield* Scene.say('valera', 'Твоя «копейка» всё ещё на ходу? Ключи есть?', val);
  // 4. бульбулятор
  if (hasAnim) {     // достаёт из кармана, подкуривает, втягивает, выдыхает — и его штормит
    yield* play([['bg0', 0.5], ['bg1', 0.6]]);
    Sound.play('zap', 0.3); yield* play([['bg2', 0.9]]);
    Sound.play('squeak'); yield* play([['bg3', 0.9], ['bg4', 0.8]]);
    vov.setAnim('bg5'); for (let i = 0; i < 7; i++) smoke.push({ x: vov.x + vov.facing * (16 + i * 3), y: vov.y - 80 - i * 3, t: i * 0.05, s: Math.random() * 6 }); yield 1.1;
    vov.setAnim('sway');
  } else { Sound.play('squeak'); yield 0.8; }
  yield* Scene.say('vova', 'Ва-а-алера... спасибо. Нам нужно кое с кем срочно встретиться.', vov);
  yield* Scene.say('valera', 'С кем?', val);
  yield* Scene.say('vova', 'Садись назад. По дороге расскажу. Я за рулём.', vov);
  Sound.play('door'); yield 0.6;
  level.titleK = 0;
  const d0 = level.drawScene; level.drawScene = c => { d0(c); G.bigTitle(c, 'КОНЕЦ УРОВНЯ 4', level.titleK, { size: 24, color: '#ffd84a' }); };
  yield* Scene.tween(0.5, k => { level.titleK = k; });
  yield 1.6;
};
