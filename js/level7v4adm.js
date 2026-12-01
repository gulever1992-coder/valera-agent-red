'use strict';
// ============ Ур.7 v4: ЗАВОДОУПРАВЛЕНИЕ v5 — здание в разрезе (карта F) по наброску владельца 3.bmp ============
// Вся графика из Flow (стиль finestyle), сборка tools/l7v5_adm.py:
//   afN.png — полоса этажа (комнаты разной площади, каждая — отдельный кадр Flow; лифтовой холл на каждом этаже — одна шахта);
//   afN_open.png — та же полоса с открытыми дверями запертых комнат (спортзал 46, кабинет директора 13);
//   assets/l7v4/pa/*.png — спрайты (размеры — js/l7v4_adm_props.js): шкаф-укрытие, предметы переднего плана, вода, ключ-карты, спящий на стуле, детали мини-игр.
// Структура (как в наброске): между этажами ездим на ЛИФТЕ (и по лестницам у торцов), на каждом этаже — своя ключ-карта;
// все 4 карты открывают спец-лифт в главный зал. По этажам ходит ГЛАВАРЬ спецназа — его не вырубить, только прятаться.
//   4: клетка A | умывальная | пост охраны (спящий, КРАСНАЯ карта, щиток камер) | фотолаборатория | спортзал | [синяя дверь] лифт | радиоузел | архив (вход через окно)
//   3: клетка A | бойлерная (ВОДОПРОВОД) | медпункт | комната отдыха (спящий) | столовая (двое спина к спине, ЗЕЛЁНАЯ карта) | лифт | бильярдная | клетка B
//   2: клетка C | галерея (лазеры, СИНЯЯ карта) | касса | бухгалтерия (собака) | серверная (охранник, пульт лазеров) | лифт | класс (на доске мелом — КОД СЕЙФА) | клетка B
//   1: клетка C | приёмная | музей | гардероб | [красная дверь] кабинет директора (сейф: код -> ЗОЛОТАЯ карта -> ГЛАВАРЬ, бой) [красная дверь] | лифт | вахта (спящий) | холл спец-лифта в зал
// Порядок: синяя (эт.2) -> синяя дверь (эт.4) -> красная (эт.4) -> по лестнице A в бойлерную -> потоп -> зелёная (эт.3) -> код на доске в классе (эт.2) -> красная дверь (эт.1) -> сейф -> золотая -> бой с главарём -> спец-лифт.
(function () {
  const V4 = G.V4, W = 640, H = 360;
  const load0 = V4.load;
  V4.load = async function () {
    await load0();
    const f = { mgp: 'mgp.jpg', mgk: 'mgk.jpg', mgs: 'mgs.jpg', hall: 'afhall.jpg', liftp: 'liftp.jpg', aboss: 'aboss.jpg' };   // hall — фон финального зала (старый ключ был затёрт фоном цеха)
    for (let i = 1; i <= 4; i++) { f['af' + i] = 'af' + i + '.png'; f['liftd' + i] = 'liftd' + i + '.png'; f['liftc' + i] = 'liftc' + i + '.png'; } f.af1o = 'af1_open.png'; f.af4o = 'af4_open.png';
    for (const n in (window.V4_APROPS || {})) f['pa_' + n] = 'pa/' + n + '.png';
    await Promise.all(Object.entries(f).map(async ([k, n]) => { try { V4.img[k] = await G.loadImage('assets/l7v4/' + n); } catch (e) {} }));
  };
  // главаря не вырубить со спины
  const td0 = V4.Run.prototype.tryTakedown;
  V4.Run.prototype.tryTakedown = function (pl) { const gs = this.guards, ch = gs.find(g => g.chief);
    if (ch && Math.abs(pl.x - ch.x) < 58 && Math.abs(pl.y - ch.y) < 44) { if (!(this.chiefSayT > 0)) { this.chiefSayT = 3; G.say(pl, 'Этого не вырубить. Бронежилет до ушей. Прятаться!', 1.8); } return false; }
    this.guards = gs.filter(g => !g.chief && !g.noKO); try { return td0.call(this, pl); } finally { const rest = this.guards; this.guards = gs.filter(g => g.chief || g.noKO || rest.includes(g)); } };

  const CARDS = [['b', 'СИНЯЯ', '#58b8ff'], ['r', 'КРАСНАЯ', '#ff5a48'], ['g', 'ЗЕЛЁНАЯ', '#58e078'], ['y', 'ЗОЛОТАЯ', '#ffd84a']];
  V4.MAPS.F = function (run) {
    const G0 = V4.GY, PITCH = 190, TOP = 176, LOWB = 14, NF = 4, T = [0, 1, 2, 3].map(i => G0 - i * PITCH), I = () => V4.img, PS = window.V4_APROPS || {}, PC = window.V4_PROPS || {};
    const LAY = window.V4_LAYF, ROW = LAY.rows, SEG = LAY.segs;
    const cell = n => { for (let f = 0; f < NF; f++) { const i = SEG[f].indexOf(n); if (i >= 0) return { f, q: ROW[f][i] }; } };
    const X = (n, k) => { const c = cell(n); return c.q[0] + (k || 0) * c.q[1]; }, Y = n => T[cell(n).f], CEIL = n => Y(n) - TOP + cell(n).q[3];   // x в комнате n (доля ширины), её пол и потолок
    const D = { w: LAY.w, X, T, vertical: true, topY: Math.round(T[NF - 1] - TOP - 4), dark: 0.03, suspK: 0.85, minX: 16, maxX: LAY.w - 16 };
    const floorOf = y => { for (let i = NF - 1; i > 0; i--) if (y < T[i] + 6) return i; return 0; };
    const has = (r, c) => !!r.flags['card_' + c], ncards = r => CARDS.filter(c => has(r, c[0])).length;
    // ---------- лестницы: высота ступени под ногой — по профилю красной дорожки кадра (LAY.wells) ----------
    const SW = LAY.wellw || 212, ST = [];
    for (let f = 0; f < NF - 1; f++) SEG[f].forEach((s, i) => { if (typeof s === 'string' && s[1] === '0') ST.push({ f, k: s[0], x0: ROW[f][i][0], dir: LAY.flip[s[0]] ? -1 : 1, P: LAY.wells[s[0]] }); });
    const SX = (s, lx) => s.dir > 0 ? s.x0 + lx : s.x0 + SW - lx, LXof = (s, x) => s.dir > 0 ? x - s.x0 : s.x0 + SW - x;
    // путь по лестнице — ломаная из опорных точек кадра: подножие -> верх нижнего марша (передний край площадки) -> начало верхнего марша (задний край площадки) -> верхний этаж.
    // WFIX — поправки критика по кадрам клеток: глубина площадки и точные концы маршей (лог. px)
    const WFIX = { A: { u0: 125, dB: 14 }, B: { u0: 126, dB: 6 }, C: { ltop: 129, dF: -10 } };
    const WP = s => { const P = s.P, q = WFIX[s.k] || {}; return { foot: P.foot, ltop: q.ltop || P.ltop, u0: q.u0 || P.u0, utop: P.utop, hF: P.land + (q.dF || 0), hB: P.land + (q.dB || 0) }; };
    const FOOT = s => s.P.foot - 8, TOPX = s => s.P.utop - 8;
    const climb = (r, s, up) => { const pl = r.player, w = WP(s), y0 = T[s.f], pt = (lx, h) => ({ x: SX(s, lx), y: y0 - h });
      const path = [pt(FOOT(s), 0), pt(w.foot, 0), pt(w.ltop, w.hF), pt(w.u0, w.hB), pt(w.utop, 190), pt(TOPX(s), 190)];
      pl.crouch = false; pl.auto = { i: 0, sp: 60, stair: s, up, path: up ? path : path.reverse(), done: () => { pl.setAnim('stand'); pl.y = up ? T[s.f + 1] : T[s.f]; } }; };
    D.voidAt = (x, y) => ST.some(s => { const lx = LXof(s, x); return lx > 0 && lx < SW && ((Math.abs(y - T[s.f + 1]) < 8 && lx > s.P.utop - 4) || (Math.abs(y - T[s.f]) < 8 && lx > FOOT(s) + 6) || (y < T[s.f] - 8 && y > T[s.f + 1] + 8)); });
    D.plats = [1, 2, 3].map(i => ({ x: 0, y: T[i], w: LAY.w, h: 20, oneway: false }));
    // ---------- ключевые точки ----------
    const LOB = [11, 21, 31, 41], LX = LAY.xc, START = X(44, 0.42), SWB = X(43, 0.19), PIPEP = X(32, 0.5), VALVE = X(33, 0.7), BOARD = X(26, 0.49), RADIO = X(48, 0.3), LPAN = X(24, 0.5), LZ = [X(22, 0.08), X(22, 0.62), X(22, 0.93)], SAFE = X(13, 0.86), HLIFT = X(14, 0.77);
    const DOORS = [{ id: 'b', f: 3, x: X(41, 0), from: 1 }, { id: 'r', f: 0, x: X(13, 1), from: 1 }, { id: 'r', f: 0, x: X(13, 0), from: -1 }];   // запертые двери: карта, этаж, x стены, с какой стороны подходим
    const SLEEP = [[X(43, 0.62), 3], [X(34, 0.74), 2], [X(16, 0.62), 0]];
    D.LX = LX; D.KEY = { WIN: X(44, 0.5), LOCKER: X(43, 0.335), SWB, PIPEP, VALVE, BOARD, RADIO, LPAN, SAFE, HLIFT, START };
    // ---------- предметы переднего плана (стоят на полу, за ними прячутся): [имя, x, этаж] ----------
    const PR = [['boxes', X(44, 0.22), 3], ['trolley', X(46, 0.5), 3], ['luggage', X(43, 0.92), 3], ['cooler', X(47, 0.85), 3], ['armchair', X(48, 0.78), 3], ['boxes', X(43, 0.5), 3], ['ficus', X(42, 0.5), 3],
      ['cooler', X(33, 0.1), 2], ['armchair', X(34, 0.14), 2], ['ficus', LX - 44, 2], ['luggage', X(35, 0.2), 2], ['boxes', X(36, 0.12), 2], ['globe', X(36, 0.9), 2], ['trolley', X(33, 0.42), 2], ['armchair', X(35, 0.75), 2], ['anchor', X(32, 0.85), 2],
      ['boxes', X(23, 0.9), 1], ['ficus', X(23, 0.3), 1], ['luggage', X(24, 0.12), 1], ['anchor', X(21, 0.12), 1], ['trolley', X(25, 0.85), 1], ['globe', X(26, 0.3), 1], ['boxes', X(23, 0.5), 1], ['cooler', X(24, 0.85), 1],
      ['anchor', X(12, 0.1), 0], ['trolley', X(12, 0.92), 0], ['globe', X(13, 0.12), 0], ['armchair', X(13, 0.45), 0], ['luggage', X(14, 0.14), 0], ['boxes', LX + 46, 0], ['anchor', X(17, 0.86), 0], ['ficus', X(16, 0.9), 0], ['cooler', X(15, 0.85), 0], ['ficus', X(17, 0.2), 0], ['boxes', X(12, 0.5), 0]].map(([n, x, f]) => ({ n, x, f, w: (PS[n] || [40, 40])[0], h: (PS[n] || [40, 40])[1] }));
    const BACK = 12, FRONT = 12, FSC = 1.1, pimg = n => I()['pa_' + n];
    const drawProp = (c, cx, p) => { const im = pimg(p.n); if (!im) return; const w = p.w * FSC, h = p.h * FSC, base = T[p.f] + FRONT, x = p.x - cx; if (x + w < -20 || x - w > W + 20) return;
      c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(x, base - 1, w * 0.52, 3.5, 0, 0, 6.3); c.fill(); c.drawImage(im, Math.round(x - w / 2), base - h, w, h); };
    // ---------- укрытия ----------
    D.hides = [{ x: X(15, 0.36), y: T[0], f: 0, a3: 'pic', fr: 0, label: 'в шубы' }];   // шкафов-укрытий на уровне нет (слишком громоздкие) — только шубы в гардеробе
    const drawHide = (c, cx, h) => { if (h.a3 !== 'cab') return; const im = pimg('acab' + h.fr), s = PS['acab' + h.fr]; if (im && s) c.drawImage(im, Math.round(h.x - (h.fr === 2 ? s[0] / 2 : PS.acab0[0] / 2) - cx), T[h.f] - BACK - s[1], s[0], s[1]); };
    // ---------- ключ-карты, награды, пасхалки (собранное не возвращается после поимки) ----------
    const got = r => r.level.got || (r.level.got = new Set());
    const KC = [{ c: 'b', x: X(22, 0.3), f: 1 }, { c: 'g', x: VALVE, f: 2 }];   // красная — в шкафчике охраны (отмычка), золотая — в сейфе (код)
    const LOCKER = X(43, 0.335);
    D.KC = KC;
    const COLL = [
      { id: 'akef', n: 'kefir', x: X(33, 0.4), f: 2, say: 'Кефир из буфета начальства. Жирность — как у их премий.' }, { id: 'acan', n: 'can', x: X(12, 0.78), f: 0, say: 'Тушёнка в приёмной. Взятка натурой.' },
      { id: 'aroll', n: 'roll', x: X(42, 0.72), f: 3, say: 'Туалетка за три рубля! И здесь она. Улика номер два.' },
      { id: 'amed', n: 'kefir', x: X(35, 0.45), f: 2, say: 'Кефир в медпункте. Лечит всё, кроме начальства.' }, { id: 'acan2', n: 'can', x: X(36, 0.7), f: 2, say: 'Тушёнка на бильярде. Играли на интерес.' },
    ];
    const take = (r, p) => { const pl = r.player, st = r.level.stats; got(r).add(p.id); Sound.play('coin');
      if (p.n === 'badge') { st.secrets++; r.world.addScore(1000); FX.popText(p.x, T[p.f] - 70, 'ЗНАЧОК «УДАРНИК» +1000', '#ffd84a'); }
      else if (p.n === 'roll') { st.eggs = (st.eggs || 0) + 1; r.world.addScore(500); FX.popText(p.x, T[p.f] - 70, 'ПАСХАЛКА +500', '#ffd84a'); G.say(pl, p.say, 2); }
      else { pl.heal(30); st.food++; G.say(pl, p.say, 1.8); } };
    const save = r => { r.cp = { id: 'F', x: START, face: -1 }; r.saved = { flags: Object.assign({}, r.flags, { fAt: 3 }), ko: new Set(r.ko), score: r.level.score, got: new Set(r.level.got || []), sec: r.level.stats.secrets, eggs: r.level.stats.eggs }; };   // прогресс сохраняется, но после поимки Валера снова начинает у окна архива (эт.4)
    const giveCard = (r, c, x, y) => { const q = CARDS.find(q => q[0] === c); r.flags['card_' + c] = 1; save(r); Sound.play('coin'); r.world.addScore(500); FX.popText(x, y - 80, q[1] + ' КАРТА  ' + ncards(r) + '/4', q[2]);
      if (!r.flags.chief) { r.flags.chief = 1; save(r); r.level.playOnMap(function* () { yield 0.5; Sound.play('warn'); G.say({ x: r.player.x, y: r.player.y - 150, headH: 0, voice: 120 }, 'РАЦИЯ: «Говорит Главный. В здании посторонний. Иду искать лично.»', 3.4, { shout: true }); yield 2.6; G.say(r.player, 'Главарь спецназа... Этого со спины не возьмёшь. Услышу шаги — прячусь.', 3.2); yield 1.6; }); } };
    const egg = (id, x, f, txt) => ({ x, y: T[f], r: 14, label: 'осмотреть', quiet: true, act: r => { if (!got(r).has(id)) { got(r).add(id); r.level.stats.eggs = (r.level.stats.eggs || 0) + 1; r.world.addScore(200); FX.popText(x, T[f] - 96, 'ПАСХАЛКА +200', '#ffd84a'); Sound.play('coin'); } G.say(r.player, txt, 2.8); } });
    const EGGS = [egg('asam', X(33, 0.2), 2, 'Самовар. Пока цех мёрзнет — тут чаи гоняют.'), egg('atv', X(34, 0.62), 2, 'По телевизору — помехи. Как и в отчётах заводоуправления.'),
      egg('aabac', X(23, 0.62), 1, 'Счёты. На них и насчитали туалетку по три рубля.'), egg('aship', X(13, 0.6), 0, 'Модель корабля. Единственное, что тут достроили в срок.'), egg('agym', X(46, 0.72), 3, 'Спортзал начальства. Качают тут в основном бюджет.'),
      egg('aphoto', X(47, 0.45), 3, 'Фотолаборатория. Проявляют компромат. В основном — друг на друга.'), egg('aeye', X(35, 0.22), 2, 'Таблица для зрения. Нижняя строка: «премии не будет».'), egg('abill', X(36, 0.5), 2, 'Бильярд. Шары катают — как и рабочих.'),
      egg('akassa', X(25, 0.5), 1, 'Касса. Окошко закрыто. Как всегда в день зарплаты.'), egg('amus', X(17, 0.5), 0, 'Музей трудовой славы. Слава есть, труда не видно.'), egg('akeys', X(16, 0.36), 0, 'Доска с ключами. От всего, кроме совести.')];
    const alive = (r, f, x0 = 0, x1 = 9999) => r.guards.some(g => !g.chief && g.alive && g.state !== 'stagger' && g.state !== 'sleep' && Math.abs(g.y - T[f]) < 5 && g.x > x0 && g.x < x1);
    // ---------- враги ----------
    D.guards = [
      { x: SLEEP[0][0], y: T[3], kind: 'sleep', facing: -1, range: 110, x1: SLEEP[0][0], x2: SLEEP[0][0] },                       // 4: спит на стуле у мониторов
      { x: X(46, 0.5), y: T[3], x1: X(47, 0.25), x2: X(46, 0.86), facing: 1, range: 115, sp: 30 },                         // 4: фотолаборатория — спортзал
      { x: SLEEP[1][0], y: T[2], kind: 'sleep', facing: -1, range: 110, x1: SLEEP[1][0], x2: SLEEP[1][0] },                       // 3: спит перед телевизором
      { x: SLEEP[2][0], y: T[0], kind: 'sleep', facing: -1, range: 100, x1: SLEEP[2][0], x2: SLEEP[2][0] },                       // 1: вахтёр спит на вахте
      { x: X(36, 0.5), y: T[2], x1: X(36, 0.16), x2: X(36, 0.84), facing: 1, range: 110, sp: 28 },                          // 3: бильярдная
      { x: X(26, 0.7), y: T[1], x1: X(26, 0.2), x2: X(26, 0.82), facing: -1, range: 110, sp: 26 },                         // 2: класс с доской
      { x: VALVE - 13, y: T[2], kind: 'post', facing: -1, range: 150, x1: VALVE - 13, x2: VALVE - 13 },                    // 3: двое спина к спине под трубой — не подойти ни с какой стороны
      { x: VALVE + 13, y: T[2], kind: 'post', facing: 1, range: 150, x1: VALVE + 13, x2: VALVE + 13 },
      { x: X(24, 0.4), y: T[1], x1: X(23, 0.66), x2: X(24, 0.86), facing: -1, range: 120, sp: 34 },                       // 2: серверная — бухгалтерия
      { x: X(13, 0.5), y: T[0], x1: X(13, 0.2), x2: X(13, 0.72), facing: 1, range: 115, sp: 30 },                         // 1: в запертом кабинете директора
      { x: X(12, 0.5), y: T[0], x1: X(12, 0.2), x2: X(17, 0.8), facing: 1, range: 115, sp: 32 },                          // 1: приёмная — музей
    ];
    D.dogs = [{ x: X(23, 0.3), y: T[1], x1: X(23, 0.08), x2: X(23, 0.56), range: 100, facing: -1 }, { x: X(14, 0.5), y: T[0], x1: X(14, 0.22), x2: X(14, 0.8), range: 90, facing: 1 }];
    const cam = (n, k, o) => Object.assign({ x: X(n, k), y: CEIL(n) + 12, floorY: Y(n), a0: 1.0, a1: 2.15, per: 6, range: 160, half: 0.2, group: 'camsOff' }, o);
    D.cams = [cam(42, 0.5, { per: 5, range: 140 }), cam(34, 0.3), cam(25, 0.5, { per: 7 }), cam(15, 0.5), cam(14, 0.45, { per: 5 }), cam(35, 0.5, { per: 8, range: 140 })];
    D.lasers = LZ.map(x => ({ x, y0: CEIL(22), y1: T[1] + 6, group: 'lasersOff', v5: 1 }));
    const glow = (c, x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
    const COLRGB = { b: '70,170,255', r: '255,70,50', g: '70,255,110', y: '255,210,70' };
    const strip = (r, n) => (n === 0 && r.flags.door_r && I().af1o) || (n === 3 && r.flags.door_b && I().af4o) || I()['af' + (n + 1)];
    D.bgFn = (c, cx, r) => {
      const Im = I();
      for (let n = 0; n < NF; n++) { const im = strip(r, n); if (im) c.drawImage(im, -cx, T[n] - TOP, LAY.w, PITCH); }
      { const ch = window.__l7chalk || (window.__l7chalk = Object.assign(new Image(), { src: 'assets/l7v4/chalk.png?v=' + G.VER }));   // код на доске: чистая доска (старые цифры стёрты) + цифры 0–9 мелом — арт Flow (tools/p7v4/build_chalk.py)
        if (ch.complete && ch.naturalWidth && r.code) { const y0 = T[1] - TOP, SW = 115 / 4; c.drawImage(ch, 0, 0, 128, 56, 2872 / 2 - cx, y0 + 81, 64, 28); let x = 2878;
          for (const d of r.code) { c.drawImage(ch, 128 + (+d) * 29, 0, 29, 56, x / 2 - cx, y0 + 81, 14.5, 28); x += SW; } } }
      c.fillStyle = '#05070a'; c.fillRect(0, T[0] + LOWB, W, 80); { const im = Im.af1, sx = 440, sw = 560; if (im) for (let k = 0; k < 4; k++) for (let x = -(cx % (sw / 2)); x < W; x += sw / 2) c.drawImage(im, sx, 2, sw, 24, x, T[0] + LOWB + k * 12, sw / 2, 12); }   // цоколь: тот же бетон, что в перекрытиях
      for (const h of D.hides) drawHide(c, cx, h);
      for (const p of COLL) if (!got(r).has(p.id) && p.hid == null) { const im = Im['pr_' + p.n], z = PC[p.n]; if (im && z) { const y = T[p.f] - 6 + Math.sin(G.t * 3 + p.x) * 1.5; c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(p.x - cx, T[p.f] - 5, z[0] * 0.5, 2.5, 0, 0, 6.3); c.fill(); c.drawImage(im, Math.round(p.x - z[0] / 2 - cx), y - z[1], z[0], z[1]); } }
      for (const k of KC) if (!has(r, k.c)) { const im = Im['pa_card_' + k.c], z = PS['card_' + k.c]; if (im && z) { const y = T[k.f] - 34 + Math.sin(G.t * 3 + k.x) * 2; c.drawImage(im, Math.round(k.x - z[0] / 2 - cx), y - z[1], z[0], z[1]); } }
      { const lf = r.lift; if (lf && lf.ph !== 3) { const f = lf.ph < 3 ? lf.from : lf.to, q = LAY.lift[f], Im2 = I(), cab = Im2['liftc' + (f + 1)], dr = Im2['liftd' + (f + 1)], x = q[0] - cx, y = T[f] - TOP + q[1], w = q[2], h = q[3], k = lf.k, pl = r.player;   // лифт: кабина, Валера в кабине, раздвижные створки
        if (cab) c.drawImage(cab, x, y, w, h); else { c.fillStyle = '#2a1a10'; c.fillRect(x, y, w, h); }
        if (lf.pk != null && r.hidePlayer) { const sc = 1 - 0.2 * lf.pk, px = pl.x - cx, py = T[f]; c.save(); c.translate(px, py - lf.pk * (TOP - q[1] - q[3] + 1)); c.scale(sc, sc); c.translate(-px, -py); pl.draw(c, cx, 0); c.restore(); }
        if (dr) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); const dw = dr.width / 2; c.drawImage(dr, 0, 0, dw, dr.height, x - k * w / 2, y, w / 2, h); c.drawImage(dr, dw, 0, dw, dr.height, x + w / 2 + k * w / 2, y, w / 2, h); c.restore(); } } }
      for (const g of r.guards) if (g.chair && g.state !== 'sleep') { const im = Im.pa_chair, z = PS.chair; if (im && z) c.drawImage(im, Math.round(g.home - z[0] / 2 - cx + 4), g.y - z[1] + 1, z[0], z[1]); }
      for (const x of (r.flags.chairs || [])) { const im = Im.pa_chair, z = PS.chair; if (im && z && !r.guards.some(g => g.chair && Math.abs(g.home - x[0]) < 2)) c.drawImage(im, Math.round(x[0] - z[0] / 2 - cx + 4), T[x[1]] - z[1] + 1, z[0], z[1]); }
      c.save(); c.globalCompositeOperation = 'lighter';   // живой свет: карты, телевизор, мониторы, пульт лазеров, замки дверей, лифты
      const p = 0.5 + 0.5 * Math.sin(G.t * 2.2), tv = 0.5 + 0.5 * Math.sin(G.t * 31) * Math.sin(G.t * 7.3);
      for (const k of KC) if (!has(r, k.c)) glow(c, k.x - cx, T[k.f] - 40, 20, COLRGB[k.c], 0.25 + 0.2 * p);
      glow(c, X(34, 0.62) - cx, T[2] - 48, 46, '170,200,230', 0.05 + 0.08 * tv); glow(c, X(43, 0.6) - cx, T[3] - 70, 60, '120,220,230', 0.05 + 0.04 * p);
      if (!r.flags.lasersOff) glow(c, LPAN - cx, T[1] - 62, 34, '255,40,30', 0.10 + 0.14 * (0.5 + 0.5 * Math.sin(G.t * 5))); else glow(c, LPAN - cx, T[1] - 62, 28, '60,255,90', 0.14);
      for (const d of DOORS) glow(c, d.x - d.from * 9 - cx, T[d.f] - 52, 9, r.flags['door_' + d.id] ? COLRGB.g : COLRGB[d.id], 0.55 + 0.3 * p);
      glow(c, HLIFT + 24 - cx, T[0] - 50, 12, ncards(r) >= 4 ? COLRGB.g : COLRGB.r, 0.3 + 0.2 * p);
      c.restore();
    };
    D.drawMid = (c, cx, r) => { for (const q of (D.runners || [])) Spr.drawAnim(c, 'cmd4', 'run', q.t, q.x - cx, T[2], q.dir, { alpha: q.a }); };
    D.drawFront = (c, cx, r) => {
      const cy = r.camY || 0, pl = r.player, col = I().pr_wall, z = PC.wall, Im = I();
      if (r.flags.flood) {   // прорванная труба над столовой: струя (2 кадра), брызги, лужа
        const k = Math.min(1, (r.floodT || 0) / 0.5), fr = (G.t * 9 | 0) % 2, im = Im['pa_jet' + fr], s = PS['jet' + fr], top = CEIL(33) + 4, hh = (T[2] + 6 - top) * k;
        const pd = Im.pa_puddle, ps = PS.puddle; if (pd && ps) { const w = ps[0] * 2.2 * k; c.globalAlpha = 0.85; c.drawImage(pd, VALVE - w / 2 - cx, T[2] + 2 - ps[1] * 0.5, w, ps[1] * 1.2); c.globalAlpha = 1; }
        if (im && s && hh > 4) { const s0 = im.height * 0.145, w = s[0] * (T[2] + 6 - top) / (s[1] * 0.855); c.globalAlpha = 0.92; c.drawImage(im, 0, s0, im.width, (im.height - s0) * k, Math.round(VALVE - w / 2 - cx), top, w, hh); c.globalAlpha = 1; }
      }
      const jamb = (n, x0, w, f) => f();   // простенки всегда поверх: Валера заходит в проём, гаснет за стеной и выходит из соседнего (pl.doorD -> level7v4run draw)
      { let dd = 99; if (!pl.depthK && !r.hidePlayer) for (let n = 0; n < NF; n++) if (Math.abs(pl.y - T[n]) < 60) for (let m = 2; m < ROW[n].length; m++) { const q = ROW[n][m - 1]; dd = Math.min(dd, Math.abs(pl.x - (q[0] + q[1]))); } pl.doorD = dd; }
      for (let n = 0; n < NF; n++) { const im = strip(r, n); if (im) for (const [x, w] of (LAY.occ[n] || [])) jamb(n, x, w, () => c.drawImage(im, x * 2, 0, w * 2, im.height, x - cx, T[n] - TOP, w, PITCH)); }   // простенки у проёмов — поверх персонажей
      if (col && z) for (let n = 0; n < NF; n++) for (let m = 1; m < ROW[n].length; m++) { const q = ROW[n][m - 1], x = q[0] + q[1]; jamb(n, x - z[0] / 2, z[0], () => c.drawImage(col, Math.round(x - z[0] / 2 - cx), T[n] - TOP, z[0], z[1])); }   // тонкие бетонные стены-перегородки в разрезе
      for (const p of PR) drawProp(c, cx, p);
      c.save(); c.globalCompositeOperation = 'lighter'; for (const d of DOORS) { const k = 0.6 + 0.3 * Math.sin(G.t * 4), col = r.flags['door_' + d.id] ? COLRGB.g : COLRGB[d.id]; glow(c, d.x + d.from * 5 - cx, T[d.f] - 50, 16, col, k); glow(c, d.x + d.from * 5 - cx, T[d.f] - 50, 5, col, 1); } c.restore();
      c.save(); c.translate(0, cy);
      if (r.storm.flash > 0.05) { c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(120,130,190,${0.05 * r.storm.flash})`; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; }
      if (!r.level.scene) for (const e of [...r.guards, ...r.dogs]) { if (e.alive === false || e.state === 'stagger' || e.state === 'sleep' || Math.abs(e.y - pl.y) > 40) continue; const ex = e.x - cx; if ((ex > -8 && ex < W + 8) || Math.abs(e.x - pl.x) > (e.chief ? 760 : 560)) continue;
        const x = ex < 0 ? 16 : W - 16, y = e.y - cy - 60 + Math.sin(G.t * 8) * 2, big = e.chief ? 1.5 : 1; c.fillStyle = e.chief ? '#ff9a18' : '#e02818'; c.beginPath(); c.moveTo(x, y - 11 * big); c.lineTo(x + 11 * big, y + 8 * big); c.lineTo(x - 11 * big, y + 8 * big); c.closePath(); c.fill(); G.text('!', x, y - 5, { align: 'center', size: 8, color: '#fff' }); }
      // ключ-карты: 4 гнезда в углу экрана
      for (let i = 0; i < 4; i++) { const q = CARDS[i], im = Im['pa_card_' + q[0]], x = W - 92 + i * 21, y = 46; c.fillStyle = 'rgba(8,10,14,0.7)'; c.fillRect(x - 1, y - 1, 19, 15); c.strokeStyle = has(r, q[0]) ? q[2] : 'rgba(255,255,255,0.22)'; c.lineWidth = 1; c.strokeRect(x - 0.5, y - 0.5, 18, 14);
        if (im) { c.globalAlpha = has(r, q[0]) ? 1 : 0.16; c.drawImage(im, x + 1, y + 1, 16, 12); c.globalAlpha = 1; } }
      c.restore();
    };
    // ---------- главарь спецназа: обходит этажи, приезжает на лифте; его не вырубить — прятаться ----------
    const WESTF = (r, f) => f === 3 && !r.flags.door_b ? X(41, 0) + 22 : f === 0 && !r.flags.door_r ? X(13, 1) + 22 : 236, EAST = f => f === 0 ? X(14, 1) - 28 : f === 3 ? X(44, 1) - 28 : X(f === 1 ? 26 : 36, 1) - 12;
    const chiefUpd = function (dt, r) {
      const pl = r.player, pf = floorOf(pl.y); this.animT += dt; if (this.mark > 0) this.mark -= dt;
      if (this.state === 'catch' || this.mode === 'scene') return;
      if (this.mode === 'ride') {   // в лифте: едет на следующий этаж (чаще — туда, где Валера)
        this.y = -5000; this.rideT -= dt;
        if (this.rideT <= 0) { let f = Math.random() < 0.8 ? pf : U.randi(0, 3); if (f === this.lastF && Math.random() < 0.7) f = (f + 1 + U.randi(0, 2)) % 4; if (this.forceF != null) { f = this.forceF; this.forceF = null; }
          if ((pf === f && Math.abs(pl.x - LX) < 250 && !(pl.seq && pl.seq.phase === 'hid')) || r.lift) { this.rideT = 1.5; return; }   // не выходит из лифта прямо на Валеру
          this.f = this.lastF = f; this.x = LX; this.y = T[f]; this.mode = 'out'; this.t = 0.7; this.facing = pl.x < LX ? -1 : 1; this.legs = [Math.random() < 0.5 ? -1 : 1]; this.legs.push(-this.legs[0]); this.anim = 'stand';
          if (pf === f) { Sound.play('bell'); G.say(this, U.choice(['Этаж ' + (f + 1) + '. Проверим.', 'Я знаю, что ты здесь, стропальщик.', 'Выходи. Всё равно найду.', 'Посторонний, я иду.']), 1.8); } }
        return;
      }
      if (this.mode === 'out') { this.t -= dt; this.anim = 'stand'; if (this.t <= 0) { this.mode = 'sweep'; this.facing = this.legs[0]; } return; }
      if (this.mode === 'look') { this.t -= dt; this.anim = this.t > 0.9 ? 'stand' : 'point'; if (this.t <= 0) { if (this.legs.length) { this.mode = 'sweep'; this.facing = this.legs[0]; } else { this.mode = 'back'; this.facing = Math.sign(LX - this.x) || 1; } } return; }
      const tx = this.mode === 'sweep' ? (this.legs[0] < 0 ? WESTF(r, this.f) : EAST(this.f)) : LX;
      this.anim = 'walk'; this.facing = Math.sign(tx - this.x) || this.facing; this.x = U.approach(this.x, tx, this.sp * dt);
      if (pf === this.f) { this.stepT -= dt; if (this.stepT <= 0) { this.stepT = 0.3; const d = Math.abs(pl.x - this.x); if (d < 520) { Sound.play('land'); if (d < 300) G.shake(0.6, 0.06); } } }
      if (Math.abs(this.x - tx) < 2) { if (this.mode === 'sweep') { this.legs.shift(); this.mode = 'look'; this.t = 0.8; } else { this.mode = 'ride'; this.rideT = U.rand(1.4, 2.6); if (pf === this.f) Sound.play('door'); } }
    };
    const BSC = 169 / 177, chiefDraw = function (c, cx, cy) { if (this.y < -1000) return; Spr.drawAnim(c, 'boss4', this.anim, this.animT, this.x - cx, this.y - cy, this.facing, { scale: BSC });   // ростом как рядовые (кадры boss4 выше кадров cmd4)
      if (this.see > 0.05 || this.mark > 0) G.text(this.see > 0.6 ? '!' : '?', this.x - cx, this.y - cy - 100, { align: 'center', size: 16, color: this.see > 0.6 ? '#ff4030' : '#ffd84a', outline: true }); };
    const addChief = r => { if (r.guards.some(g => g.chief)) return; const g = new L7.Guard({ x: LX, y: -5000, range: 190, sp: 98 });
      Object.assign(g, { chief: true, id: 'chief', cmd4: true, mode: 'ride', rideT: 3, stepT: 0, lastF: -1, headH: 92, voice: 110, update: chiefUpd, draw: chiefDraw, hear: () => {}, ko: () => {}, sees: function (run, pl) { return this.mode === 'out' || this.mode === 'ride' || this.mode === 'scene' || run.lift ? 0 : L7.Guard.prototype.sees.call(this, run, pl); } });
      r.guards.push(g); };
    D.addChief = addChief;
    const sleepDraw = function (c, cx, cy) { const Im = I();
      if (this.state === 'sleep') { const fr = (G.t * 0.5 + this.home) % 1 < 0.5 ? 0 : 1, im = Im['pa_sleep' + fr], z = PS['sleep' + fr]; if (im && z) c.drawImage(im, Math.round(this.x - z[0] / 2 - cx), this.y - cy - z[1] + 1, z[0], z[1]); return; }
      V4.drawGuard.call(this, c, cx, cy); };
    D.update = (dt, r) => {
      const pl = r.player, f = floorOf(pl.y), a = pl.auto;
      r.storm.update(dt, false); if (r.stairT > 0) r.stairT -= dt; if (r.chiefSayT > 0) r.chiefSayT -= dt; if (r.radioT > 0) r.radioT -= dt; if (r.flags.flood) r.floodT = (r.floodT || 0) + dt; liftUpd(dt, r);
      if (r.flags.chief && !r.flags.bossDone && !r.level.scene) addChief(r);
      if (!r.level.scene && !r.caught) {
        for (const p of COLL) if (!got(r).has(p.id) && (p.hid != null ? pl.seq && pl.seq.phase === 'hid' && pl.seq.h === r.hides[p.hid] : Math.abs(pl.x - p.x) < 18 && Math.abs(pl.y - T[p.f]) < 8)) take(r, p);
        for (const k of KC) if (!has(r, k.c) && Math.abs(pl.x - k.x) < 16 && Math.abs(pl.y - T[k.f]) < 8) giveCard(r, k.c, k.x, T[k.f]);
        if (!r.flags.note && f === 1 && Math.abs(pl.x - BOARD) < 30) { r.flags.note = 1; save(r); Sound.play('coin'); G.say(pl, 'На доске мелом — четыре цифры: ' + r.code + '. Похоже на чей-то код. Запомню.', 3.2); }
      }
      if (a && a.stair) r.stairT = 4;
      if (a && a.stair) pl.animT -= dt * 0.4;   // шаг на лестнице реже: ноги не проскальзывают
      else if (!r.level.scene) for (const s of ST) {   // шахта: сквозь лестницу не пройти, на верхнем этаже над шахтой пола нет
        const lx = LXof(s, pl.x); let lim = null;
        if (f === s.f && lx > FOOT(s) + 2) lim = FOOT(s) + 2; else if (f === s.f + 1 && lx > s.P.utop - 8) lim = s.P.utop - 8;
        if (lim != null) { pl.x = SX(s, lim); if (pl.vx * s.dir > 0) pl.vx = 0; }
      }
      for (const d of DOORS) if (!r.flags['door_' + d.id] && f === d.f) {   // запертая дверь: не пройти ни с какой стороны
        const px = r.prevX == null ? pl.x : r.prevX, side = Math.sign(px - d.x) || d.from; if ((pl.x - d.x) * side < 26) { pl.x = d.x + side * 26; if (pl.vx * side < 0) pl.vx = 0; } }
      r.prevX = pl.x;
      D.runners = (D.runners || []).filter(q => { q.t += dt; q.x += 150 * dt * q.dir; if (q.t > 1.6) q.a = Math.max(0, q.a - dt * 3); if (Math.random() < dt * 14) FX.burst(q.x - 8 * q.dir, T[2] - 4, 1, { angle: -Math.PI / 2, spread: 1.2, speed: 40, colors: ['#bfe6ff', '#8cc8f0'], grav: 300, life: 0.4, size: 2 }); return q.a > 0; });
      if (r.flags.flood && Math.random() < dt * 20) FX.burst(VALVE + U.rand(-20, 20), T[2] - 2, 1, { angle: -Math.PI / 2, spread: 1.4, speed: 60, colors: ['#dff4ff', '#9fd4f4', '#6fb0e0'], grav: 380, life: 0.45, size: 2 });
      if (!r.caught && pl.onGround && !pl.auto && !r.level.scene && f !== r.flags.fAt) {   // чекпоинт — каждый раз, когда пришли на другой этаж
        r.flags.fAt = f; save(r); FX.popText(pl.x, pl.y - 96, 'ЭТАЖ ' + (f + 1), '#8cf08c');
      }
    };
    D.onLoad = r => {
      const pl = r.player, wd = r.world, first = !r.flags.fIn, fl = r.flags.fAt == null ? 3 : r.flags.fAt;
      if (first) { r.level.stats.eggsTotal = (r.level.stats.eggsTotal || 0) + EGGS.length + 1; }
      for (const p of PR) r.covers.push({ x1: p.x - p.w * 0.45, x2: p.x + p.w * 0.45, y: T[p.f] });
      r.flags.chairs = SLEEP.map(s => [s[0], s[1]]); { const prev = r.code; do { r.code = Array.from({ length: 4 }, () => U.choice(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'])).join(''); } while (r.code === prev || /^(.)$/.test(r.code)); if (!r.flags.card_y) r.flags.note = 0; }   // новый код при каждой загрузке этажа (новое прохождение, поимка); цифры — те, что нарисованы мелом на доске r.lift = null; r.hidePlayer = false; r.camLock = false;   // код сейфа нарисован мелом на доске в классе (эт.2)
      for (const g of r.guards) if (g.kind === 'sleep') { g.chair = true; g.draw = sleepDraw; } else if (g.kind === 'post') { g.noKO = true; g.stT = 1e9; }   // пост «спина к спине»: не отворачиваются, со спины не взять
      if (r.flags.flood) { r.guards = r.guards.filter(g => !(g.kind === 'post')); r.floodT = 9; }
      r.drawMenu = function (c) { const m = this.menu, im = I().liftp; if (!m.lift || !im) return V4.Run.prototype.drawMenu.call(this, c);   // панель лифта — картинка из Flow, подсвечивается выбранная кнопка
        const k = 300 / im.height, pw = im.width * k, px = (W - pw) / 2, py = 30, BY = [133, 241, 351, 462]; c.fillStyle = 'rgba(0,0,0,0.62)'; c.fillRect(0, 0, W, H); c.drawImage(im, px, py, pw, 300);
        c.save(); c.globalCompositeOperation = 'lighter'; m.items.forEach((it, i) => { const x = px + 400 * k, y = py + BY[i] * k; if (i === m.sel) glow(c, x, y, 44, '255,170,50', 0.32 + 0.14 * Math.sin(G.t * 7)); else if (it.cur) glow(c, x, y, 26, '70,255,110', 0.35); }); c.restore();
        const it = m.items[m.sel]; G.text(it.cur ? 'ЭТАЖ ' + (it.n + 1) + ' — ВЫ ЗДЕСЬ' : 'ЭТАЖ ' + (it.n + 1), W / 2, 12, { align: 'center', size: 8, color: '#ffd84a' }); G.text(Game.fmtHint('{up}/{down}, {jump} — ехать, {throw} — выйти'), W / 2, H - 14, { align: 'center', size: 8, color: '#b8b0a0' }); };
      for (const cam of r.cams) cam.draw = function (c, cx, cy, rr) {
        const x = this.x - cx, y = this.y - cy, mid = (this.a0 + this.a1) / 2, left = Math.cos(mid) < 0, im = V4.img.tw_cam, off = this.group && rr.flags[this.group];
        if (!off) { const g = c.createRadialGradient(x, y, 4, x, y, this.range), col = this.see > 0.05 ? '255,60,40' : '150,255,235';
          g.addColorStop(0, `rgba(${col},0.34)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.arc(x, y, this.range, this.a - this.half, this.a + this.half); c.closePath(); c.fill(); }
        if (im) { const k = 0.2, sw = im.width, hy = 64, px = 66; c.save(); c.translate(x, y - 6); if (left) c.scale(-1, 1); c.drawImage(im, 0, hy, sw, im.height - hy, -18, -8 + hy * k, sw * k, (im.height - hy) * k);
          c.translate(-18 + px * k, -8 + hy * k); c.rotate((left ? -1 : 1) * (off ? 0.5 : (this.a - mid) * 0.8)); c.drawImage(im, 0, 0, sw, hy, -px * k, -hy * k, sw * k, hy * k); c.restore(); }
      };
      r.wallBetween = (x0, x1, y) => DOORS.some(d => !r.flags['door_' + d.id] && (y == null || Math.abs(y - T[d.f]) < 40) && d.x > Math.min(x0, x1) && d.x < Math.max(x0, x1));   // сквозь запертую дверь не видно
      pl.y = T[fl]; r.flags.fAt = fl; r.prevX = null;
      if (first) { r.flags.fIn = 1; pl.x = START; pl.facing = -1; r.cp = { id: 'F', x: START, face: -1 }; r.saved = { flags: Object.assign({}, r.flags), ko: new Set(r.ko), score: r.level.score, got: new Set(r.level.got || []), sec: r.level.stats.secrets, eggs: r.level.stats.eggs }; }
      wd.cam.y = U.clamp(pl.y - 236, D.topY, 0); wd.cam.x = U.clamp(pl.x - W / 2, 0, D.w - W);
    };
    // потоп: труба над постом лопается, оба убегают за сантехником (в разные стороны)
    const flood = r => { r.flags.flood = 1; save(r); r.floodT = 0; Sound.play('zap'); G.shake(3, 0.3); D.runners = [];
      for (const g of r.guards.filter(g => g.kind === 'post')) { r.ko.add(g.id); D.runners.push({ x: g.x, t: 0, a: 1, dir: g.homeF }); }
      r.guards = r.guards.filter(g => !(g.kind === 'post'));
      r.level.playOnMap(function* () { yield 0.5; G.say({ x: VALVE, y: T[2] - 20, headH: 100, voice: 170 }, 'ТВОЮ Ж!.. Стояк прорвало! Сантехника сюда!!!', 2.4, { shout: true }); yield 1.4; G.say(r.player, 'Зажурчало. Пост в столовой смыло — путь свободен.', 2.6); yield 1.2; }); };
    D.flood = flood;
    // ---------- лифт: створки расходятся, Валера заходит, камера едет по шахте на нужный этаж, створки открываются (без перезагрузки карты) ----------
    const ride = (r, to) => { if (r.level.scene || r.lift) return; const pl = r.player; pl.controls = false; pl.vx = 0; pl.crouch = false; pl.auto = null; r.lift = { ph: 0, t: 0, k: 0, from: floorOf(pl.y), to }; Sound.play('door'); };
    const liftUpd = (dt, r) => { const lf = r.lift; if (!lf) return; const pl = r.player, wd = r.world; lf.t += dt; pl.vx = 0; pl.controls = false;
      if (r.caught) { r.lift = null; r.hidePlayer = false; r.camLock = false; return; }
      const next = () => { lf.ph++; lf.t = 0; }, ease = k => k * k * (3 - 2 * k);
      const walk = () => { pl.setAnim('walk'); pl.animT += dt; };
      if (lf.ph === 0) { lf.k = Math.min(1, lf.t / 0.5); if (Math.abs(pl.x - LX) > 1) { pl.facing = Math.sign(LX - pl.x); pl.x = U.approach(pl.x, LX, 70 * dt); walk(); } else pl.setAnim('stand'); if (lf.t > 0.55 && Math.abs(pl.x - LX) <= 1) { r.hidePlayer = true; lf.pk = 0; next(); } }
      else if (lf.ph === 1) { pl.x = LX; lf.pk = Math.min(1, lf.t / 0.6); walk(); if (lf.t > 0.6) { pl.setAnim('stand'); pl.facing = 1; next(); } }   // заходит в кабину
      else if (lf.ph === 2) { lf.k = 1 - Math.min(1, lf.t / 0.45); r.susp = 0; if (lf.t > 0.5) { r.camLock = true; lf.y0 = wd.cam.y; lf.y1 = U.clamp(T[lf.to] - 236, D.topY, 0); lf.x0 = wd.cam.x; lf.dur = 0.5 + 0.55 * Math.abs(lf.to - lf.from); Sound.play('lever'); next(); } }
      else if (lf.ph === 3) { const k = ease(Math.min(1, lf.t / lf.dur)); wd.cam.y = lf.y0 + (lf.y1 - lf.y0) * k; wd.cam.x = lf.x0 + (U.clamp(LX - W / 2, 0, D.w - W) - lf.x0) * k; r.susp = 0;
        lf.hum = (lf.hum || 0) - dt; if (lf.hum <= 0) { lf.hum = 0.5; Sound.play('land'); }
        if (lf.t >= lf.dur) { pl.x = LX; pl.y = T[lf.to]; pl.vy = 0; pl.onGround = true; r.prevX = null; Sound.play('bell'); next(); } }
      else if (lf.ph === 4) { lf.k = Math.min(1, lf.t / 0.5); r.susp = 0; if (lf.t > 0.55) { r.camLock = false; next(); } }
      else if (lf.ph === 5) { lf.pk = 1 - Math.min(1, lf.t / 0.5); walk(); if (lf.t > 0.5) { r.hidePlayer = false; lf.pk = null; pl.setAnim('stand'); pl.controls = true; next(); } }   // выходит из кабины
      else { pl.controls = !r.level.scene && !r.menu && !r.mg; lf.k = 1 - Math.min(1, lf.t / 0.45); if (lf.t > 0.5) { r.lift = null; Sound.play('door'); } } };
    const liftMenu = r => { if (r.lift) return; const cur = floorOf(r.player.y); Sound.play('bell');
      r.openMenu('ЛИФТ', [3, 2, 1, 0].map(n => ({ label: 'Этаж ' + (n + 1) + (n === cur ? ' (вы здесь)' : ''), n, cur: n === cur })), it => { if (it.n !== cur) ride(r, it.n); }); r.menu.lift = true; r.menu.sel = 3 - cur; };
    const doorInt = d => ({ x: d.x + d.from * 24, y: T[d.f], r: 18, label: 'дверь', cond: r => !r.flags['door_' + d.id], act: r => { const q = CARDS.find(q => q[0] === d.id);
      if (!has(r, d.id)) { G.say(r.player, 'Заперто. Замок светится ' + (d.id === 'b' ? 'синим' : 'красным') + ' — нужна ' + q[1].toLowerCase() + ' карта.', 2.2); Sound.play('warn'); return; }
      r.flags['door_' + d.id] = 1; save(r); Sound.play('door'); Sound.play('lever'); FX.popText(d.x, T[d.f] - 100, 'ОТКРЫТО', q[2]); } });
    D.ints = [
      ...ST.map(s => ({ x: SX(s, FOOT(s)), y: T[s.f], r: 18, label: 'наверх', act: r => climb(r, s, true) })),
      ...ST.map(s => ({ x: SX(s, TOPX(s)), y: T[s.f + 1], r: 16, key: 'down', label: 'вниз', cond: r => !(r.stairT > 0), act: r => climb(r, s, false) })),
      ...LOB.map((n, f) => ({ x: LX, y: T[f], r: 22, label: 'лифт', cond: r => !r.lift, act: liftMenu })),
      ...DOORS.map(doorInt),
      { x: SWB, y: T[3], r: 20, label: 'щиток камер', cond: r => !r.flags.camsOff, act: r => { r.player.setAnim('panel4'); r.startMG('wires', ok => { if (ok) { r.flags.camsOff = 1; save(r); Sound.play('lever'); G.say(r.player, 'Камеры ослепли по всему зданию. Даже та, что в умывальной. Извращенцы.', 2.6); } }); } },
      { x: LOCKER, y: T[3], r: 16, label: 'шкафчик', cond: r => !has(r, 'r'), act: r => { r.player.setAnim('panel4'); r.startMG('pick', ok => { if (ok) { Sound.play('door'); giveCard(r, 'r', LOCKER, T[3]); G.say(r.player, 'Красная карта. А замок — тьфу, скрепкой открыл.', 2.4); } }); } },
      { x: PIPEP, y: T[2], r: 20, label: 'водопровод', cond: r => !r.flags.flood, act: r => { r.player.setAnim('panel4'); r.startMG('pipes', ok => { if (ok) flood(r); }); } },
      { x: LPAN, y: T[1], r: 22, label: 'пульт лазеров', cond: r => !r.flags.lasersOff && !alive(r, 1, X(24, 0), X(24, 1)), act: r => { r.player.setAnim('panel4'); r.startMG('lasers', ok => { if (ok) { r.flags.lasersOff = 1; save(r); Sound.play('zap'); G.say(r.player, 'Лазеры в галерее погасли. Сэкономил им электричество.', 2); } }); } },
      { x: RADIO, y: T[3], r: 20, label: 'радиоузел', cond: r => !!r.flags.chief && !r.flags.bossDone, act: r => { const ch = r.guards.find(g => g.chief), pf = floorOf(r.player.y);
        if (r.radioT > 0 || !ch) { G.say(r.player, 'Передатчик ещё греется. Лампы старые.', 1.8); return; } r.radioT = 30; const f = pf >= 2 ? 0 : 3; ch.forceF = f; if (ch.mode !== 'ride') { ch.mode = 'back'; } else ch.rideT = Math.min(ch.rideT, 1.5);
        Sound.play('warn'); G.say({ x: r.player.x, y: r.player.y - 150, headH: 0, voice: 170 }, 'ГРОМКАЯ СВЯЗЬ: «Главного просят срочно пройти на этаж ' + (f + 1) + '!»', 3, { shout: true }); G.say(r.player, 'Пусть побегает. Радио — великая сила.', 2.4); } },
      { x: SAFE, y: T[0], r: 20, label: 'сейф', cond: r => !has(r, 'y') && !alive(r, 0, X(13, 0), X(13, 1)), act: r => {
        if (!r.flags.note) G.say(r.player, 'Кодовый замок. Код где-то написан — начальство вечно забывает...', 2.2);
        r.player.setAnim('panel4'); r.startMG('code', ok => { if (ok) { Sound.play('door'); giveCard(r, 'y', SAFE, T[0]); r.level.playOnMap(bossCall(r)); } }); } },
      { x: HLIFT, y: T[0], r: 22, label: 'лифт в зал', act: r => { const n = ncards(r); if (n < 4) { G.say(r.player, 'Лифт в главный зал. Нужны все четыре ключ-карты — у меня ' + n + '.', 2.4); Sound.play('warn'); return; } if (!r.flags.bossDone) { r.level.playOnMap(bossCall(r)); return; } r.level.toHall(r); } },
      ...EGGS,
    ];
    // сейф открыт — главарь находит Валеру: катсцена и бой тут же, в кабинете директора (карта FB — тот же кабинет крупным планом)
    const say4 = (who, text, actor, auto = 2.4) => Scene.say(who, text, actor, { auto });
    const bossCall = r => function* () { const pl = r.player; addChief(r); const ch = r.guards.find(g => g.chief); r.camLock = false; pl.controls = false; pl.vx = 0;
      yield 0.9; G.say(pl, 'Золотая карта директора! Теперь — к лифту в главный зал.', 2.2); yield 1.6;
      Sound.play('door'); G.shake(3, 0.25); ch.mode = 'scene'; ch.see = 0; ch.x = pl.x < X(13, 0.5) ? X(13, 1) - 14 : X(13, 0) + 14; ch.y = T[0]; ch.f = 0; ch.facing = Math.sign(pl.x - ch.x) || 1; ch.anim = 'run'; pl.facing = -ch.facing; r.susp = 0;
      const tx = pl.x - ch.facing * 86; while (Math.abs(ch.x - tx) > 3) { ch.x = U.approach(ch.x, tx, 190 * (G.dt || 1 / 60)); ch.animT += G.dt || 1 / 60; yield 0.001; }
      ch.anim = 'point'; yield* say4('cmdr7', 'Вот ты где, Мистер Рэд. Весь завод из-за тебя на ушах.', ch, 2.6);
      yield* say4('valera', 'Главный... А я как раз закончил. Сейф у вас — одно название.', pl, 2.6);
      ch.anim = 'laugh'; yield* say4('cmdr7', 'Карту — на стол. Двери я запер. Отсюда выйдет один.', ch, 3.2);
      yield* say4('valera', 'Я стропальщик шестого разряда. Я и тебя застроплю!', pl, 2.4);
      ch.anim = 'taunt'; yield 0.5; r.flags.bossGo = 1; save(r); r.go('FB', 270, 'Кабинет директора', 1); };
    D.hints = [];
    return D;
  };

  // ---------- БОЙ С ГЛАВАРЁМ (карта FB, фон assets/l7v4/aboss.jpg): очень живучий, очень быстрый, почти не оглушается ----------
  const BSC = 169 / 177;   // ростом как рядовые спецназовцы
  // ИИ: уклоны с перезарядкой (отскок/пригнуться/кувырок за спину/прыжок), серии ударов с замахом, рывок, захват-бросок, очереди верх/низ,
  // стол: запрыгивает, бьёт сверху «прыжком-топом», спрыгивает, когда Валера лезет к нему. Стоящего на месте наказывает (граната/рывок/низкие пули).
  // Окна уязвимости (полоса жёлтая «БЕЙ!»): перезарядка, отдышка после серии, промах рывком/захватом/топом, приземление, кривляние, курица.
  const CH_V = ['reload', 'eat', 'dizzy', 'hurt', 'recover', 'tired'], CH_EV = ['idle', 'walk', 'guard', 'aim', 'run', 'land', 'taunt', 'gloat', 'shout'];   // вне окон удары по нему — x0.3
  const pick = (opts, last) => { let s = 0; const o2 = opts.map(o => [o[0] * (o[1] === last ? 0.45 : 1), o[1]]); for (const o of o2) s += o[0]; let r = Math.random() * s; for (const o of o2) if ((r -= o[0]) <= 0 && o[0] > 0) return o[1]; return (o2.find(o => o[0] > 0) || o2[0])[1]; };
  const C2 = i => ({ fr: [['chief2', i]], fps: 8 });   // лист chief2 (tools/build_bossposes.py): лицом вправо, как boss4a — без flip
  const addC2 = () => { const A = Spr.ANIM.boss4; if (A && !A.c2punch) Object.assign(A, { c2punch: C2(0), c2grab: C2(1), c2tired: C2(2), c2back: C2(3), c2stomp: C2(4), c2kneel: C2(5) }); };
  V4.Chief = class extends V4.Boss {
    constructor(x, run) { super(x, run); addC2(); this.hp = this.max = 90; this.table = { x1: 94, x2: 216, y: V4.GY - 31, solid: true }; this.row = 0; this.q = []; this.dcd = 0; this.ifr = 0; this.camp = 0; this.anc = 0; this.blocks = 0; this.blockT = 0; this.ate = 0; this.stats = { ev: 0, blk: 0, hits: 0, chip: 0, acts: {}, show: {} }; }
    get box() { return { x: this.x - 13, y: this.y - 78, w: 26, h: 78 }; }
    get vuln() { return CH_V.includes(this.state); }
    get ph() { return this.hp > this.max * 0.64 ? 1 : this.hp > this.max * 0.32 ? 2 : 3; }
    next() { this.set('idle'); this.t = 10; }   // сразу решить, что делать дальше
    flingPl(pl) { if (!(this.pun > 0) || pl.dead) return; this.pun = 0; pl.fling(this.x, 480, 420); Sound.play('boom'); G.say(this, U.choice(['Вон с участка!', 'Следующий!', 'Свободен!']), 1); }   // выпихнул с пятачка — сильный отброс
    tele(txt) { Sound.play('clank'); FX.burst(this.x + this.facing * 18, this.y - 62, 6, { colors: ['#fff', '#ff5a48', '#ffd84a'], speed: 70, life: 0.28, grav: 0 }); if (txt) FX.popText(this.x, this.y - 100, txt, '#ff5a48'); }
    leap(tx, vy, ty) { const h = (ty == null ? V4.GY : ty) - this.y, T = (-vy + Math.sqrt(vy * vy + 1800 * h)) / 900; this.air = true; this.vy = vy; this.vx = (U.clamp(tx, 36, W - 36) - this.x) / T; this.set('jump'); this.jumpShot = false; }
    act(a, pl) { const ph = this.ph, d = Math.abs(pl.x - this.x); this.last = a; this.stats.acts[a] = (this.stats.acts[a] || 0) + 1; this.face(pl);
      if ((a === 'aim' || a === 'aimLow' || a === 'aimHigh') && this.ammo <= 0) a = 'reload';
      switch (a) {
        case 'aim': case 'aimLow': case 'aimHigh': this.set('aim'); this.forceLow = a === 'aimLow' ? true : a === 'aimHigh' ? false : null;
          this.pLow = this.y < V4.GY - 1 && pl.y > V4.GY - 12 ? true : this.forceLow != null ? this.forceLow : pl.crouch ? true : pl.y < V4.GY - 12 ? false : Math.random() < 0.8; this.anim = this.pLow ? 'c2kneel' : 'aim'; Sound.play('clank'); break;   // стойка видна заранее: присел — пули низом (прыгай), стоя — верхом (пригнись)
        case 'reload': this.set('reload'); if (this.rlGo != null) { this.t = this.rlGo; this.rlGo = null; } G.say(this, U.choice(['Перезарядка!', 'Магазин пустой... Секунду!', 'Не подходи, я перезаряжаюсь!']), 1.2); Sound.play('clank'); break;
        case 'combo': this.set('combo', 'block'); this.cs = 0; this.cn = ph === 1 ? U.choice([1, 2]) : ph === 2 ? U.choice([2, 3, 3]) : U.choice([3, 4]); this.cHit = false; this.wu = [0.36, 0.3, 0.26][ph - 1]; this.tele(); break;
        case 'kickback': this.set('combo', 'block'); this.cs = 1; this.cn = 2; this.cHit = false; this.wu = 0.3; this.tele(); break;   // пинок с ходу — отбрасывает дальше кулака
        case 'gloat': this.set('gloat', 'laugh'); if (Math.random() < 0.5) G.say(this, U.choice(['Ха-ха-ха!', 'Получил, стропальщик?', 'Хо-хо! Больно?']), 0.8); break;   // хохочет — НЕ окно
        case 'shout': this.set('shout', 'point'); Sound.play('clank'); G.say(this, [['Ты! Да, ты! Сейчас узнаешь спецназ!', 'Мистер Рэд, ты мой!'], ['Всё, разозлил! Теперь по-взрослому!', 'Ах так?! Ну держись!'], ['Последний раунд! Пощады не будет!', 'Я тебя в бараний рог!']][this.ph - 1][Math.random() < 0.5 ? 0 : 1], 1.3); break;   // крик с пальцем: начало боя и смена фазы
        case 'jab': this.set('combo', 'block'); this.cs = 0; this.cn = 1; this.cHit = false; this.wu = 0.24; this.tele(); break;
        case 'dash': this.set('dash', 'prejump'); this.tele('!'); if (Math.random() < 0.3) G.say(this, U.choice(['Тара-а-ан!', 'С дороги!', 'Поберегись!']), 0.9); break;
        case 'grab': this.set('grab', 'c2grab'); this.tele('!'); break;
        case 'flank': this.set('flank', 'roll'); this.rollDir = Math.sign(pl.x - this.x) || 1; this.ifr = 0.6; this.cnt = true; break;
        case 'rollaway': if (Math.random() < 0.6) { const wh = Math.random() < 0.5; this.set('evade', wh ? 'cart' : 'c2back'); this.ev = wh ? 'wheel' : 'back'; this.evDir = Math.sign(this.x - pl.x) || 1; if ((this.evDir > 0 ? W - 30 - this.x : this.x - 30) < 60) this.evDir = -this.evDir; this.ifr = 0.5; this.evT = 0.45; this.esc = 1; break; }
          this.set('flank', 'roll'); this.rollDir = Math.sign(this.x - pl.x) || 1; if ((this.rollDir > 0 ? W - 30 - this.x : this.x - 30) < 50) this.rollDir = -this.rollDir; this.ifr = 0.6; this.cnt = false; break;
        case 'backshot': this.set('evade', 'c2back'); this.ev = 'back'; this.evDir = Math.sign(this.x - pl.x) || 1; this.ifr = 0.35; this.q.unshift('aim'); break;
        case 'walk': this.set('walk', 'walk'); break;
        case 'table': this.leap((this.table.x1 + this.table.x2) / 2, -400, this.table.y); this.anim = 'jump'; break;
        case 'leapOff': this.leap(pl.x < this.x ? Math.min(W - 60, this.x + 160) : Math.max(60, this.x - 160), -340); break;
        case 'stomp': this.set('stompw', 'prejump'); this.tele('!'); this.pvy = -330; break;
        case 'pounce': this.set('stompw', 'prejump'); this.tele('!'); this.pvy = -440; if (Math.random() < 0.3) G.say(this, U.choice(['Сверху!', 'Лови сапог!']), 0.8); break;   // прыжок с пола на голову
        case 'grenade': if (!this.smokes.length && !this.nades.length) this.set('grenade'); else this.act('aim', pl); break;
        case 'taunt': this.set('taunt'); G.say(this, U.choice(['Стропальщик? Ха! Я стропы на завтрак ем!', 'Ну давай, Мистер Рэд, удиви меня!', 'Я в армии пять лет в карри-роте служил!']), 1.6); break;
        case 'retreat': this.set('run'); break;
        case 'eat': this.set('eat'); this.eatN = (this.eatN || 0) + 1; G.say(this, U.choice(['Перерыв на обед. Курочка!', 'Без курицы — не бой. Ням.', 'Сейчас подкреплюсь — и продолжим.']), 1.4); break;
      } }
    think(run, pl) {
      this.face(pl); const d = Math.abs(pl.x - this.x), ph = this.ph, onT = this.y < V4.GY - 1, plT = pl.y < V4.GY - 12, L = this.last, free = !this.smokes.length && !this.nades.length;
      if (this.phSeen !== ph) { this.phSeen = ph; this.q.length = 0; return this.act('shout', pl); }
      if (this.gloat) { this.gloat = 0; return this.act('gloat', pl); }
      if (this.q.length) return this.act(this.q.shift(), pl);
      if (this.hp <= this.max / 2 && this.ate < 1 && (this.eatN || 0) < 2 && this.cool <= 0) { if (d < 170 && !this.re) { this.re = 1; return this.act('retreat', pl); } this.re = 0; return this.act('eat', pl); }   // доест — здоров полностью (один раз за бой)
      if (this.ammo <= 0) { if (d < 110 && !this.rr) { this.rr = 1; return this.act('rollaway', pl); } this.rr = 0; return this.act('reload', pl); }
      const uT = pl.x > this.table.x1 - 12 && pl.x < this.table.x2 + 12 && !plT;   // Валера под столом — сверху не достать
      if (this.zoneT > [3.4, 2.9, 2.4][ph - 1] && (this.punCD || 0) <= 0 && pl.onGround && !onT) {   // ПРАВИЛО ВЛАДЕЛЬЦА: топчется на пятачке ~5 м — подбегает и выпихивает
        this.zoneT = 0; this.punCD = [7, 6, 5][ph - 1]; this.pun = 3.5; G.say(this, U.choice(['Окопался? Выкурю!', 'Тут тебе не курилка!', 'Освободи место!']), 1.2);
        return this.act(d > 90 ? 'dash' : 'kickback', pl); }
      if (this.camp > 2.2 && pl.onGround) {   // стоит столбом — наказать
        if (Math.random() < 0.3) G.say(this, U.choice(['Стоишь? Ну стой!', 'Мишень неподвижная — красота!', 'Пустил корни, стропальщик?']), 1.1);
        return this.act(pick([[free ? 3 : 0, 'grenade'], [d > 90 && !onT ? 3 : 0, 'dash'], [d <= 90 && !onT ? 3 : 0, 'grab'], [d > 60 && !onT && !uT ? 2.5 : 0, 'pounce'], [uT ? 3 : 0, 'dash'], [pl.crouch ? 4 : 1.5, 'aimLow'], [pl.crouch ? 0 : 2, 'aimHigh'], [onT && ph >= 2 && !uT ? 2 : 0, 'stomp'], [onT && uT ? 4 : 0, 'leapOff']], L), pl); }
      let a;
      if (onT) a = pick([[plT && d < 130 ? 7 : 0, 'leapOff'], [2.5, 'aim'], [!plT && !uT ? (ph >= 2 ? 4 : 3) : 0, 'stomp'], [uT ? 3 : 0, 'leapOff'], [1.2, 'leapOff']], L);
      else if (plT) a = pick([[3, 'table'], [2.5, 'aimHigh'], [1, 'walk'], [free ? 1 : 0, 'grenade']], L);
      else if (d < 75) a = pick([[4, 'combo'], [pl.crouch ? 4 : 3, 'grab'], [2.5, 'backshot'], [ph >= 2 ? 1.5 : 0.5, 'flank']], L);
      else if (d < 190) a = pick([[3, 'dash'], [uT ? 0 : 7, 'pounce'], [3.5, 'grab'], [1.5, 'backshot'], [3.5, 'aimLow'], [2, 'walk'], [ph >= 2 ? 2.5 : 1, 'flank'], [2, 'aim'], [2, 'table'], [ph === 1 ? 1 : 0.3, 'taunt']], L);
      else a = pick([[3, 'aim'], [ph >= 2 ? 2.5 : 1.5, 'dash'], [uT ? 0 : 5.5, 'pounce'], [2, 'walk'], [free ? 1.5 : 0, 'grenade'], [2, 'table'], [ph === 1 ? 1 : 0.3, 'taunt']], L);
      this.act(a, pl); }
    evade(pl) { const ph = this.ph, away = Math.sign(this.x - pl.x) || 1, wall = (away > 0 ? W - 30 - this.x : this.x - 30) < 70, onT = this.y < V4.GY - 1;
      this.dcd = 1.5; this.ifr = 0.45; this.hitDone = false; this.stats.ev++; G.hitStop = 0.04;
      const v = pick([[wall ? 0 : 5, 'back'], [wall || onT ? 0 : 3, 'wheel'], [2, 'duck'], [wall ? 4 : 2, 'roll'], [onT ? 0 : 1.5, 'hop']]);
      if (Math.random() < 0.35) G.say(this, U.choice(['Мимо!', 'Матрица, детка!', 'Слишком медленно!', 'Хе-хе!', 'Не попал!']), 0.9);
      if (v === 'hop') { this.leap(pl.x - away * 60, -420); this.safeLand = 1; if (Math.random() < 0.85 + 0.05 * ph) this.q.unshift((this.tableT || 0) > 0.3 ? 'table' : Math.random() < 0.6 ? 'jab' : 'grab'); return; }   // перепрыгнул через Валеру — и сразу в спину
      if (v === 'roll') { this.set('flank', 'roll'); this.rollDir = -away; this.ifr = 0.6; this.cnt = Math.random() < 0.85 + 0.05 * ph; return; }
      if (Math.random() < 0.85 + 0.05 * ph) this.q.unshift((this.tableT || 0) > 0.3 && !onT ? 'table' : U.choice(['jab', 'pounce', 'dash']));   // уклонился — сразу контратака
      this.set('evade', v === 'back' ? 'c2back' : v === 'wheel' ? 'cart' : 'dodge'); this.ev = v; this.evDir = away; if (v === 'duck') this.ifr = 0.45; if (v === 'wheel') { this.ifr = 0.55; this.evT = 0.4; } }   // колесо — уходит колесом
    // выносливость: настоящая одышка (окно уязвимости) — только каждый 3-й промах/серия, иначе короткая передышка в стойке
    puff(dur, anim) { this.set('tired', anim || 'c2tired'); this.tT = dur; this.tHits = 0; this.tLeft = 0; }   // выдохся: окно, в которое можно успеть 3 удара
    update(dt, run) { const m0 = G.DMG_MULT; G.DMG_MULT = (m0 || 1.5) * 0.7; try { this.upd(dt, run); } finally { G.DMG_MULT = m0; } }   // атак у главаря много — каждая бьёт слабее
    upd(dt, run) { const pl = run.player, was = this.state, php0 = pl.hp;
      this.clk = (this.clk || 0) + dt; if (this.dcd > 0) this.dcd -= dt; if (this.dzCd > 0) this.dzCd -= dt; if (this.ifr > 0) this.ifr -= dt; if (this.blockT > 0) this.blockT -= dt; else this.blocks = 0;
      if (pl.hurtT > 0) this.kb = 1; else if (pl.onGround) this.kb = 0;   // отброс ударом — не считается движением
      if (this.kb || pl.dead) this.cx0 = pl.x;   // отброс ударом — не считается движением
      if (this.cx0 == null || Math.abs(pl.x - this.cx0) > 60) { this.cx0 = pl.x; this.camp = 0; } else this.camp += dt;   // стоит на пятачке ±60 px (мелкие шажки не спасают)
      if (this.zx == null || Math.abs(pl.x - this.zx) > 75 || Math.abs(pl.y - this.zy) > 90) { this.zx = pl.x; this.zy = pl.y; this.zoneT = 0; } else if (!pl.dead) this.zoneT = (this.zoneT || 0) + dt;   // топчется на пятачке ~150 px
      if (this.punCD > 0) this.punCD -= dt; if (this.pun > 0) this.pun -= dt;
      this.tableT = (pl.onGround && !pl.dead && pl.y < V4.GY - 20 && pl.x > this.table.x1 - 6 && pl.x < this.table.x2 + 6) ? (this.tableT || 0) + dt : 0;   // Валера сидит на столе
      if (this.tableT > 1.5 && ['idle', 'walk', 'guard', 'aim', 'taunt', 'gloat', 'land', 'reload', 'shout'].includes(this.state) && !this.air && this.y < V4.GY - 1 && Math.abs(this.y - pl.y) < 12) { this.tableT = 0; this.q.length = 0; this.stats.punHop = (this.stats.punHop || 0) + 1; this.face(pl); this.act('combo', pl); }   // сам на столе — сразу бьёт
      if (this.tableT > 1.5 && ['idle', 'walk', 'guard', 'aim', 'taunt', 'gloat', 'land', 'reload', 'shout'].includes(this.state) && this.y >= V4.GY - 1 && !this.air) { this.tableT = 0; this.q.length = 0; this.stats.punHop = (this.stats.punHop || 0) + 1;
        if (Math.random() < 0.5) G.say(this, U.choice(['Со стола слезай!', 'Думал, не достану?', 'Стол мой!']), 0.9);
        this.leap(Math.max(this.table.x1 + 10, Math.min(this.table.x2 - 10, pl.x)), -400, this.table.y); this.stomp = 1; this.q.push('combo'); }   // прыжок на стол с ударом
      if (this.state === 'escape') { this.row = 0; this.q.length = 0; this.rlKeep = null; this.dcd = 0; if (this.ammo < 5) this.ammo = 5;   // магазин вставил на ходу — сразу отвечает
        this.q.push(U.choice(this.ph >= 2 ? ['aim', 'dash', 'flank', 'grenade', 'walk'] : ['aim', 'dash', 'walk'])); if (Math.random() < 0.5) G.say(this, U.choice(['Не дождёшься!', 'Хватит с тебя!', 'Дважды — и хватит!']), 0.9);
        if (Math.abs(pl.x - this.x) < 70 && Math.abs(pl.y - this.y) < 40 && Math.random() < 0.3) { this.act('kickback', pl); this.ifr = 0.7; }   // отпихнул ногой и остался
        else if (this.y >= V4.GY - 1 && Math.abs(this.x - 155) < 260 && Math.abs(pl.x - 155) > 90 && Math.random() < 0.5) { this.leap(155, -400, this.table.y); this.safeLand = 1; } else if (Math.random() < 0.5) { this.set('evade', 'c2back'); this.ev = 'back'; this.evDir = Math.sign(this.x - pl.x) || 1; this.ifr = 0.5; this.esc = 1; } else this.act('rollaway', pl); }
      if (!this.vuln) this.row = 0;
      if (this.state === 'idle' && this.t > [0.36, 0.28, 0.2][this.ph - 1]) this.t = 10;   // паузы между действиями короче
      const k = this.vuln ? 1 : [1.15, 1.3, 1.45][this.ph - 1], sdt = dt * k;   // окна уязвимости — в обычном темпе
      super.update(sdt, run);
      const S = this.state, ph = this.ph, d = Math.abs(pl.x - this.x), dy = Math.abs(pl.y - this.y);
      if (was === 'aim' && S === 'shoot') { this.shots = Math.min(this.ammo, [3, 3, 4][ph - 1]); this.low = this.pLow != null ? this.pLow : Math.random() < 0.45; this.anim = this.low ? 'crouchShoot' : 'shoot';
        if (ph >= 3 && this.ammo - this.shots >= 2 && this.forceLow == null) this.q.push(this.low ? 'aimHigh' : 'aimLow'); else if (ph >= 2 && Math.random() < 0.35) this.q.push('dash'); }
      if (was === 'jump' && S === 'land' && this.stomp) { this.stomp = 0; G.shake(4, 0.2); FX.burst(this.x, this.y - 2, 10, { colors: ['#c8b8a0', '#fff'], speed: 140, grav: 300, life: 0.4 }); Sound.play('stomp');
        if (d < 36 && dy < 20) { pl.hurt(14, this.x, run.world); this.set('tired', 'c2stomp'); this.tT = 0.55; } else this.puff([2.2, 1.9, 1.6][ph - 1], 'c2stomp'); }
      if (was === 'hurt' && S === 'idle' && this.tLeft > 0) { this.set('tired', 'c2tired'); this.tT = this.tLeft; this.tLeft = 0; }   // удар не обрывает «выдохся»
      if (was === 'hurt' && S === 'reload' && this.rlKeep != null) { this.t = this.rlKeep; this.rlKeep = null; }
      if (was === 'reload' && S === 'idle') { this.ammo = 8; if (Math.random() < 0.6) this.q.push('aimLow'); }   // у главаря магазин побольше
      if (was === 'jump' && S === 'land' && this.safeLand) { this.safeLand = 0; this.next(); }   // уходил прыжком — приземлился и сразу в бой
      if (S === 'reload' && this.ph >= 2 && this.dcd <= 0 && this.t < 1.6 && d < 70 && dy < 40) { this.rlGo = this.t; this.dcd = 1.6; this.act('rollaway', pl); G.say(this, U.choice(['Не так быстро!', 'Я перезаряжусь в сторонке!']), 0.9); }   // подошёл к перезаряжающемуся — откатывается, досчитывает там
      if (was === 'eat' && S === 'idle') { this.hp = Math.max(this.hp, Math.round(this.max * 0.75)); this.ate++; Sound.play('coin'); FX.popText(this.x, this.y - 112, 'ГЛАВАРЬ ЗДОРОВ!', '#ff8a6a'); G.say(this, U.choice(['Как новенький!', 'Курица — сила!', 'Ну что, сначала?']), 1.2); }
      const a0 = pl.atk; if (a0 && !a0.seen && a0.t < 0.08 && d < 68 && dy < 40) { a0.seen = 1; if (this.dcd <= 0 && CH_EV.includes(this.state) && this.ifr <= 0 && !this.air && Math.random() < (this.state === 'combo' || this.q.length ? 0.15 : [0.82, 0.88, 0.94][ph - 1])) this.evade(pl); }   // видит замах — уходит заранее
      else if (this.dcd <= 0 && (this.state === 'idle' || this.state === 'walk') && d < 46 && dy < 30 && Math.random() < 0.04) { this.dcd = 0.8; this.act(pick([[2, 'kickback'], [1, 'backshot'], [1, 'grab']]), pl); }   // подошёл вплотную — отскок или захват
      const t = this.t;
      if (S === 'walk') { this.face(pl); const tx = pl.x - this.facing * 58; this.x = U.approach(this.x, tx, 115 * sdt); if (Math.abs(this.x - tx) < 6 || t > 1.2) { if (d < 80 && Math.random() < 0.6) this.act(pick([[2, 'jab'], [2, 'kickback'], [1.5, 'grab']]), pl); else this.next(); } }
      else if (S === 'combo') {
        if (!this.cHit) { this.anim = t < this.wu * 0.45 ? 'block' : 'c2punch'; if (t < this.wu * 0.6) this.face(pl);   // замах: стойка -> кулак вперёд, потом удар
          if (t >= this.wu) { this.cHit = true; this.t = 0; this.anim = this.cs % 2 ? 'kick' : 'punch'; this.animT = 0; this.x += this.facing * 12; Sound.play('swing');
            if (Math.abs(pl.x - this.x) < 58 && dy < 40 && Math.sign(pl.x - this.x) !== -this.facing) { if (pl.hurt(this.cs % 2 ? 13 : 10, this.x, run.world)) { G.shake(3, 0.12); if (this.cs % 2) { pl.vx = this.facing * 340; pl.vy = -280; } this.flingPl(pl); } } } }
        else if (t > 0.24) { this.cs++; this.cHit = false; this.t = 0; this.wu = 0.2; if (this.cs >= this.cn) this.puff([1.6, 1.4, 1.2][ph - 1]); else Sound.play('clank'); } }
      else if (S === 'recover') { if (t > this.rec * (this.camp > 2 ? 0.5 : 1)) this.set('idle'); }   // стоящему столбом окна короче
      else if (S === 'tired') { if (this.anim === 'c2stomp' && t > 0.4) this.anim = 'c2tired'; if (t > this.tT * (this.camp > 2 ? 0.5 : 1)) this.set('idle'); }
      else if (S === 'dash') { this.face(pl); if (t > (this.dWu || [0.5, 0.42, 0.36][ph - 1])) { this.dGrab = !this.dRam && Math.random() < 0.5; this.dWu = 0; this.ramGo = this.dRam; this.dRam = 0; this.set('dashgo', this.dGrab ? 'c2grab' : this.ramGo ? 'c2punch' : 'run'); this.dDir = this.facing; this.dLeg = Math.random() < 0.2; this.dCrash = Math.random() < 0.5; } }   // половина рывков — с вытянутой рукой (захват на бегу)
      else if (S === 'dashgo') { this.x += this.dDir * 340 * sdt; this.facing = this.dDir;
        if (U.overlap(this.box, pl.box) && pl.y > this.y - 36 && pl.inv <= 0 && !pl.dead && this.dGrab && !pl.hidden) { this.set('hold', 'c2grab'); G.say(this, U.choice(['Попался!', 'Иди сюда!']), 0.9); }
        else if (U.overlap(this.box, pl.box) && pl.y > this.y - 36 && pl.inv <= 0 && !pl.dead) { pl.hurt(12, this.x - this.dDir * 20, run.world); pl.vx = this.dDir * 260; G.shake(4, 0.15); this.flingPl(pl); this.set('idle', 'punch'); }
        else if (!(this.dzCd > 0) && (((this.x <= 31 || this.x >= W - 31) && this.dCrash) || (this.dLeg && this.y >= V4.GY - 1 && [this.table.x1 + 8, this.table.x2 - 8].some(L => (this.x - L) * (this.x - this.dDir * 340 * sdt - L) <= 0)))) { this.set('dizzy'); this.dzT = 0.9; this.dzEsc = 0; this.dzCd = 12; Sound.play('hit'); G.shake(4, 0.2); FX.burst(this.x + this.dDir * 12, this.y - 60, 8, { colors: ['#fff', '#ffd84a'], speed: 110, life: 0.35, grav: 0 }); G.say(this, U.choice(['Ой... Стена...', 'Кто тут стол поставил?!', 'Звёздочки...']), 1); }   // врезался — оглушён (окно)
        else if (t > 0.8 || (this.x - pl.x) * this.dDir > 55 || this.x <= 31 || this.x >= W - 31) { if (this.ramGo) { this.ramGo = 0; this.face(pl); this.q.push(this.ammo > 0 && Math.random() < 0.75 ? 'aimLow' : U.choice(['pounce', 'grab', 'kickback'])); this.next(); } else this.puff([1.9, 1.6, 1.4][ph - 1]); if (Math.random() < 0.3) G.say(this, U.choice(['Уф...', 'Промазал!', 'Тормоза отказали...']), 0.9); } }
      else if (S === 'grab') { this.face(pl); if (d > 34) this.x += this.facing * Math.min(d - 34, 160 * sdt);   // тянется к Валере
        if (t > [0.45, 0.4, 0.34][ph - 1]) {
          if (d < 50 && dy < 30 && pl.inv <= 0 && !pl.dead && !pl.hidden) { this.set('hold', 'c2grab'); G.say(this, U.choice(['Попался!', 'Иди сюда!', 'Строп — это я!']), 0.9); }
          else this.puff(1.5); } }
      else if (S === 'hold') { this.animT = 0; pl.x = this.x + this.facing * 24; pl.vx = 0; pl.vy = 0; pl.atk = null;
        if (t > 0.6) { pl.hurt(13, this.x, run.world); pl.vx = this.facing * 320; pl.vy = -260; Sound.play('hit'); G.shake(4, 0.2); this.set('recover', 'c2tired'); this.rec = 0.6; } }
      else if (S === 'flank') { this.anim = 'roll'; this.x += this.rollDir * 240 * sdt;
        if ((this.cnt && (this.x - pl.x) * this.rollDir > 40) || t > 0.6 || this.x <= 31 || this.x >= W - 31) { this.face(pl); if (this.cnt && d < 80) this.act('jab', pl); else this.next(); } }
      else if (S === 'evade') { if ((this.ev === 'back' || this.ev === 'wheel') && t < (this.evT || 0.28)) this.x += this.evDir * (this.ev === 'wheel' ? 240 : 210) * sdt;
        if (t > (this.ev === 'duck' ? 0.4 : Math.max(0.35, (this.evT || 0) + 0.05))) { const esc = this.esc; this.esc = 0; this.evT = 0; if (this.q.length || esc) this.next(); else if (d < 80 && Math.random() < 0.7) this.act(pick([[2, 'jab'], [2, 'kickback'], [1.5, 'grab']]), pl); else if (this.ammo > 0 && Math.random() < 0.6) this.act(Math.random() < 0.5 ? 'aimLow' : 'aim', pl); else this.next(); } }   // после уклона — сразу ответ
      else if (S === 'gloat') { if (t > 0.5) this.next(); }
      else if (S === 'shout') { this.face(pl); if (t > 0.8) this.next(); }
      else if (S === 'dizzy') { if (t > (this.dzT || 1.6)) { this.dzT = 0; if (this.dzEsc) { this.dzEsc = 0; this.set('escape'); } else this.set('idle'); } }
      else if (S === 'guard') { if (t > 0.3) { if (this.blocks >= 2 && d < 70) { this.blocks = 0; this.act(Math.random() < 0.5 ? 'kickback' : 'jab', pl); } else this.next(); } }
      else if (S === 'stompw') { this.face(pl); if (t > 0.42) { this.leap(pl.x, this.pvy || -330); this.stomp = 1; } }
      if (pl.hp < php0 && !pl.dead && Math.random() < 0.7) this.gloat = 1;   // попал — похохочет при первой возможности
      if (this.anim !== this.anS) { this.anS = this.anim; this.stats.show[this.anim] = (this.stats.show[this.anim] || 0) + 1; } }
    quick() { const now = this.clk || 0; this.hl = (this.hl || []).filter(x => now - x < 1.0); this.hl.push(now); return this.hl.length >= 2; }   // попадания за последнюю секунду
    urgent(pl) {   // ПРАВИЛО ВЛАДЕЛЬЦА: 2 быстрых попадания — резкий ответ: половина — таран на Валеру, половина — уход подальше
      this.hl = []; this.row = 0; this.q.length = 0; this.rlKeep = null; if (this.ammo < 4) this.ammo = 4; this.stats.urg = (this.stats.urg || 0) + 1; this.face(pl); this.air = this.air && this.y < V4.GY - 1;
      if (Math.random() < 0.5) { this.stats.ram = (this.stats.ram || 0) + 1;
        if (Math.abs(pl.x - this.x) < 70 && Math.random() < 0.35) { this.act('kickback', pl); this.ifr = 0.35; return; }   // вплотную — пинок
        this.set('dash', 'prejump'); this.dWu = 0.3; this.ifr = 0.35; this.dRam = 1; this.tele('!'); G.say(this, U.choice(['Ах ты ж!', 'Ну всё, держись!', 'Тара-а-ан!']), 0.9); return; }
      const away = Math.sign(this.x - pl.x) || 1, room = away > 0 ? W - 30 - this.x : this.x - 30, onT = this.y < V4.GY - 1;
      const v = pick([[room > 90 ? 3 : 0, 'wheel'], [room > 70 ? 3 : 0, 'back'], [2, 'roll'], [!onT && Math.abs(pl.x - 155) > 80 ? 2 : 0, 'table']]);
      this.ifr = 0.6; if (Math.random() < 0.4) G.say(this, U.choice(['Не дождёшься!', 'Хватит с тебя!', 'Ещё увидимся!']), 0.8);
      if (v === 'table') { this.leap(155, -400, this.table.y); this.safeLand = 1; this.q.length = 0; this.q.push(U.choice(['aimLow', 'stomp'])); return; }
      this.q.push(this.ammo > 0 ? 'aimLow' : U.choice(['pounce', 'dash']));
      if (v === 'back') { this.set('evade', 'c2back'); this.ev = 'back'; this.evDir = away; this.evT = 0.5; this.esc = 1; this.ifr = 0.6; return; }
      if (v === 'wheel') { this.set('evade', 'cart'); this.ev = 'wheel'; this.evDir = away; this.evT = 0.55; this.esc = 1; this.ifr = 0.65; return; }
      this.set('flank', 'roll'); this.rollDir = room > 60 ? away : -away; this.ifr = 0.6; this.cnt = false; }
    playerHit(hb, dmg, atk, pl) {
      if (['ko', 'sit', 'wait'].includes(this.state) || atk.hit.has(this) || !U.overlap(hb, this.box)) return;
      if (this.vuln) {
        const tl = this.state === 'tired' ? this.tT - this.t : this.state === 'hurt' ? this.tLeft : 0, tw = tl > 0.15 && (this.tHits || 0) < 3;
        const hp0 = this.hp, rl = this.state === 'reload' ? this.t : this.state === 'hurt' && this.after === 'reload' ? this.rlKeep : null; super.playerHit(hb, dmg, atk, pl);
        if (this.hp < hp0 && this.camp > 2 && this.hp > 0) this.hp = Math.min(hp0, this.hp + 0.5);   // бьёт стоя столбом — вполсилы
        if (rl != null) this.rlKeep = Math.min(2.3, rl + 0.35);   // удар не продлевает перезарядку: досчитает с того же места
        if (this.hp < hp0 && tw) { this.stats.hits++; this.q.length = 0; this.tHits = (this.tHits || 0) + 1; this.tLeft = Math.max(0.3, tl - 0.15); this.row = 0; this.hl = []; return; }   // в окне «выдохся» не убегает
        if (this.hp < hp0) { this.tLeft = 0; this.stats.hits++; this.q.length = 0; if (this.state === 'hurt') { this.row++; if (this.combo >= 3 && Math.random() > 0.08) this.combo = 0;   // оглушить почти нереально
          if (this.hp > 0 && this.quick()) this.urgent(pl);   // 2 быстрых попадания — срочная реакция
          else if (this.hp > 0 && this.row >= (this.camp > 2 ? 1 : 2)) { this.row = 0; this.ifr = 0.7; this.set('escape'); } } } return; }   // серия пропущена — сразу уходит (без «станлока»)
      atk.hit.add(this);
      if (this.air || this.ifr > 0) return;
      if (this.dcd <= 0 && CH_EV.includes(this.state) && Math.random() < (this.state === 'combo' || this.q.length ? 0.15 : 0.85)) return this.evade(pl);
      { const fl = this.hp > this.max * 0.64 ? this.max * 0.64 + 0.5 : this.hp > this.max * 0.32 ? this.max * 0.32 + 0.5 : 1; this.hp = Math.max(Math.min(this.hp, fl), this.hp - 0.3); this.stats.chip++; }   // вне окна — только царапина: не переводит фазу и не добивает
      if (this.quick()) return this.urgent(pl);
      this.stats.blk++; Sound.play('clank'); FX.burst(this.x + this.facing * 10, this.y - 54, 5, { colors: ['#fff', '#9ad0ff'], speed: 90, life: 0.2, grav: 0 });   // блок: урона нет
      if (CH_EV.includes(this.state)) { this.blocks++; this.blockT = 1.6; this.set('guard', 'block'); } }
    draw(c, cx) { const d0 = Spr.drawAnim; Spr.drawAnim = (c2, sh, an, t, x, y, f, o) => d0.call(Spr, c2, sh, an, t, x, y, f, sh === 'boss4' ? Object.assign({ scale: BSC }, o) : o); try { super.draw(c, cx); } finally { Spr.drawAnim = d0; } }
  };
  const say4 = (who, text, actor, auto = 2.4) => Scene.say(who, text, actor, { auto });
  V4.MAPS.FB = run => ({
    w: W, minX: 16, maxX: W - 16, music: false, suspK: 0, dark: 0, ints: [], hints: [], plats: [{ x: 94, y: V4.GY - 31, w: 122, h: 31, oneway: false }],   // стол директора — твёрдый: сбоку упираешься, сверху стоишь
    bgFn: (c, cx, r) => { const im = V4.img.aboss; if (im) c.drawImage(im, 0, 0, W, H); },
    drawMid: (c, cx, r) => { const d = r.hpDrop, im = V4.img.pr_kefir, z = (window.V4_PROPS || {}).kefir; if (d && im && z) { c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(d.x, V4.GY + 1, z[0] * 0.5, 2.5, 0, 0, 6.3); c.fill(); c.drawImage(im, Math.round(d.x - z[0] / 2), d.y - z[1] + (d.y >= V4.GY ? Math.sin(G.t * 4) * 1.5 - 2 : 0), z[0], z[1]); } },
    onLoad: r => { const pl = r.player; r.hpT = 0; r.hpDrop = null; r.arrow = null; r.lift = null; r.hidePlayer = false; r.camLock = false; r.cp = { id: 'FB', x: 270, face: 1 }; r.saved = { flags: Object.assign({}, r.flags), ko: new Set(r.ko), score: r.level.score, got: new Set(r.level.got || []), sec: r.level.stats.secrets, eggs: r.level.stats.eggs };
      if (r.flags.bossDone) { r.boss = null; return; } r.boss = new V4.Chief(500, r); r.bossWon = false;
      if (r.level.chiefSeen) { r.boss.set('idle'); Music.play('boss:7b'); r.bossHint = 5; } else { r.level.chiefSeen = true; r.level.playOnMap(function* () { const b = r.boss; r.camLock = true; pl.facing = 1; b.set('wait', 'stand'); b.facing = -1; yield 0.7;
        yield* say4('cmdr7', 'И это буду я. Потанцуем, стропальщик.', b, 2.6); b.set('wait', 'taunt'); yield 0.6; G.hint = null; b.set('idle'); Music.play('boss:7b'); r.bossHint = 7; }); } },
    update: (dt, r) => { const b = r.boss; if (b && b.state === 'ko' && !r.level.scene && !r.bossWon) { r.bossWon = true; r.level.playOnMap(function* () { const pl = r.player; r.camLock = true; b.bullets = []; b.nades = []; b.smokes = []; yield 1.0;
        yield* say4('cmdr7', 'Ох... Кто ж знал, что стропальщики... так бьют...', b, 2.6); yield* say4('valera', 'Отдыхай, Главный. Мне ещё в главный зал — на собрание.', pl, 2.6);
        pl.pickT = 0.75; yield 0.45; r.flags.rifle = 1; Sound.play('pickup'); yield 0.3; FX.popText(pl.x, pl.y - 100, 'АВТОМАТ!', '#9cff40');   // поднял автомат главаря
        yield* say4('valera', 'А автомат я, пожалуй, заберу.', pl, 2.2); if (typeof Pager !== 'undefined') Pager.tip('Автомат: X — стрелять. Очередь вырубает охрану.');
        r.flags.bossDone = 1; r.flags.fAt = 0; Music.play('stealth'); r.go('F', window.V4_LAYF.xc - 120, 'Этаж 1', 1); }); }
      if (b && !r.level.scene && !['sit', 'wait', 'ko'].includes(b.state)) {   // раз в 30 с (при здоровье <40% — раз в 15 с) сверху падает кефир (+30 здоровья)
        const pl = r.player; r.hpT = (r.hpT || 0) + dt; if (r.hpT >= (pl.hp < (pl.maxHp || 100) * 0.4 ? 15 : 30) && !r.hpDrop) { r.hpT = 0; r.hpDrop = { x: U.rand(240, W - 60), y: -20, vy: 0 }; }
        const d = r.hpDrop; if (d) { if (d.y < V4.GY) { d.vy += 500 * dt; d.y = Math.min(V4.GY, d.y + d.vy * dt); if (d.y >= V4.GY) Sound.play('land'); }
          else if (Math.abs(pl.x - d.x) < 20 && Math.abs(pl.y - V4.GY) < 12 && !pl.dead) { pl.heal(30); Sound.play('coin'); FX.popText(d.x, V4.GY - 70, '+30 ЗДОРОВЬЯ', '#8cf08c'); r.hpDrop = null; } } }
      if (r.bossHint > 0) { r.bossHint -= dt; r.hint = 'Бей, когда перезаряжается или ест! Не дай доесть курицу — вылечится'; r.hintA = 1; } },
  });

  // ---------- мини-игры: «водопровод» (поверни трубы, пусти воду в стояк) и «отмычка» (поймай момент) ----------
  const Base = V4.MG, DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]], OPEN = { S: [1, 3], E: [3, 2], X: [0, 1, 2, 3] };
  V4.Chief.prototype.msc = BSC;   // точка дула в V4.Boss.fire — с поправкой на масштаб главаря
  V4.MG = class extends Base {
    constructor(kind, run) {
      super(kind, run);
      if (kind === 'pipes') {   // сетка 5x3; вода входит слева в (0,0), должна выйти справа из (4,2). Маршрут новый при каждом открытии (смерть, повтор)
        const sol = this.randPath();
        this.cols = 5; this.rows = 3; this.sel = [0, 0];
        for (let tries = 0; tries < 20; tries++) {
          this.g = [];
          for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) { const s = sol[x + ',' + y], t = s ? s[0] : U.choice(['S', 'E', 'E', 'X']); let rot = U.randi(0, 3); if (s && t !== 'X' && this.same(t, rot, s[1])) rot = (rot + 1) % 4; this.g.push({ t, rot }); }
          this.flow(); if (!this.out) break;   // не отдаём уже решённую раскладку
        }
      }
      if (kind === 'pick') { this.a = 0; this.sp = 2.6; this.pin = 0; this.zone = U.rand(0, 6.28); this.zw = 0.62; }
    }
    same(t, a, b) { return t === 'S' ? a % 2 === b % 2 : a === b; }
    randPath() {   // случайный путь без самопересечений (0,0) -> (4,2), не короче 7 клеток; клетки пути -> тип трубы и верный поворот
      let best = null;
      for (let n = 0; n < 60; n++) {
        const path = [[0, 0]], used = new Set(['0,0']);
        const walk = () => { const [x, y] = path[path.length - 1]; if (x === 4 && y === 2) return true;
          for (const d of [0, 1, 2, 3].sort(() => Math.random() - 0.5)) { const nx = x + DIRS[d][0], ny = y + DIRS[d][1], k = nx + ',' + ny;
            if (nx < 0 || ny < 0 || nx > 4 || ny > 2 || used.has(k)) continue; used.add(k); path.push([nx, ny]); if (walk()) return true; path.pop(); used.delete(k); }
          return false; };
        walk();
        if (!best || path.length > best.length) best = path.slice();
        if (path.length >= 7 && Math.random() < 0.5) { best = path; break; }
      }
      const dirTo = (a, b) => DIRS.findIndex(v => v[0] === b[0] - a[0] && v[1] === b[1] - a[1]), sol = {};
      best.forEach((p, i) => { const din = i ? (dirTo(p, best[i - 1])) : 3, dout = i < best.length - 1 ? dirTo(p, best[i + 1]) : 1;
        const t = (din + 2) % 4 === dout ? 'S' : 'E', want = [din, dout].sort().join();
        let rot = 0; for (let r = 0; r < 4; r++) if (OPEN[t].map(d => (d + r) % 4).sort().join() === want) { rot = r; break; }
        sol[p[0] + ',' + p[1]] = [t, rot]; });
      return sol;
    }
    opens(cell) { return OPEN[cell.t].map(d => (d + cell.rot) % 4); }
    flow() {   // какие клетки заполнены водой; вышла ли вода в стояк
      const wet = new Set(), q = []; this.out = false;
      if (this.opens(this.g[0]).includes(3)) { wet.add(0); q.push(0); }
      while (q.length) { const i = q.pop(), x = i % 5, y = i / 5 | 0;
        for (const d of this.opens(this.g[i])) { const nx = x + DIRS[d][0], ny = y + DIRS[d][1]; if (x === 4 && y === 2 && d === 1) this.out = true; if (nx < 0 || ny < 0 || nx > 4 || ny > 2) continue; const j = ny * 5 + nx; if (!wet.has(j) && this.opens(this.g[j]).includes((d + 2) % 4)) { wet.add(j); q.push(j); } } }
      this.wet = wet;
    }
    update(dt, I) {
      if (this.kind !== 'pipes' && this.kind !== 'pick') return super.update(dt, I);
      this.t += dt; if (this.msgT > 0) this.msgT -= dt;
      if (this.done) { this.done -= dt; return this.done <= 0 ? 'ok' : null; }
      if (I.pressed('throw') || I.pressed('pause')) { I.hit.pause = false; return 'quit'; }
      const ok = I.pressed('jump') || I.pressed('punch');
      if (this.kind === 'pipes') {
        if (I.pressed('left')) this.sel[0] = (this.sel[0] + 4) % 5; if (I.pressed('right')) this.sel[0] = (this.sel[0] + 1) % 5;
        if (I.pressed('up')) this.sel[1] = (this.sel[1] + 2) % 3; if (I.pressed('down')) this.sel[1] = (this.sel[1] + 1) % 3;
        if (ok) { const c = this.g[this.sel[1] * 5 + this.sel[0]]; c.rot = (c.rot + 1) % 4; Sound.play('lever'); this.flow(); if (this.out) { this.say('ВОДА ПОШЛА В СТОЯК!', 2); Sound.play('zap'); this.done = 1.3; } }
      } else {
        this.a = (this.a + this.sp * dt) % 6.2832;
        if (ok) { let d = Math.abs(this.a - this.zone) % 6.2832; d = Math.min(d, 6.2832 - d);
          if (d < this.zw / 2 + 0.06) { this.pin++; Sound.play('lever'); if (this.pin >= 3) { this.say('ЗАМОК ОТКРЫТ!', 2); this.done = 1.1; } else { this.say('ЩЁЛК! Штифт ' + this.pin + ' из 3', 0.9); this.zone = U.rand(0, 6.28); this.zw -= 0.1; this.sp = -this.sp * 1.1; } }
          else { this.say('ДЗЫНЬ! Мимо', 0.8); Sound.play('warn'); this.run.noise(this.run.player.x, this.run.player.y, 120, 'clink'); } }
      }
      return null;
    }
    draw(c) {
      if (this.kind === 'pipes') return this.drawPipes(c);
      if (this.kind === 'pick') return this.drawPick(c);
      if (this.kind === 'code' && V4.img.mgs) return this.drawCode(c);
      return super.draw(c);
    }
    drawPipes(c) {
      const Im = V4.img, px = 105, py = 50, pw = 430, ph = 240, CS = 38, gx = px + 120, gy = py + 62, th = CS * 0.36;
      c.fillStyle = 'rgba(0,0,0,0.72)'; c.fillRect(0, 0, W, H);
      if (Im.mgp) c.drawImage(Im.mgp, px, py, pw, ph);
      G.text('ВОДОМЕРНЫЙ УЗЕЛ', W / 2, py - 18, { align: 'center', size: 8, color: '#ffd84a', outline: true });
      const tile = (cell, x, y, wet) => { c.save(); c.translate(x + CS / 2, y + CS / 2); c.rotate(cell.rot * Math.PI / 2);
        const im = Im['pa_pipe_' + cell.t.toLowerCase()];
        if (im) { if (cell.t === 'S') c.drawImage(im, -CS / 2, -th / 2, CS, th); else if (cell.t === 'E') c.drawImage(im, -CS / 2, -th / 2, CS / 2 + th / 2, CS / 2 + th / 2); else c.drawImage(im, -CS / 2, -CS / 2, CS, CS); }
        c.restore();
        if (wet) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x + CS / 2, y + CS / 2, 2, x + CS / 2, y + CS / 2, CS * 0.6); g.addColorStop(0, `rgba(60,160,255,${0.34 + 0.1 * Math.sin(this.t * 6 + x)})`); g.addColorStop(1, 'rgba(60,160,255,0)'); c.fillStyle = g; c.fillRect(x, y, CS, CS); c.restore(); } };
      const v = Im.pa_pipe_v, gg = Im.pa_pipe_g;
      if (v) c.drawImage(v, gx - CS - 2, gy + CS / 2 - CS * 0.62, CS, CS * 0.86);                  // вентиль: вход воды
      if (gg) c.drawImage(gg, gx + 5 * CS + 2, gy + 2 * CS + CS / 2 - CS * 0.66, CS, CS * 0.95);   // манометр: стояк столовой
      for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) tile(this.g[y * 5 + x], gx + x * CS, gy + y * CS, this.wet.has(y * 5 + x));
      if (!this.done) { const t = 0.6 + 0.4 * Math.sin(this.t * 8); c.strokeStyle = `rgba(255,216,74,${t})`; c.lineWidth = 2; c.strokeRect(gx + this.sel[0] * CS + 1.5, gy + this.sel[1] * CS + 1.5, CS - 3, CS - 3); }
      G.text('ВХОД', gx - CS / 2 - 2, gy - 12, { align: 'center', size: 8, color: '#9fd4f4', outline: true }); G.text('СТОЯК', gx + 5.5 * CS + 2, gy + 3 * CS + 4, { align: 'center', size: 8, color: '#9fd4f4', outline: true });
      G.text(Game.fmtHint('Стрелки — выбор, {jump} — повернуть трубу'), W / 2, py + ph + 10, { align: 'center', size: 8, color: '#c8d0d8', outline: true });
      G.text(Game.fmtHint('{throw} — отойти'), W / 2, py + ph + 24, { align: 'center', size: 8, color: '#9aa0a8', outline: true });
      if (this.msgT > 0) G.text(this.msg, W / 2, py + 28, { align: 'center', color: '#8cf08c', outline: true });
    }
    drawCode(c) {   // кодовый замок сейфа: хромированная планка с четырьмя окошками (фон из Flow), цифры — в окошках
      const Im = V4.img, px = 105, py = 50, pw = 430, ph = 240, WX = [0.3376, 0.4459, 0.5541, 0.6624], wy = py + ph * 0.4167, ww = pw * 0.0807, wh = ph * 0.1536;
      c.fillStyle = 'rgba(0,0,0,0.72)'; c.fillRect(0, 0, W, H); c.drawImage(Im.mgs, px, py, pw, ph);
      G.text('СЕЙФ ДИРЕКТОРА', W / 2, py - 18, { align: 'center', size: 8, color: '#ffd84a', outline: true });
      for (let i = 0; i < 4; i++) { const x = px + pw * WX[i];
        if (this.sel === i) { c.strokeStyle = `rgba(255,216,74,${0.7 + 0.3 * Math.sin(this.t * 8)})`; c.lineWidth = 2; c.strokeRect(x - ww / 2 - 1, wy - wh / 2 - 1, ww + 2, wh + 2); }
        G.text(String(this.dig[i]), x, wy - 9, { align: 'center', size: 16, color: this.sel === i ? '#b8ffb8' : '#6fd86f' }); }
      if (this.msgT > 0) G.text(this.msg, W / 2, py + ph - 26, { align: 'center', color: this.done ? '#8cf08c' : '#ff8a6a', outline: true });
      G.text(Game.fmtHint('{up}/{down} — цифра, стрелки — окошко, {jump} — ввод'), W / 2, py + ph + 10, { align: 'center', size: 8, color: '#c8d0d8', outline: true });
      G.text(Game.fmtHint('{throw} — отойти'), W / 2, py + ph + 24, { align: 'center', size: 8, color: '#9aa0a8', outline: true });
    }
    drawPick(c) {
      const Im = V4.img, px = 105, py = 50, pw = 430, ph = 240, cx = px + pw * 0.512, cy = py + ph * 0.48, R = 62;
      c.fillStyle = 'rgba(0,0,0,0.72)'; c.fillRect(0, 0, W, H);
      if (Im.mgk) c.drawImage(Im.mgk, px, py, pw, ph);
      G.text('ЗАМОК ШКАФЧИКА', W / 2, py - 18, { align: 'center', size: 8, color: '#ffd84a', outline: true });
      const z0 = this.zone - this.zw / 2 - Math.PI / 2, z1 = this.zone + this.zw / 2 - Math.PI / 2;   // зелёная зона на латунном кольце
      c.strokeStyle = 'rgba(6,30,10,0.85)'; c.lineWidth = 17; c.beginPath(); c.arc(cx, cy, R, z0 - 0.03, z1 + 0.03); c.stroke(); c.strokeStyle = `rgba(70,${225 + 30 * Math.sin(this.t * 7) | 0},100,0.95)`; c.lineWidth = 12; c.beginPath(); c.arc(cx, cy, R, z0, z1); c.stroke();
      const pk = Im.pa_pick; if (pk) { c.save(); c.translate(cx, cy); c.rotate(this.a); c.drawImage(pk, -6, -R - 12, 12, 88); c.restore(); }
      for (let i = 0; i < 3; i++) { c.fillStyle = i < this.pin ? '#8cf08c' : 'rgba(20,20,20,0.8)'; c.beginPath(); c.arc(W / 2 - 16 + i * 16, py + ph - 14, 5, 0, 6.3); c.fill(); c.strokeStyle = '#d8b860'; c.lineWidth = 1; c.stroke(); }
      G.text(Game.fmtHint('{jump} — когда отмычка в зелёной зоне. Три штифта'), W / 2, py + ph + 10, { align: 'center', size: 8, color: '#c8d0d8', outline: true });
      G.text(Game.fmtHint('{throw} — отойти'), W / 2, py + ph + 24, { align: 'center', size: 8, color: '#9aa0a8', outline: true });
      if (this.msgT > 0) G.text(this.msg, W / 2, py + 26, { align: 'center', color: /Мимо/.test(this.msg) ? '#ff8a6a' : '#8cf08c', outline: true });
    }
  };
})();
