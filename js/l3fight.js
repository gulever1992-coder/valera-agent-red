// Ур.3 — бой с покадровым тараканом (L3.Roach, js/l3roach.js). Подменяет старого Boss5: L3.RoachBoss + методы L3.Arena.
// 4 руки, у каждой свой запас здоровья, отстреливаются в любом порядке. Бьёт ТОЛЬКО рука с предметом:
//   обрез (верх-лев) — целится в Валеру (кадры sg1-3) и стреляет дробью; дихлофос (верх-прав) — целится (sp1-3) и брызгает облаком;
//   газета (низ-лев) — три удара по полу слева; сигарета (низ-прав) — затяжка и кольца дыма (каждое 3-е розовое — отбить мухобойкой).
// Топот — тряска и волны по полу. Пока руки целы, тело почти неуязвимо. Без рук — только кислота изо рта и топот.
(function () {
  if (typeof L3 === 'undefined' || !L3.Roach) return;
  const Y0 = 324;                       // точка ног кадра на полу
  const TAUNTS = ['Такой же рыжий, но не сын!', 'Эй, арбузная башка!', 'Мелом рисовать будешь? В школу вернись!', 'Санэпидемстанция не приедет, Валерик!', 'У меня шесть рук, а у тебя ни одной нормальной!', 'Иди к мамке, рыжий!', 'Ха! Ну и каска! Огородник!', 'Я тут прописан с 1987 года!'];
  const LAUGHS = ['Ха-ха-ха! Больно, да?', 'Хе-хе, ещё хочешь?', 'Уа-ха-ха! Рыжий плачет!', 'Тапком по тебе плакать!'];
  const ARMLINES = ['Моя лапа!!! Я её сорок лет растил!', 'Ах ты ж гад рыжий!', 'Ну всё, тапок тебе!', 'Тьфу на тебя, санэпидемстанция!', 'Это была моя любимая лапа!'];
  const SMOKELINES = ['Пфффф! Дыши глубже!', 'Кури, пока я добрый!', 'Минздрав предупреждал!', '«Прима» без фильтра!'];
  const ARMS = ['uL', 'uR', 'lL', 'lR'];
  // кадры прицела; порядок по углу считается при первом прицеливании (sg4/sg5 — обрез через грудь вправо, sp4/sp5 — дихлофос влево)
  const AIM = { uL: ['base', 'sg1', 'sg2', 'sg3', 'sg4', 'sg5'], uR: ['base', 'sp1', 'sp2', 'sp3', 'sp4', 'sp5'] }, AIMS = {};
  const PAPER = ['pp2', 'pp3', 'ppR2'];                // удары газетой: слева, у ног, справа
  const DUR = { idle: 1, laugh: 1.4, anger: 1.3, gun: 2.15, spray: 2.3, paper: 2.2, smoke: 2.5, stomp: 1.25, stomp2: 2.3, acid: 1.5, fan: 1.5 };
  const GAP = [0, 0.45, 0.38, 0.6];   // паузы между атаками — таракан агрессивный, охотится (владелец)
  const FACE = { 1: 'pai', 2: 'lau', 3: 'ang', 5: 'sca' };
  const near = (pl, x, y, r) => pl && !pl.dead && U.overlap(pl.box, { x: x - r, y: y - r, w: r * 2, h: r * 2 });
  const ang = (a, b) => { let d = Math.abs(a - b) % 6.2832; return d > 3.1416 ? 6.2832 - d : d; };

  L3.RoachBoss = class {
    constructor() {
      const m = G.BOSS_MULT || 1;
      this.R = new L3.Roach(); this.R.place(L3.BCX, Y0);
      this.hpMax = this.hp = Math.round(260 * m);   // всего 500: тело 260 + 4 лапы по 60
      this.armMax = Math.round(60 * m);
      this.armHp = { uL: this.armMax, uR: this.armMax, lL: this.armMax, lR: this.armMax };
      this.maxTotal = this.hpMax + 4 * this.armMax;
      this.face = null; this.faceT = 0; this.flash = 0; this.tauntT = 9; this.head = 1;
      this.x = L3.BCX; this.y = L3.AG; this.headH = 250; this.voice = 110;
      this.stumps = []; this.st = { name: 'idle', t: 0, dur: 1.2 }; this.last = ''; this.vuln = false;
    }
    get lost() { return this.R.lost; }
    get lostN() { return ARMS.filter(a => this.R.lost[a]).length; }
    get phase() { const n = this.lostN; return n === 4 ? 3 : n >= 2 ? 2 : 1; }
    setFace(f, t) { this.face = FACE[f] || f; this.faceT = t; }
    get mouth() { return this.R.pt(410, 138); }
    get ringPt() { return this.R.pt(520, 140); }
    get headC() { return this.R.pt(410, 108); }
    get headBox() { const [x, y] = this.headC; return { x: x - 38, y: y - 31, w: 76, h: 62 }; }
    get bodyBox() { const [x, y] = this.R.pt(402, 285); return { x: x - 55, y: y - 50, w: 110, h: 100 }; }
    feet() { return [this.R.pt(232, 440), this.R.pt(573, 440)]; }
    armPts(a) { return this.R.armPts(a); }
    get totalHp() { return Math.max(0, this.hp) + ARMS.reduce((s, a) => s + (this.lost[a] ? 0 : Math.max(0, this.armHp[a])), 0); }
    get bubSide() { const pl = L3.arenaPlayer; return pl && pl.x > L3.BCX ? -1 : 1; }
    get bx() { return L3.BCX + this.bubSide * 178; }
    get by() { return 118; }
    get tail() { const [mx, my] = this.mouth; return [mx + this.bubSide * 16, my - 4]; }
    // кадр лица в покое
    idleKey(t) {
      const f = this.faceT > 0 ? this.face : (this.hp < this.hpMax * 0.35 ? 'sca' : null);
      if (f === 'ang') return (t * 5.5 | 0) % 2 ? 'fAng2' : 'fAng';
      if (f === 'lau') return (t * 8 | 0) % 2 ? 'fLau2' : 'fLau';
      if (f === 'pai') return 'fPai';
      if (f === 'sca') return 'fSca';
      return 'base';
    }
  };

  const P = L3.Arena.prototype;
  Object.assign(P, {
    startFight(pl) {
      const b = this.boss, wd = this.world;
      this.player = pl; pl.controls = true; this.fighting = true; L3.arenaPlayer = pl;
      const oh = pl.hurt.bind(pl); pl.hurt = (...a) => { const r = oh(...a); if (r) this.onPlayerHurt(); return r; };
      this.rings = []; this.waves = []; this.pellets = []; this.mist = []; this.pops = []; this.ringN = 0; this.dmgAcc = 0; this.dropN = 0; this.dropT = 7;
      wd.playerAttack = (hb, dmg, atk) => this.hitBoss(hb, dmg, atk);
      wd.acidSplat = x => this.addAcid(x, 26, 3.5);
      this.hint = 'Отстрели все четыре лапы — у каждой своё здоровье! Обрез и газета бьют слева, дихлофос справа. Волну от топота перепрыгивай, кольца дыма сбивай мелом.'; this.hintT = 8;
      b.setFace('lau', 1.6); this.bossState('laugh', 1.6);
      G.say(b, 'Шесть лап против одного арбуза? Смешно!', 2.2, { shout: true });
    },
    onPlayerHurt() {
      const b = this.boss;
      if (b.st.name === 'idle' || b.st.name === 'laugh') b.setFace('lau', 1.3);
      if (Math.random() < 0.45) G.say(b, U.choice(LAUGHS), 1.4);
    },
    bossState(name, dur) {
      const b = this.boss; b.st = { name, t: 0, dur: dur || DUR[name] };
      if (['gun', 'spray', 'paper', 'stomp', 'stomp2', 'acid', 'fan'].includes(name)) Sound.play('warn');
    },
    nextAttack() {
      const b = this.boss, pl = this.player, s = b.st, L = b.lost, x = pl.x, C = L3.BCX;
      if (s.name !== 'idle' && s.name !== 'laugh' && s.name !== 'anger') {
        this.combo = (this.combo || 0) + 1;   // серия: 1–2 атаки подряд без передышки, потом короткая пауза
        if (this.combo < (b.phase === 1 ? 2 : 3) && Math.random() < 0.55) { this.bossState('idle', 0.12); return; }
        this.combo = 0; this.bossState('idle', GAP[b.phase]); return;
      }
      const opts = [];
      if (b.R.allLost) opts.push(['acid', 3], ['fan', 1.2], ['stomp', 1.6]);
      else {
        // любая рука бьёт в любую сторону: обрез и дихлофос целятся через грудь, газета достаёт и справа
        const far = Math.abs(x - C) > 180;   // далеко — стреляет и брызгает, близко — газета и топот
        if (!L.uL) opts.push(['gun', this.gunMiss() < 40 ? (far ? 6 : 4) : 0.4]);   // обрез — когда есть кадр, из которого можно попасть
        if (!L.uR) opts.push(['spray', far ? 5 : 3]);
        if (!L.lL) opts.push(['paper', Math.abs(x - C) < 200 ? 4 : 1.5]);
        if (!L.lR && this.rings.length < 5) opts.push(['smoke', 2.2]);
        opts.push([b.lostN >= 2 ? 'stomp2' : 'stomp', Math.abs(x - C) < 90 ? 4 : 1.4]);
      }
      let tot = 0; for (const o of opts) { if (o[0] === b.last) o[1] *= 0.25; tot += o[1]; }
      let r = Math.random() * tot, n = opts[0][0];
      for (const o of opts) { r -= o[1]; if (r <= 0) { n = o[0]; break; } }
      b.last = n;
      if (n === 'smoke') G.say(b, U.choice(SMOKELINES), 1.4);
      this.bossState(n);
    },
    // руку с оружием ведём к кадру, который смотрит на Валеру — по одному кадру за шаг (видно, как вытягивает и целится)
    aim(a, s, step) {
      const b = this.boss, R = b.R, pl = this.player, [sx, sy] = R.sh(a);
      if (!AIMS[a]) {                                  // кадры по углу: наружу-вниз … base … поперёк груди, чтобы рука шла по дуге без перескоков
        const side = a === 'uL' ? -1 : 1;
        AIMS[a] = AIM[a].filter(k => window.ROACH_F.fr[k]).map(k => { const [tx, ty] = R.tipOf(k, a); return [k, Math.atan2(ty - sy, side * (tx - sx))]; })
          .sort((p, q) => (p[1] >= 1.57) - (q[1] >= 1.57) || q[1] - p[1]).map(p => p[0]);   // наружу (вниз..вверх), base, затем поперёк груди
      }
      const order = AIMS[a].filter(k => R.ok(k));
      if (!order.length) return;
      // лучший кадр — тот, у которого луч из дула (по стволу: плечо -> дуло) проходит ближе всего к Валере
      let bi = 0, bd = 1e9; order.forEach((k, i) => { const d = this.missBy(k, a); if (d < bd) { bd = d; bi = i; } });
      if (s.ai == null) s.ai = Math.max(0, order.indexOf('base'));
      if (s.t - (s.step || -1) >= step && s.ai !== bi) { s.step = s.t; s.ai += Math.sign(bi - s.ai); }
      R.set(order[s.ai]); s.aimed = s.ai === bi;
    },
    // насколько луч из дула кадра k промахивается мимо Валеры (px); цель сзади дула — большой штраф
    missBy(k, a) {
      const R = this.boss.R, pl = this.player, [sx, sy] = R.sh(a), [tx, ty] = R.tipOf(k, a);
      let dx = tx - sx, dy = ty - sy; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const vx = pl.x - tx, vy = pl.y - 46 - ty, along = vx * dx + vy * dy;
      return along < 8 ? 200 + Math.hypot(vx, vy) : Math.abs(vx * dy - vy * dx);
    },
    gunMiss() { const R = this.boss.R; return Math.min(...AIM.uL.filter(k => R.ok(k)).map(k => this.missBy(k, 'uL'))); },
    fireGun() {
      const b = this.boss, R = b.R, pl = this.player, [tx, ty] = R.tip('uL'), [sx, sy] = R.sh('uL');
      // дробь летит туда, куда смотрит ствол в кадре (плечо -> дуло), к Валере доворачиваем не больше ~15°
      const bar = Math.atan2(ty - sy, tx - sx), want = Math.atan2(pl.y - 46 - ty, pl.x - tx);
      let dd = want - bar; dd = Math.atan2(Math.sin(dd), Math.cos(dd));
      const base = bar + Math.max(-0.26, Math.min(0.26, dd));
      for (let i = 0; i < 5; i++) { const a = base + (i - 2) * 0.09 + U.rand(-0.03, 0.03), sp = U.rand(380, 430); this.pellets.push({ x: tx, y: ty, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0 }); }
      this.pops.push({ x: tx, y: ty, t: 0, life: 0.14, img: 'shot_0', w: 46, rot: base });   // вспышка с россыпью дроби
      FX.burst(tx, ty, 12, { colors: ['#fff6a0', '#ffb030', '#ff6020'], speed: 160, life: 0.25, grav: 0 });
      for (let i = 0; i < 6; i++) FX.spawn({ x: tx, y: ty, vx: U.rand(-30, 30), vy: U.rand(-60, -20), grav: -20, life: 0.8, color: U.choice(['#9a968c', '#c8c4ba']), size: 3 });
      R.pop = 1; G.shake(4, 0.2); Sound.play('shot'); Sound.play('boom');
    },
    updateBoss(dt, pl) {
      const b = this.boss, R = b.R, s = b.st; s.t += dt; const u = s.t;
      const once = k => { if (s[k]) return false; s[k] = 1; return true; };
      const stop = () => this.bossState('idle', 0.4);
      R.sq *= Math.pow(0.02, dt);
      switch (s.name) {
        case 'idle': case 'laugh': case 'anger':
          if (s.name === 'laugh' && b.faceT <= 0) b.setFace('lau', 0.3);
          if (s.name === 'anger' && b.faceT <= 0) b.setFace('ang', 0.3);
          R.set(b.idleKey(b.R.t));
          break;
        case 'gun':                                    // обрез: целится, щелчок, два выстрела
          if (b.lost.uL) { stop(); break; }
          if (!(s.hold > u)) this.aim('uL', s, 0.12);
          if (u > 0.5 && once('ck')) { Sound.play('clank'); const [tx, ty] = R.tip('uL'); FX.burst(tx, ty, 3, { colors: ['#fff'], speed: 40, life: 0.2, grav: 0 }); }
          if (u > 0.85 && (s.aimed || u > 1.4) && once('f1')) { this.fireGun(); s.hold = u + 0.2; s.f1t = u; s.dur = Math.max(s.dur, u + 1.35); }
          if (s.f1t && u > s.f1t + 0.75 && (s.aimed || u > s.f1t + 1.0) && once('f2')) { this.fireGun(); s.hold = u + 0.5; }
          break;
        case 'spray': {                                // дихлофос: целится и пускает облако, ведёт струю за Валерой
          if (b.lost.uR) { stop(); break; }
          this.aim('uR', s, u < 0.7 ? 0.12 : 0.2);
          if (u > 0.7 && u < 1.95) {
            if (once('snd')) Sound.play('steam');
            s.em = (s.em || 0) - dt;
            if (s.em <= 0) {
              s.em = 0.07; const [tx, ty] = R.tip('uR'), [sx, sy] = R.sh('uR');
              const a0 = Math.atan2(ty - sy, tx - sx), a1 = Math.atan2(pl.y - 46 - ty, pl.x - tx), d = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0));
              const a = a0 + U.clamp(d, -0.6, 0.6) + U.rand(-0.15, 0.15), sp = U.rand(130, 170);
              this.mist.push({ x: tx, y: ty, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, life: 1.3, hit: false });
            }
          }
          break;
        }
        case 'paper': {                                // газета: три удара по полу (замах ppU — удар pp2/pp3)
          if (b.lost.lL) { stop(); break; }
          const i = Math.min(2, Math.floor(u / 0.66)), w = u - i * 0.66;
          if (w < 0.34 || u > 1.98) R.set('ppU2');
          else {
            if (!s['k' + i]) {                         // удар туда, где ближе к Валере (слева, у ног или справа)
              let bk = 'pp2', bd = 1e9;
              for (const k of PAPER) if (R.ok(k)) { const d = Math.abs(R.tipOf(k, 'lL')[0] - pl.x); if (d < bd) { bd = d; bk = k; } }
              s['k' + i] = bk;
            }
            R.set(s['k' + i]);
            if (once('h' + i)) {
              const [tx] = R.tip('lL');
              G.shake(5, 0.2); Sound.play('hit'); Sound.play('stomp'); FX.dust(tx, L3.AG, 8);
              FX.burst(tx, L3.AG - 8, 6, { colors: ['#e8e0c8', '#b8b0a0'], speed: 90, life: 0.35 });
              if (Math.abs(pl.x - tx) < 40 && pl.y > L3.AG - 120 && pl.hurt(10, tx, this.world)) G.say(pl, 'Ай! Газетой по каске!', 1);
            }
          }
          break;
        }
        case 'smoke':                                  // затяжка — кольца
          if (b.lost.lR) { stop(); break; }
          R.set(u < 0.45 ? 'smD' : u < 0.9 ? 'smD2' : u < 1.15 ? 'smD' : 'smB');
          if (u > 0.5 && once('drag')) { Sound.play('steam'); const [mx, my] = b.mouth; FX.burst(mx + 14, my, 5, { colors: ['#ff8030', '#ffd060'], speed: 30, life: 0.35, grav: 0 }); }
          for (const [k, tt] of [['r0', 1.3], ['r1', 1.55], ['r2', 1.8]]) if (u > tt && once(k)) this.blowRing();
          break;
        case 'stomp': case 'stomp2': {                 // топот: замах ногой (stU) и удар (stD); без нижних лап — мультяшное сжатие
          const hits = s.name === 'stomp2' ? [0.55, 1.65] : [0.55];
          const up = hits.some(h => u > h - 0.55 && u < h), fr = R.ok('stU') && R.ok('stD');
          if (fr) R.set(up ? 'stU' : 'stD');
          else { R.set(b.idleKey(R.t)); if (up) R.sq = Math.max(R.sq, 0.07); }
          hits.forEach((h, i) => { if (u > h && once('s' + i)) { this.stompHit(); if (!fr) R.sq = -0.12; } });
          break;
        }
        case 'acid': case 'fan':                       // кислота изо рта (только без рук)
          R.set(u < 0.7 ? 'acC' : ((u * 9 | 0) % 2 ? 'acS2' : 'acS'));
          if (u > 0.75 && once('fire')) this.spitAcid(s.name === 'fan' ? 5 : 3);
          break;
      }
      b.vuln = s.name === 'laugh' || s.name === 'idle' || u > s.dur * 0.75;
      if (s.t >= s.dur) this.nextAttack();
    },
    stompHit() {
      const b = this.boss, pl = this.player;
      G.shake(10, 0.45); Sound.play('stomp'); Sound.play('boom');
      for (const [fx] of b.feet()) FX.dust(fx, L3.AG, 12);
      for (let i = 0; i < 10; i++) FX.spawn({ x: U.rand(20, L3.AVW - 20), y: 0, vx: 0, vy: U.rand(40, 120), grav: 500, life: 1.2, color: U.choice(['#d8d0c0', '#a8a090']), size: 2 });
      const sp = 200 + b.lostN * 15, [[lx], [rx]] = b.feet();
      this.waves.push({ x: lx - 10, dir: -1, sp, hit: false }, { x: rx + 10, dir: 1, sp, hit: false });
      if (pl && !pl.dead && pl.onGround && pl.x > lx - 30 && pl.x < rx + 30) { pl.hurt(8, L3.BCX, this.world); pl.vy = -300; }
    },
    blowRing() {
      const b = this.boss, [mx, my] = b.ringPt, pl = this.player, dir = pl && pl.x < mx ? -1 : 1;
      this.rings.push({ x: mx + dir * 8, y: my + 4, vx: dir * 90, vy: 20, t: 0, life: 10, r: 11 });
      Sound.play('steam');
    },
    spitAcid(n) {
      const b = this.boss, pl = this.player, wd = this.world, [mx, my] = b.mouth;
      Sound.play('splash');
      for (let i = 0; i < n; i++) {
        const off = n === 5 ? (i - 2) * 75 : (i - 1) * 65 + U.rand(-10, 10);
        const tx = U.clamp(pl.x + off, 10, L3.AVW - 10), T = 0.85 + i * 0.07;
        const g = new L3.Glob('acid', mx, my, (tx - mx) / T, (L3.AG - 10 - my - 0.5 * 900 * T * T) / T); g.dmg = 5; wd.globs.push(g);
      }
      FX.burst(mx, my, 6, { colors: ['#8ce040', '#c8ff60'], speed: 80, life: 0.3 });
    },
    drop(kind, x) { const p = new Game.Pickup(kind, x == null ? U.rand(30, L3.AVW - 30) : U.clamp(x, 20, L3.AVW - 20), 0); p.falling = true; this.world.pickups.push(p); },
    hitBoss(hb, dmg, atk) {
      const b = this.boss;
      if (!this.fighting || !b.R) return false;
      const k = b.vuln ? 1.3 : 1;
      for (const a of ARMS) if (!b.lost[a]) for (const p of b.armPts(a)) if (U.overlap(hb, { x: p[0] - 18, y: p[1] - 18, w: 36, h: 36 })) {
        if (atk && atk.hit.has(b)) return true; if (atk) atk.hit.add(b);
        this.damageArm(a, dmg * k * 0.55, p); return true;   // лапы крепче: раньше отлетали за 10 с
      }
      const head = U.overlap(hb, b.headBox), body = !head && U.overlap(hb, b.bodyBox);
      if (!head && !body) return false;
      if (atk && atk.hit.has(b)) return true; if (atk) atk.hit.add(b);
      const armor = b.R.allLost ? 1.5 : 0.25;            // пока есть лапы — панцирь держит
      if (armor < 1 && Math.random() < 0.3) FX.popText(hb.x + hb.w / 2, hb.y - 6, 'ПАНЦИРЬ!', '#e8c090');
      this.damageBody(dmg * k * armor * (head ? 1.4 : 1), hb.x + hb.w / 2, hb.y + hb.h / 2);
      return true;
    },
    damageArm(a, dmg, p) {
      const b = this.boss;
      b.armHp[a] -= dmg; b.R.flash = 0.1; Sound.play('hit'); this.world.addScore(30 * dmg);
      FX.burst(p[0], p[1], 3, { colors: ['#8ce040', '#c8ff60'], speed: 70, life: 0.3 });
      if (b.armHp[a] <= 0) this.loseArm(a, true);
    },
    loseArm(a, shot) {
      const b = this.boss, R = b.R, side = a[1] === 'L' ? -1 : 1;
      if (b.lost[a]) return;
      const [sx, sy] = R.sh(a), [wx, wy] = R.tip(a);
      b.lost[a] = true; b.armHp[a] = 0;
      Sound.play('squeak'); G.shake(5, 0.3);
      for (let i = 0; i < 16; i++) FX.spawn({ x: (sx + wx) / 2 + U.rand(-20, 20), y: (sy + wy) / 2 + U.rand(-20, 20), vx: U.rand(-90, 90), vy: U.rand(-120, 20), grav: -30, life: 0.6, color: U.choice(['#e8e4dc', '#bdb8ae', '#fff']), size: 4 });
      if (!shot) return;
      this.drop('bread', sx - side * 30); this.drop('pelmeni3', sx + side * 40); this.drop('chalkbox', sx);
      const n = b.lostN;
      if (n === 4) {
        this.bossState('anger', 1.6); b.setFace('ang', 1.6);
        G.say(b, 'Ах так?! Получай кислотой!!!', 1.8, { shout: true });
        this.hint = 'Лап больше нет! Бей в голову и уворачивайся от кислоты!'; this.hintT = 6;
      } else {
        this.bossState('idle', 0.9); b.setFace('pai', 1.4);
        G.say(b, n === 2 ? 'Думаешь, всё? Ещё две есть!' : U.choice(ARMLINES), 2, { shout: true });
      }
    },
    damageBody(dmg, x, y) {
      const b = this.boss;
      b.hp -= dmg; b.R.flash = 0.08; if (b.st.name === 'idle') b.setFace('pai', 0.4); Sound.play('hit'); this.world.addScore(40 * dmg);
      FX.burst(x, y, 4, { colors: ['#8ce040', '#c8ff60'], speed: 90, life: 0.4 });
      this.dmgAcc += dmg;
      while (this.dmgAcc >= b.hpMax * 0.06) { this.dmgAcc -= b.hpMax * 0.06; this.drop(this.dropN++ % 2 ? 'chalkbox' : U.choice(['bread', 'pelmeni3'])); }
      if (b.hp <= 0) { b.hp = 0; this.bossDown(); }
    },
    bossDown() {
      const pl = this.player, b = this.boss;
      this.fighting = false; pl.controls = false; pl.vx = 0; this.world.globs = []; this.rings = []; this.waves = []; this.pellets = []; this.mist = []; this.pops = []; this.hint = null; this.hintT = 0;
      for (const a of ARMS) if (!b.lost[a]) this.loseArm(a, false);
      this.world.addScore(9000); this.level.stats.kills++; Music.stop(); Sound.play('squeak'); G.shake(6, 0.5);
      this.dying = 0; b.st = { name: 'dead', t: 0, dur: 99 }; b.setFace('sca', 99); b.R.set('fSca');
      G.say(b, 'Не-е-ет! Мой трон!..', 1.6, { shout: true });
    },
    updateRings(dt, pl) {
      const wd = this.world, b = this.boss;
      for (const r of this.rings) {
        r.t += dt;
        if (pl && !pl.dead) {
          const tx = pl.x - r.x, ty = pl.y - 46 - r.y, d = Math.hypot(tx, ty) || 1, sp = 54 + (b.phase - 1) * 8;
          const k = Math.min(1, dt * 1.1); r.vx += (tx / d * sp - r.vx) * k; r.vy += (ty / d * sp - r.vy) * k;
        }
        r.x += r.vx * dt; r.y += r.vy * dt; r.y = Math.min(r.y, L3.AG - 10);
        r.r = Math.min(15, 11 + r.t * 2);
        if (r.t > r.life) r.dead = true;
        else if (near(pl, r.x, r.y, r.r * 0.8)) { r.dead = true; if (pl.hurt(5, r.x, wd) && Math.random() < 0.5) G.say(pl, U.choice(['Кха-кха!', 'Фу, «Прима»!']), 1); }
      }
      for (const r of this.rings) if (r.dead) this.ringPop(r);
      this.rings = this.rings.filter(r => !r.dead);
      for (const p of this.pops) p.t += dt;
      this.pops = this.pops.filter(p => p.t < p.life);
      for (const w of this.waves) {
        w.x += w.dir * w.sp * dt;
        if (Math.random() < dt * 50) FX.spawn({ x: w.x + U.rand(-5, 5), y: L3.AG - 2, vx: w.dir * U.rand(10, 50), vy: U.rand(-140, -50), grav: 500, life: 0.4, color: U.choice(['#d8d0c0', '#a8a090', '#8a8070']), size: 2 });
        if (!w.hit && pl && !pl.dead && pl.onGround && Math.abs(pl.x - w.x) < 13) { w.hit = true; if (pl.hurt(6, w.x - w.dir * 20, wd)) pl.vy = -280; }
      }
      this.waves = this.waves.filter(w => w.x > -20 && w.x < L3.AVW + 20);
      // дробь
      for (const p of this.pellets) {
        p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.y > L3.AG - 2) { p.dead = true; FX.dust(p.x, L3.AG, 2); this.pops.push({ x: p.x, y: L3.AG - 4, t: 0, life: 0.2, img: 'shot_3', w: 14 }); }
        else if (p.t > 1.8 || p.x < -10 || p.x > L3.AVW + 10) p.dead = true;
        else if (near(pl, p.x, p.y, 3)) { p.dead = true; this.pops.push({ x: p.x, y: p.y, t: 0, life: 0.2, img: 'shot_3', w: 16 }); if (pl.hurt(5, p.x - p.vx * 0.05, wd) && Math.random() < 0.4) G.say(pl, 'Ай! Дробью!', 1); }
      }
      this.pellets = this.pellets.filter(p => !p.dead);
      // облако дихлофоса
      for (const m of this.mist) {
        m.t += dt; m.x += m.vx * dt; m.y += m.vy * dt; m.vx *= Math.pow(0.35, dt); m.vy = m.vy * Math.pow(0.35, dt) + 12 * dt;
        if (m.y > L3.AG - 8) { m.y = L3.AG - 8; m.vy = 0; }
        if (m.t > m.life) m.dead = true;
        else if (!m.hit && near(pl, m.x, m.y, 10 + m.t * 16)) { m.hit = true; if (pl.hurt(4, m.x, wd) && Math.random() < 0.3) G.say(pl, U.choice(['Кха! Я не таракан!', 'Фу, дихлофос!']), 1); }
      }
      this.mist = this.mist.filter(m => !m.dead);
    },
    update(dt) {
      const wd = this.world, pl = this.player, b = this.boss, R = b.R;
      this.t += dt; wd.t += dt; if (this.fighting) this.level.stats.time += dt;
      if (b.faceT > 0) b.faceT -= dt;
      if (pl) { pl.update(dt, wd); pl.x = U.clamp(pl.x, 10, L3.AVW - 10); }
      if (this.pending) { this.pending.t -= dt; if (this.pending.t <= 0) { const f = this.pending.fn; this.pending = null; f(); } }
      const sp = this.fighting ? 1 + b.lostN * 0.07 : 1;
      if (this.fighting && pl && !pl.dead) this.updateBoss(dt * sp, pl);
      else if (this.fighting && pl && pl.dead) { b.setFace('lau', 1); R.set(b.idleKey(R.t)); }
      else if (this.dying == null && b.st.name !== 'dead') R.set(b.idleKey(R.t));
      R.update(dt * sp); R.place(L3.BCX, Y0 + this.sinkK * 190); b.flash = R.flash;
      for (const s of this.splats) { s.t += dt; s.vy += 900 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.vr * dt; if (s.y > L3.AG - 6) { s.y = L3.AG - 6; s.vy = 0; s.vx *= 0.8; s.vr = 0; } }
      this.splats = this.splats.filter(s => s.t < 3);
      if (this.rings) this.updateRings(dt, pl);
      if (this.fighting && pl) {
        b.tauntT -= dt;
        if (b.tauntT <= 0 && !pl.dead && b.st.name === 'idle') { b.tauntT = U.rand(9, 13); b.setFace('ang', 1.8); G.say(b, U.choice(TAUNTS), 2.2); }
        if (pl.onGround && !pl.dead) {
          const a = this.acid.find(a => pl.x > a.x1 + 4 && pl.x < a.x2 - 4);
          if (a) { this.acidT = (this.acidT || 0) - dt; if (this.acidT <= 0) { this.acidT = 0.5; if (pl.hurt(6, pl.x - pl.facing * 10, wd)) pl.vy = -380; } }
        }
        this.dropT -= dt;
        if (this.dropT <= 0) { this.dropT = U.rand(5, 7); const low = pl.ammo3.chalk < 6; this.drop(low ? 'chalkbox' : U.choice(['chalkbox', 'chalkbox', 'bread', 'pelmeni3']), low ? pl.x + U.rand(-60, 60) : null); }
        if (pl.dead && pl.deadT > 1.6 && !this.resetting) { this.resetting = true; this.level.stats.deaths++; this.pending = { t: 0.4, fn: () => { this.resetting = false; this.level.restartBoss(); } }; }
      }
      for (const a of this.acid) a.temp -= dt;
      this.acid = this.acid.filter(a => a.temp > 0);
      // поражение: таракан проваливается в унитаз
      if (this.dying != null) {
        this.dying += dt;
        if (this.dying > 1.1) {
          if (!this.sinkSnd) { this.sinkSnd = true; Sound.play('splash'); }
          if (!this.flushing) this.sinkK = Math.min(0.5, (this.dying - 1.1) / 4);   // 2 с на кадры s1-s4
          if (this.sinkK < 0.5 && Math.random() < dt * 40) FX.spawn({ x: L3.BCX + U.rand(-40, 40), y: L3.AG - 98, vx: U.rand(-90, 90), vy: U.rand(-220, -80), grav: 600, life: 0.6, color: U.choice(['#bfe8ff', '#ffffff', '#8cc8f0']), size: 2 });
          if (this.sinkK >= 0.5 && !this.doneSink) { this.doneSink = true; this.pending = { t: 0.6, fn: () => this.level.bossDefeated() }; }
        }
      }
      for (const g of wd.globs) g.update(dt, wd, pl, L3.AG);
      // газ Валеры (C): облако живёт 3.5 с и раз в 0.4 с бьёт таракана, если накрывает руку/тело
      for (const cl of wd.clouds) {
        cl.t += dt;
        if (Math.random() < dt * 16) FX.spawn({ x: cl.x + U.rand(-cl.r, cl.r) * 0.7, y: cl.y + U.rand(-24, 24), vx: U.rand(-10, 10), vy: -8, grav: -4, life: 1.2, color: U.choice(['#8ab83a', '#a8c848', '#6a9a2a']), size: 6, type: 'puff' });
        cl.dmgT = (cl.dmgT || 0) - dt;
        if (cl.dmgT <= 0) { cl.dmgT = 0.4; this.hitBoss({ x: cl.x - cl.r, y: cl.y - 60, w: cl.r * 2, h: 110 }, 2); }
      }
      wd.clouds = wd.clouds.filter(cl => cl.t < cl.life);
      wd.globs = wd.globs.filter(g => !g.dead);
      for (const p of wd.projs) {
        p.update(dt, wd); if (p.dead) continue;
        const r = this.rings && this.rings.find(r => U.overlap(p.box, { x: r.x - r.r, y: r.y - r.r, w: r.r * 2, h: r.r * 2 }));
        if (r) { r.dead = true; p.dead = true; p.poof(); continue; }
        if (this.hitBoss(p.box, p.dmg)) { p.dead = true; p.poof(); }
      }
      wd.projs = wd.projs.filter(p => !p.dead);
      if (pl) for (const p of wd.pickups) p.update(dt, wd, pl);
      wd.pickups = wd.pickups.filter(p => !p.dead);
      for (const a of this.actors) a.update(dt);
      if (this.hintT > 0) { this.hintT -= dt; this.hintA = Math.min(1, this.hintA + dt * 4); } else this.hintA = Math.max(0, this.hintA - dt * 3);
    },
    // кадры финала (tools/p3b/build_sink.py): s1-s4 проваливается и застревает, s5-s8 Валера смывает; лап нет
    sinkFrame() {
      if (!window.L3SINK) return null;
      const I = L3.SINK_IMG || (L3.SINK_IMG = {}); if (!I._ld) { I._ld = 1; for (const k in L3SINK) G.loadImage('assets/l3/sink/' + k + '.png').then(im => { if (im) I[k] = im; }); }
      if (this.dying == null || this.dying <= 1.1) return null;
      const K = this.sinkK || 0;
      const k = !this.flushing ? (K < 0.12 ? 's1' : K < 0.26 ? 's2' : K < 0.42 ? 's3' : 's4') : (K < 0.66 ? 's5' : K < 0.8 ? 's6' : K < 0.94 ? 's7' : 's8');
      return I[k] ? k : null;
    },
    drawSink(c, k) { const r = L3SINK[k], tr = !this.flushing && k !== 's4' ? Math.sin(G.t * 40) * 1.2 : 0; c.drawImage(L3.SINK_IMG[k], r[0] + tr, r[1], r[2], r[3]); },
    drawRoach(c) {
      const b = this.boss, R = b.R, K = this.sinkK;
      const tf = Spr.frame('parts5', 0), th = (tf ? tf[3] / 2 : 210) * L3.TS, rimY = L3.AG - th * 0.43;
      if (K <= 0) { R.draw(c, L3.BCX, Y0); return; }
      c.save(); c.beginPath(); c.rect(0, 0, L3.AVW, rimY + 6); c.clip();
      c.translate(L3.BCX, rimY); c.rotate(this.spin || 0); c.scale(1 - 0.3 * K, 1); c.translate(-L3.BCX, -rimY);
      R.draw(c, L3.BCX, Y0 + K * 190);
      c.restore();
      if (tf) { const k = 0.5 * L3.TS, sy = tf[3] * 0.56; c.drawImage(Spr.sheets.parts5.img, tf[0], tf[1] + sy, tf[2], tf[3] - sy, L3.BCX - tf[4] * k, L3.AG - (tf[3] - sy) * k, tf[2] * k, (tf[3] - sy) * k); }
    },
    ringPop(r) { this.pops.push({ x: r.x, y: r.y, t: 0, life: 0.35, img: 'ring_3', w: r.r * 2.6 }); },
    // картинка Flow по центру (x,y), ширина w; арт дроби смотрит влево — поворот на угол полёта + PI
    drawImg(c, n, x, y, w, rot, a) {
      const im = this.boss.R.I[n]; if (!im) return false;
      const h = w * im.height / im.width;
      c.save(); c.globalAlpha = a == null ? 1 : a; c.translate(x, y); if (rot) c.rotate(rot); c.drawImage(im, -w / 2, -h / 2, w, h); c.restore();
      return true;
    },
    drawRings(c) {
      // дым-кольца (Flow): дышат между кадрами 0/1, растут к кадру 2, лопаются кадром 3
      for (const r of this.rings || []) {
        const a = Math.max(0, Math.min(1, r.life - r.t)) * 0.95, w = Math.sin(G.t * 6 + r.x) * 0.1, fr = r.t < 0.25 ? 0 : r.t > r.life - 1 ? 2 : 1;
        c.save(); c.translate(r.x, r.y); c.scale(1 + w, 1 - w);
        this.drawImg(c, 'ring_' + fr, 0, 0, r.r * 2.6, 0, a);
        c.restore();
      }
      // облако дихлофоса — те же облачка, что у пука Валеры (лист gas, ряд 2 — бело-голубой)
      for (const m of this.mist || []) {
        if (m.fr == null) { m.fr = U.randi(0, 3); m.ph = Math.random() * 6; }
        const k = m.t / m.life, r = 14 + m.t * 30;   // крупные клубы (было 5+11t — мелко)
        c.save(); c.globalAlpha = Math.min(1, (1 - k) * 2) * 0.8;
        Spr.drawC(c, 'gas', 8 + m.fr, m.x, m.y + Math.sin(G.t * 2 + m.ph) * 2, Math.sin(G.t + m.ph) * 0.2, r / 40);
        c.restore();
      }
      // дробь (Flow): дробина со следом, повёрнута по полёту
      for (const p of this.pellets || []) this.drawImg(c, 'shot_2', p.x, p.y, 15, Math.atan2(p.vy, p.vx) + Math.PI);
      for (const p of this.pops || []) {
        const k = p.t / p.life;
        this.drawImg(c, p.img, p.x, p.y, p.w * (1 + k * 0.3), p.rot != null ? p.rot + Math.PI : 0, 1 - k * k);
      }
    },
    draw(c) {
      const wd = this.world, b = this.boss;
      c.fillStyle = '#12100e'; c.fillRect(0, 0, W, H);
      c.save(); c.imageSmoothingEnabled = false;
      if (L3.img.boss2_bg) c.drawImage(L3.img.boss2_bg, 0, 0, L3.AVW, L3.AVH);
      Spr.drawC(c, 'poster', 0, 168, 176, -0.04, 1);
      const sk = this.sinkFrame();   // финал: покадровый провал/смыв (кадры Flow вместе с унитазом)
      if (!sk) Spr.draw(c, 'parts5', 0, L3.BCX, L3.AG, 1, { scale: L3.TS });
      c.imageSmoothingEnabled = true; if (sk) this.drawSink(c, sk); else this.drawRoach(c); c.imageSmoothingEnabled = false;
      for (const s of this.splats) Spr.drawC(c, 'parts5', 7, s.x, s.y, s.rot, 0.6);
      for (const a of this.acid) {
        const fr = a.temp < 1.2 ? 5 : Math.floor(G.t * 6 + a.x1) % 4;
        L3.drawPuddle(c, (a.x1 + a.x2) / 2, L3.AG, a.x2 - a.x1, fr, Math.min(1, a.temp));
      }
      this.drawRings(c);
      for (const p of wd.pickups) p.draw(c, 0, 0);
      for (const a of this.actors) a.draw(c, 0, 0);
      if (this.player) this.player.draw(c, 0, 0);
      for (const cl of wd.clouds) L3.drawCloud(c, cl, 0, 0);
      for (const g of wd.globs) g.draw(c, 0);
      for (const p of wd.projs) p.draw(c, 0);
      FX.draw(c);
      G.drawBubbles(c, 0, 0);
      if (this.fighting && b.phase === 3) { const hb = b.headBox; if ((G.t * 4 | 0) % 2) G.text('ГОЛОВА!', hb.x + hb.w / 2, hb.y - 12, { align: 'center', color: '#ffd84a', outline: true }); }
      c.restore();
      if (this.player && this.fighting) {
        L3.drawHUD(c, this.player, wd);
        // шкала босса: одна полоса — всё здоровье (руки + тело); белый «хвост» показывает только что снятое
        const arms = ['uL', 'uR', 'lL', 'lR'], tot = 4 * b.armMax + b.hpMax;
        const v = Math.max(0, (arms.reduce((s, a) => s + (b.lost[a] ? 0 : Math.max(0, b.armHp[a])), 0) + Math.max(0, b.hp)) / tot);
        this.hbG = this.hbG == null || this.hbG < v ? v : Math.max(v, this.hbG - 0.25 * (G.dt || 1 / 60));
        const bw = 300, bx = (W - bw) / 2 | 0, by = H - 24, iw = bw - 6;
        const hit = (b.R && b.R.flash > 0) || 0;
        Art.R(c, bx - 2, by - 2, bw + 4, 18, '#1a0c06'); Art.R(c, bx - 1, by - 1, bw + 2, 16, '#c8a040'); Art.R(c, bx + 1, by + 1, bw - 2, 12, '#1a0c06');
        Art.R(c, bx + 3, by + 3, iw, 8, '#3a0c0c');
        Art.R(c, bx + 3, by + 3, Math.round(iw * this.hbG), 8, '#f4e6c8');
        const fw = Math.round(iw * v), low = v < 0.25 && (G.t * 4 | 0) % 2;
        Art.R(c, bx + 3, by + 3, fw, 8, hit ? '#ffffff' : low ? '#ff6a2a' : '#c41e18'); if (!hit) Art.R(c, bx + 3, by + 3, fw, 3, low ? '#ffb070' : '#ff5a3a');
        G.text('ТАРАКАНИЙ КОРОЛЬ', W / 2, by - 15, { align: 'center', color: '#ffd870', outline: true });
      }
      if (this.hint) Game.drawHint(c, this.hint, this.hintA, H - 96);
    },
  });
})();
