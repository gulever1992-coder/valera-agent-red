'use strict';
// ============ СЕНСОРНОЕ УПРАВЛЕНИЕ ============
// Слой #touch поверх холста. Кнопки — по уровню и режиму (layout()), всё переводится в те же действия G.Input (left, jump, punch...).
// Включается на телефонах/планшетах или после первого касания; клавиатура, геймпад и мышь его прячут. ?touch — принудительно (проверка мышью на ПК).
// Единицы раскладки — «пиксели при высоте экрана 390», множитель u; координаты кнопок — от угла экрана.
const Touch = { on: false, ptr: new Map(), cur: new Set(), btns: [], kind: 'none', u: 1 };
G.Touch = Touch;
(() => {
  const T = Touch, I = G.Input, box = document.getElementById('touch');
  if (!box || /[?&]edit6\b/.test(location.search)) return;     // в редакторе слоя нет
  const FORCE = /[?&]touch\b/.test(location.search);
  const COARSE = !!(window.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches);
  const el = (tag, cls, par, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (par) par.appendChild(e); return e; };

  // ---------- настройки ----------
  T.set = { size: 1, op: 0.7, move: 'both', left: false, vib: true };     // move: both — стрелки и стик в центре, arrows — только стрелки, stick — плавающий стик
  try { Object.assign(T.set, JSON.parse(localStorage.getItem('valera_touch') || '{}')); } catch (e) {}
  const floatStick = () => T.set.move === 'stick', mid = () => T.set.move === 'both';
  const save = () => { try { localStorage.setItem('valera_touch', JSON.stringify(T.set)); } catch (e) {} };

  // ---------- значки (viewBox 24): f — заливка, s — линия, k — тёмная прорисовка поверх ----------
  const IC = {
    left: { f: 'M16 4v16L4 12z' }, right: { f: 'M8 4v16l12-8z' }, up: { f: 'M4 16h16L12 4z' }, down: { f: 'M4 8h16l-8 12z' },
    jump: { f: 'M15.5 1.2a2.3 2.3 0 1 1-.01 0z', s: 'M14 7.5L11.5 13L5 11M11.5 13L15.5 16L13.5 21.5M14 8L18 11L21.5 8M13.5 7.5L9 6.5L6.5 4' },
    punch: { f: 'M5 8.5A1.9 1.9 0 0 1 8.2 7 1.9 1.9 0 0 1 12 6.6 1.9 1.9 0 0 1 15.8 7 1.9 1.9 0 0 1 19.5 8.8V14a6 6 0 0 1-6 6H11a6 6 0 0 1-6-6z', k: 'M8.3 8v4M12 7.6V12M15.8 8v4M5.2 13.2H12.5' },
    fire: { f: 'M4 21v-9c0-3.5 1-6 2.2-8 1.2 2 2.2 4.500 2.200 8v9zM9.800 21v-9c0-3.500 1-6 2.200-8 1.200 2 2.200 4.500 2.200 8v9zM15.600 21v-9c0-3.500 1-6 2.200-8 1.200 2 2.200 4.500 2.200 8v9z', k: 'M3.5 17H20.5' },
    fireback: { f: 'M2 12l6.500-5v3H22v4H8.500v3z' },
    throw: { f: 'M16.500 3.500L22 9l-7.500 1.500zM5.500 16a2.800 2.800 0 1 1-.01 0z', s: 'M7 14C8.500 9.500 12 7.500 17 7.500' },
    gren: { f: 'M11 8.500a6.500 6.500 0 1 1-.01 0zM8.800 4h4.400v4H8.800z', s: 'M13 5H17L19 9' },
    gas: { f: 'M7 19a4.500 4.500 0 0 1-.6-8.900A5.500 5.500 0 0 1 17 9.200 5 5 0 0 1 17.300 19z' },
    swap: { f: 'M17 2l5 5-5 5zM7 22l-5-5 5-5z', s: 'M18 7H5M6 17H19' },
    roll: { f: 'M20.500 4v8h-8z', s: 'M18 9.500A7.500 7.500 0 1 0 19.500 14' },
    hand: { f: 'M9 12V4.600a1.600 1.600 0 0 1 3.200 0V10l5.600 1.300a2.500 2.500 0 0 1 1.900 2.900l-.8 4.300a3 3 0 0 1-3 2.500H12a4 4 0 0 1-3.200-1.600L5 14.700a1.500 1.500 0 0 1 2.400-1.900z' },
    pause: { f: 'M6 4h4.500v16H6zM13.500 4H18v16h-4.500z' }, skip: { f: 'M3 5l8 7-8 7zM11 5l8 7-8 7zM19 5h2.500v14H19z' },
    gaspedal: { f: 'M8 3h8l1.500 18h-11z', k: 'M8.500 8h7M8.200 12h7.600M7.900 16h8.200' }, brake: { f: 'M3 8h18v9H3z', k: 'M8 8v9M12 8v9M16 8v9' },
    hbrake: { s: 'M12 3a9 9 0 1 1-.01 0zM10 16.500V8h3a2.500 2.500 0 0 1 0 5h-3' },
    horn: { f: 'M3 9.500h4L15 5v14l-8-4.500H3z', s: 'M18 9c1.500 2 1.500 4 0 6M20.500 6.500c3 3.500 3 7.500 0 11' },
    ok: { s: 'M4 12.500L10 18.500L20 6' }, x: { s: 'M5 5L19 19M19 5L5 19' }, back: { s: 'M20 12H6M12 5L5 12L12 19' },
    wand: { f: 'M15 2l1.500 3.500L20 7l-3.500 1.500L15 12l-1.500-3.500L10 7l3.500-1.500zM20 12l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z', s: 'M11.500 10.500L3 20' },
    bark: { f: 'M3 4h18v12h-9l-5 5v-5H3z', k: 'M8 8l3 2-3 2M16 8l-3 2 3 2' },
    racket: { f: 'M15 2.500a6.500 6.500 0 1 1-.01 0z', s: 'M10.500 13.500L4 20', k: 'M11 6.500l7 5M11.500 11l6.500-5M15 4v10' },
  };
  const svg = n => { const d = IC[n] || IC.ok; return '<svg viewBox="0 0 24 24">' + (d.f ? '<path class="f" d="' + d.f + '"/>' : '') + (d.s ? '<path class="s" d="' + d.s + '"/>' : '') + (d.k ? '<path class="k" d="' + d.k + '"/>' : '') + '</svg>'; };
  const p2d = {};
  // тот же значок на холсте (кнопка в подсказке): центр x, y, размер s
  T.icon = (c, n, x, y, s) => {
    const d = IC[n]; if (!d) return; const P = p2d[n] || (p2d[n] = { f: d.f && new Path2D(d.f), s: d.s && new Path2D(d.s), k: d.k && new Path2D(d.k) });
    c.save(); c.translate(x - s / 2, y - s / 2); c.scale(s / 24, s / 24); c.lineCap = c.lineJoin = 'round';
    c.fillStyle = c.strokeStyle = '#fff'; c.lineWidth = 2.6; if (P.f) c.fill(P.f); if (P.s) c.stroke(P.s);
    if (P.k) { c.strokeStyle = '#1a1a1a'; c.lineWidth = 1.5; c.stroke(P.k); } c.restore();
  };

  // ---------- стили и разметка ----------
  el('style', null, document.head).textContent = `
  html, body { overscroll-behavior: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; }
  #touch { display: none; position: fixed; inset: 0; touch-action: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; z-index: 5; }
  body.touch { position: fixed; inset: 0; } body.touch #touch { display: block; }
  #touch .tb { position: absolute; box-sizing: border-box; border-radius: 50%; background: rgba(20,22,26,.42); border: 3px solid rgba(0,0,0,.85); box-shadow: inset 0 0 0 2px rgba(255,255,255,.5); display: flex; align-items: center; justify-content: center; pointer-events: none; }
  #touch .tb svg { width: 58%; height: 58%; overflow: visible; } #touch .f { fill: #fff; } #touch .s { fill: none; stroke: #fff; stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; } #touch .k { fill: none; stroke: #14161a; stroke-width: 1.5; stroke-linecap: round; }
  #touch .tb.on { background: rgba(240,106,20,.8); transform: scale(.94); opacity: 1 !important; } #touch .tb.off svg, #touch .tb.off canvas { opacity: .35; }
  #touch .tb canvas { width: 74%; height: 74%; border-radius: 50%; overflow: hidden; } #touch .tb b { position: absolute; right: -4px; bottom: -4px; min-width: 14px; padding: 3px 3px 2px; border-radius: 8px; background: #14161a; color: #ffd84a; font: 8px "Press Start 2P", monospace; text-align: center; }
  #touch .tb i { position: absolute; bottom: 100%; left: 50%; transform: translateX(-50%); margin-bottom: 6px; padding: 5px 7px 4px; border-radius: 5px; background: rgba(12,14,18,.85); color: #ffd84a; font: 9px/1.3 "Press Start 2P", monospace; white-space: nowrap; }
  #touch .tb.lf i { left: auto; right: -6px; transform: none; } #touch .tb.lm i { left: -6px; transform: none; }
  #touch .tb.act { border-color: #14161a; box-shadow: inset 0 0 0 3px #ffd84a; animation: tbp 1s infinite; } @keyframes tbp { 50% { box-shadow: inset 0 0 0 3px #ffd84a, 0 0 0 5px rgba(255,216,74,.35); } }
  #touch .stk { position: absolute; border-radius: 50%; box-sizing: border-box; pointer-events: none; }
  #touch .stk.b { background: rgba(20,22,26,.35); border: 3px solid rgba(0,0,0,.8); box-shadow: inset 0 0 0 2px rgba(255,255,255,.45); } #touch .stk.k { background: rgba(255,255,255,.7); border: 3px solid rgba(0,0,0,.8); }
  .tpan { position: fixed; z-index: 7; left: 50%; top: 50%; transform: translate(-50%,-50%); display: none; box-sizing: border-box; background: rgba(22,24,29,.96); border: 2px solid #e8e2d0; outline: 2px solid #000; padding: 12px 14px; color: #f4f0e4; font: 10px/1.3 "Press Start 2P", monospace; -webkit-user-select: none; user-select: none; touch-action: none; }
  .tpan.show { display: block; } .tpan h2 { margin: 0 0 10px; font: 16px "Press Start 2P", monospace; color: #ffd84a; text-align: center; }
  .tpan .cols { display: flex; gap: 18px; } .tpan .col { display: flex; flex-direction: column; gap: 7px; }
  .tpan .bt { min-height: 44px; min-width: 44px; box-sizing: border-box; padding: 6px 10px; display: flex; align-items: center; justify-content: center; text-align: center; background: #343941; border: 2px solid #0c0d10; box-shadow: inset 0 0 0 1px #6a727c; color: #fff; cursor: pointer; white-space: nowrap; touch-action: manipulation; }
  .tpan .bt.main { background: #c8560f; box-shadow: inset 0 0 0 1px #ffb070; } .tpan .bt.sel { background: #5a4a1c; box-shadow: inset 0 0 0 2px #ffd84a; color: #ffd84a; } .tpan .bt:active { background: #f06a14; }
  .tpan .row { display: flex; align-items: center; gap: 6px; } .tpan .row > span { flex: 1; font-size: 9px; color: #c8d0d8; min-width: 84px; max-width: 92px; } .tpan .row > em { font-style: normal; width: 46px; text-align: center; color: #ffd84a; } .tpan .row .bt { min-height: 38px; font-size: 9px; padding: 4px 8px; flex: 1; }
  .tpan .leg { display: grid; grid-template-columns: 28px 1fr; gap: 4px 9px; align-items: center; font-size: 8px; color: #e8e0c8; } .tpan .leg span { display: block; white-space: nowrap; } .tpan .leg svg { display: block; width: 26px; height: 26px; background: #14161a; border-radius: 50%; padding: 5px; box-sizing: border-box; box-shadow: 0 0 0 1px #8a929a; }
  .tpan .f { fill: #fff; } .tpan .s { fill: none; stroke: #fff; stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; } .tpan .k { fill: none; stroke: #14161a; stroke-width: 1.5; }
  #trot { display: none; position: fixed; inset: 0; z-index: 9; background: #0e1014; color: #ffd84a; font: 14px/1.7 "Press Start 2P", monospace; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 34px; }
  body.touch.portrait #trot { display: flex; } #trot div { width: 62px; height: 112px; box-sizing: border-box; border: 5px solid #fff; border-radius: 12px; border-bottom-width: 14px; animation: trot 2.4s infinite; } @keyframes trot { 0%, 20% { transform: rotate(0); } 60%, 100% { transform: rotate(-90deg); } }
  #tsafe { position: fixed; visibility: hidden; padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left); }`;
  el('div', null, document.body, '<div></div><span>ПОВЕРНИТЕ<br>ТЕЛЕФОН</span>').id = 'trot';
  const safeEl = el('div', null, document.body); safeEl.id = 'tsafe';
  const pan = el('div', 'tpan', document.body);

  // ---------- геометрия ----------
  let VW = 0, VH = 0, SA = { t: 0, r: 0, b: 0, l: 0 }, RC = { left: 0, top: 0, width: 1, height: 1 };
  const measure = () => {
    VW = innerWidth; VH = innerHeight; RC = canvas.getBoundingClientRect();
    const s = getComputedStyle(safeEl), n = v => parseFloat(v) || 0; SA = { t: n(s.paddingTop), r: n(s.paddingRight), b: n(s.paddingBottom), l: n(s.paddingLeft) };
    T.u = U.clamp(Math.min(VW, VH) / 390, 0.8, 1.35) * T.set.size;
    document.body.classList.toggle('portrait', VH > VW);
  };
  const lx = x => (x - RC.left) / RC.width * G.viewW, lu = x => (x - RC.left) / RC.width * WIDE, ly = y => (y - RC.top) / RC.height * H;     // экран -> логика 640x360
  const sx = x => RC.left + x / G.viewW * RC.width, su = x => RC.left + x / WIDE * RC.width;
  T.safe = () => SA;

  // ---------- что показывать ----------
  const lvOf = () => (App.state === 'play' ? App.level : null);
  const isL = (lv, n) => lv && Pager.levelId(lv) === n;
  const tutPl = () => { const t = typeof L1 !== 'undefined' && L1.tut; return t && Scene.active && t.live && t.step ? t.pl : null; };     // обучение Юрика идёт внутри сцены
  const inScene = lv => !tutPl() && (Scene.active || lv.mode === 'scene' || (lv.P && lv.P.cine) || (lv.scene && lv.mode === 'stage'));
  T.holder = null;     // где живёт Валера: забег, арена, этаж
  T.player = () => {
    const lv = lvOf(); T.holder = null; if (!lv) return null; if (tutPl()) return tutPl();
    for (const o of lv.mode === 'boss' ? [lv.arena] : [lv.climb, lv.run, lv.stage]) if (o && o.player && o.player.x != null) { T.holder = o; return o.player; }
    return Pager.player(lv);
  };
  // Валера на экране (пиксели) — кнопка над ним становится почти прозрачной
  const hero = lv => {
    let x, y, h = 78; const P = isL(lv, 9) && lv.P && lv.P.x == null ? L9.PARTS.lab : lv.P, pl = T.player();
    if (isL(lv, 5) || inScene(lv)) return null;
    if (isL(lv, 8)) { if (!lv.pl) return null; x = lv.pl.x; y = 340; h = 120; }
    else if (P && P.x != null && (isL(lv, 9) || isL(lv, 10))) { const c = P.cam && P.cam.x != null ? P.cam : { x: 0, y: 0 }; x = P.x - c.x; y = P.y - (c.y || 0); }
    else if (pl) { const o = T.holder, c = (o && ((o.world && o.world.cam) || o.cam)) || { x: 0, y: 0 }; x = pl.x - (c.x || 0); y = pl.y - ((o && o.camY) || c.y || 0); }
    else return null;
    return { x: sx(x), y0: RC.top + (y - h) / H * RC.height, y1: RC.top + y / H * RC.height, w: 20 / G.viewW * RC.width };
  };
  // подсказка «{up} — дверь»: вместо плашки — кнопка действия
  let actT = -9999, actKey = 'up', actLab = '';
  const act = (k, lab) => { actT = performance.now(); actKey = k; actLab = lab; };
  const hint0 = Game.drawHint;
  Game.drawHint = function (c, text, alpha, top) {
    const m = T.on && alpha > 0 && /^\{(up|down)\} — (.*)$/.exec(text);
    if (m && m[2].length < 40) { act(m[1], m[2]); return; }
    return hint0.call(Game, c, text, alpha, top);
  };
  const wicon = w => c => w.icon(c, 0, 0);
  const num = w => (w && w.n !== Infinity && w.n != null ? String(w.n) : '');
  // места кнопок действий: x, y от угла, диаметр
  const SLOT = { a: [62, 66, 88], b: [160, 54, 88], c: [134, 137, 66], d: [52, 160, 66], e: [218, 124, 62], f: [52, 238, 58], g: [206, 196, 58] };
  const B = (slot, a, ic, lab, o) => Object.assign({ id: slot + ':' + ic, slot, a: [].concat(a), ic, lab }, o);

  function layout() {
    const st = App.state, lv = lvOf(), L = { kind: 'tap', pad: null, b: [] };
    if (st === 'shop') return L;
    if (st === 'levels' || st === 'difficulty') { L.kind = 'menu'; L.b = [B('back', 'pause', 'back', 'НАЗАД'), B('ok', 'start', 'ok', 'ВЫБРАТЬ')]; return L; }
    if (st === 'bestiary' || st === 'credits') { L.kind = st; L.b = [B('back', 'pause', 'back', 'НАЗАД')]; return L; }
    if (st === 'controls') { L.kind = 'panel'; return L; }
    if (!lv || lv.loading || Pager.msg) return L;
    if (inScene(lv)) { L.kind = lv.P && lv.P.cine && !Scene.active ? 'cine' : 'scene'; L.b = [B('skip', 'pause', 'skip', 'ПРОПУСК')]; return L; }
    L.kind = 'play'; const add = (...x) => L.b.push(B(...x)), P = lv.P;
    if (tutPl()) add('skip', 'pause', 'skip', 'ПРОПУСК'); else if (lv.canPause) add('pause', 'pause', 'pause', 'ПАУЗА');
    if (lv.dead || lv.done || lv.mode === 'done' || lv.mode === 'dead') return L;
    // ур.5 — машина
    if (isL(lv, 5)) {
      if (lv.mode !== 'drive' && lv.mode !== 'race' && lv.mode !== 'count') return L;
      L.pad = 'h';
      add('a', 'up', 'gaspedal', 'ГАЗ'); add('b', 'down', 'brake', 'ТОРМОЗ'); add('c', ['punch', 'up'], 'fire', 'ОГОНЬ', { badge: String(lv.ammo | 0) });
      add('d', 'throw', 'gas', 'ГАЗ', { off: lv.gasCd > 0 }); add('e', 'jump', 'hbrake', 'РУЧНИК'); add('f', 'switch', 'horn', 'ГУДОК');
      return L;
    }
    // ур.8 — тир: прицел пальцем по экрану, под другой рукой — перекаты и граната
    if (isL(lv, 8)) {
      L.kind = 'aim'; const p = lv.pl || {}, mash = lv.cling > 0;
      add('ml', mash ? 'left' : ['left', 'jump'], mash ? 'left' : 'roll', 'ПЕРЕКАТ', { once: 1, flip: !mash, act: mash }); add('mr', mash ? 'right' : ['right', 'jump'], mash ? 'right' : 'roll', 'ПЕРЕКАТ', { once: 1, act: mash });
      if (!mash) { add('mf', 'punch', 'fire', 'ОГОНЬ', { off: p.st === 'reload' }); add('mg', 'throw', 'gren', 'ГРАНАТА', { badge: String(p.vog | 0), off: !(p.vog > 0) }); }
      return L;
    }
    if (isL(lv, 9) || isL(lv, 10)) {
      const pn = lv.partName; if (!P || pn === 'arrive') return L; const Q = P.x == null ? L9.PARTS.lab : P;     // части-обёртки (зал, Саня, Семён) играют телом лаборатории
      if (pn === 'jet' && P.grab) { const want = P.grab.last === 'left' ? 'right' : 'left'; add('gl', 'left', 'left', 'ВЛЕВО', { act: want === 'left' }); add('gr', 'right', 'right', 'ВПРАВО', { act: want === 'right' }); return L; }
      L.pad = 'all';
      if (pn === 'tun') { add('a', 'jump', 'jump', 'ПРЫЖОК'); add('b', 'punch', 'fire', 'ОГОНЬ'); add('c', 'throw', 'fireback', 'ОГОНЬ НАЗАД'); return L; }
      if (pn === 'jet') { add('a', 'punch', 'fire', 'ОГОНЬ'); return L; }
      if (pn === 'sea') {
        const rk = P.wpn === 'racket' || !P.gun; add('a', 'jump', 'jump', 'ПРЫЖОК'); add('b', 'punch', rk ? 'racket' : 'fire', rk ? 'УДАР' : 'ОГОНЬ');
        if (P.gun) { const ws = P.hudWeap && P.hudWeap(), w = ws && ws.list[ws.cur]; add('c', 'throw', 'swap', 'СМЕНА ОРУЖИЯ', w ? { draw: wicon(w), wid: w.id } : {}); }
        return L;
      }
      add('a', 'jump', 'jump', 'ПРЫЖОК'); add('b', 'punch', 'fire', 'ОГОНЬ'); add('d', 'switch', 'roll', 'ПЕРЕКАТ');
      add('c', 'throw', 'gren', 'ГРАНАТА', { badge: String(Q.gren | 0), off: !(Q.gren > 0) });
      if (Q.hintT > 0 && /^(ВВЕРХ|ВНИЗ) — /.test(Q.hint || '')) act(/^ВВЕРХ/.test(Q.hint) ? 'up' : 'down', Q.hint.replace(/^\S+ — /, ''));
      addAct(L); return L;
    }
    // остальные уровни: Валера сбоку
    const run = lv.run, pl = T.player(); if (!pl) return L;
    if (run && (run.mg || run.menu)) { L.kind = 'mg'; L.pad = 'all'; L.b = [B('a', 'jump', 'ok', 'ОК'), B('d', 'throw', 'x', 'ВЫЙТИ')]; return L; }
    if (pl.dead) return L;
    L.pad = 'all';
    const l6 = typeof L6 !== 'undefined' && L6.Player && pl instanceof L6.Player, v4 = isL(lv, 7) && run && run.D && run.flags;
    add('a', 'jump', 'jump', 'ПРЫЖОК');
    const ws = HUD.weapons(pl), w = ws.list[ws.cur] || ws.list[0];
    const gun = w.id === 'seed' || (v4 && run.flags.rifle && !pl.crouch), cast = l6 && w.id === 'wand';
    add('b', 'punch', gun ? 'fire' : cast ? 'wand' : w.id === 'swatter' ? 'racket' : 'punch', gun ? 'ОГОНЬ' : cast ? 'ЗАКЛИНАНИЕ' : 'УДАР');
    if (l6) { if (pl.hasWand && !cast) add('c', 'throw', 'wand', 'ЗАКЛИНАНИЕ', { off: pl.castCool > 0 }); }
    else if (pl.ammo3 && 'swatter' in pl.ammo3) add('c', 'throw', 'gas', 'ГАЗ', { off: pl.fartCool > 0 });
    else if (v4) { if (pl.crouch) add('c', 'throw', 'bark', 'ГАВ'); }
    else if (pl.ammo3) add('c', 'throw', 'throw', 'БРОСОК');
    else if (pl.ammo && pl.weapon !== 'fists' && pl.ammo[pl.weapon] > 0) add('c', 'throw', 'throw', 'БРОСОК');
    if (ws.list.length > 1) add('d', 'switch', 'swap', 'ОРУЖИЕ', { draw: wicon(w), wid: w.id, badge: num(w), wheel: 1 });
    if (v4 && run.near && !pl.seq) act(run.near.key || 'up', run.near.label || (run.near.hide && (run.near.hide.label || 'спрятаться')) || '');
    const sg = lv.stage, nd = sg && T.holder === sg && sg.nearDoor;     // ур.4: двери, лестницы, рычаг
    if (sg && sg.leverWait) act('up', 'рычаг');
    if (nd && nd.dirs) { if (nd.dirs[0]) add('e', 'up', 'up', 'ВВЕРХ', { cap: 'ВЫШЕ', act: 1 }); if (nd.dirs[1]) add('g', 'down', 'down', 'ВНИЗ', { cap: nd.dirs[0] ? '' : nd.downLabel || 'НИЖЕ', act: 1 }); return L; }
    if (nd && nd.use) act('up', nd.label || '');
    addAct(L);
    return L;
  }
  const addAct = L => { if (performance.now() - actT < 160) L.b.push(B('e', actKey, 'hand', 'ДЕЙСТВИЕ', { cap: String(actLab).toUpperCase().slice(0, 26), act: 1 })); };

  // ---------- подписи действий в подсказках ----------
  const NAME = { left: 'ВЛЕВО', right: 'ВПРАВО', up: 'ВВЕРХ', down: 'ВНИЗ', jump: 'ПРЫЖОК', punch: 'УДАР', throw: 'БРОСОК', switch: 'ОРУЖИЕ' };
  const find = a => T.btns.find(b => b.a[0] === a && !b.sys && b.ic !== 'hand');
  T.keyName = a => { if (a === 'up' || a === 'down' || a === 'left' || a === 'right') return NAME[a]; const b = find(a); return '«' + (b ? b.lab : NAME[a] || a) + '»'; };
  T.keyCaps = a => ({ move: ['L', 'R'], crouch: ['D'], climb: ['U'], upper: ['@punch', '@punch', '@punch'], jump: ['@jump'], punch: ['@' + (find('punch') || { ic: 'punch' }).ic], throw: ['@' + (find('throw') || { ic: 'throw' }).ic], switch: ['@swap'] })[a];
  const cap0 = G.keycap, cw0 = Game.capsWidth;
  G.keycap = function (c, x, y, label, pulse = 0) {
    if (label[0] !== '@') return cap0(c, x, y, label, pulse);
    const r = 10, cx = x + r, cy = y + 7 - (pulse > 0 ? Math.abs(Math.sin(G.t * 6)) * 2 : 0);
    c.save(); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fillStyle = pulse ? '#c8560f' : '#23262b'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#fff'; c.stroke(); c.restore();
    T.icon(c, label.slice(1), cx, cy, 13); return r * 2;
  };
  Game.capsWidth = caps => caps.reduce((s, k) => s + (k[0] === '@' ? 22 : cw0([k])), 0);

  // ---------- тексты: на сенсоре клавиши не называем ----------
  const EXACT = {
    'Нажми ENTER': 'КОСНИСЬ ПУНКТА МЕНЮ', 'ENTER — играть     ESC — назад': 'КОСНИСЬ ЕЩЁ РАЗ — ИГРАТЬ', 'ENTER — выбрать     ESC — назад': 'ЛИСТАЙ, КОСНИСЬ ЕЩЁ РАЗ — ВЫБРАТЬ',
    'Нажми ПРОБЕЛ — ещё раз': 'КОСНИСЬ ЭКРАНА — ещё раз', 'ОБНОВИТЕ СТРАНИЦУ (F5)': 'ОБНОВИТЕ СТРАНИЦУ', 'C — СМЕНИТЬ ОРУЖИЕ': '', 'X — УДАР': '',
    'ВНИЗ — БЫСТРЕЕ · ESC — ПРОПУСТИТЬ': 'ДЕРЖИ ПАЛЕЦ — БЫСТРЕЕ', 'ВВЕРХ/ВНИЗ — ПЕРСОНАЖ · ВЛЕВО/ВПРАВО — УРОВЕНЬ · ESC — НАЗАД': 'КОСНИСЬ СПИСКА ИЛИ ВЕДИ ПАЛЬЦЕМ',
    'СТРЕЛЯЙ! ВВЕРХ / ВНИЗ + СТРЕЛКА — ПО ДИАГОНАЛИ': 'СТРЕЛЯЙ ВВЕРХ, ВНИЗ И ПО ДИАГОНАЛИ!',
  };
  const RULE = [[/^ENTER [—-] .*/i, 'КОСНИСЬ ЭКРАНА'], [/^Esc — пропустить.*/i, ''], [/^M — звук.*/, ''], [/^\S.* — ДАЛЬШЕ$/, 'КОСНИСЬ ЭКРАНА — ДАЛЬШЕ'],
    [/^СТРЕЛКИ — ВЫБОР .*/, 'ВЕДИ ПАЛЕЦ К ОРУЖИЮ И ОТПУСТИ'], [/ ?\([XC]\)/g, ''], [/Автомат: X — /, 'Автомат: кнопка огня — '],
    [/^Стрелки — руль\..*/, 'Слева — руль. Справа — газ и тормоз. Пули — Вова стреляет, газ жмётся сам. Облако — газовая граната. Кнопка P — ручник. Рупор — гудок.']];
  const memo = new Map();
  T.tx = s => {
    if (typeof s !== 'string' || !T.on) return s;
    let r = memo.get(s); if (r != null) return r;
    r = EXACT[s]; if (r == null) { r = s; for (const [a, b] of RULE) r = r.replace(a, b); }
    if (memo.size > 800) memo.clear(); memo.set(s, r); return r;
  };
  const text0 = G.text, wrap0 = G.wrap;
  G.text = function (s, x, y, o) { if (T.on && typeof s === 'string') { s = T.tx(s); if (!s) return; } return text0(s, x, y, o); };
  G.wrap = function (s, w, z) { return wrap0(T.tx(s), w, z); };

  // ---------- кнопки на экране ----------
  const els = {};
  const side = (x, left) => (left ? SA.l + x * T.u : VW - SA.r - x * T.u), bot = y => VH - SA.b * 0.5 - y * T.u;
  const padC = () => ({ x: side(mid() ? 126 : 118, !T.set.left), y: bot(mid() ? 98 : 88) });     // центр крестовины
  const place = b => {
    const u = T.u, m = T.set.left, s = SLOT[b.slot], S = 46 * Math.min(1.2, u);
    if (s) return { x: side(s[0], m), y: bot(s[1]), d: s[2] * u };
    const bar = Math.max(0, RC.left);
    switch (b.slot) {
      case 'pause': return bar - SA.r > S + 6 ? { x: VW - SA.r - S / 2 - 4, y: SA.t + S / 2 + 8, d: S } : RC.top > S + 6 ? { x: VW - SA.r - S / 2 - 10, y: RC.top / 2, d: S } : isL(lvOf(), 8) ? { x: su(WIDE - 22 - (G.wide && G.wide.inset ? G.wide.inset()[1] : 0)), y: RC.top + RC.height * 0.18, d: S * 0.84 } : { x: su(204 + (G.wide && G.wide.inset ? G.wide.inset()[0] : 0)), y: Math.max(RC.top, SA.t) + S * 0.42 + 3, d: S * 0.84 };     // на ур. 8 сверху шкалы двух боссов
      case 'skip': { const top = Scene.active && !tutPl() ? !!(Scene.dialog && Scene.dialogTop === false) || !Scene.dialog && Scene.dialogTop === false : !tutPl(); return { x: VW - SA.r - S * 0.75 - 4, y: top || tutPl() ? Math.max(SA.t, 2) + S * 0.65 : VH - SA.b - S * 0.65 - 2, d: S * 1.1 }; }
      case 'back': return { x: SA.l + 36 * u, y: SA.t + 34 * u, d: 54 * u };
      case 'ok': return { x: VW - SA.r - 42 * u, y: VH - SA.b - 42 * u, d: 66 * u };
      case 'gl': return { x: side(70, true), y: bot(74), d: 104 * u };
      case 'gr': return { x: side(70, false), y: bot(74), d: 104 * u };
      case 'ml': return { x: side(96, !m) - 42 * u, y: bot(170), d: 72 * u };
      case 'mr': return { x: side(96, !m) + 42 * u, y: bot(170), d: 72 * u };
      case 'mf': return { x: side(72, !m), y: bot(74), d: 104 * u };
      case 'mg': return { x: side(172, !m), y: bot(62), d: 68 * u };
    }
    return { x: 60, y: 60, d: 60 };
  };
  const ARW1 = { left: [-66, -2, 88], right: [66, -2, 88], up: [0, -64, 66], down: [0, 54, 62] }, ARW2 = { left: [-80, 0, 78], right: [80, 0, 78], up: [0, -76, 60], down: [0, 68, 56] };     // от центра крестовины; ARW2 — с ручкой стика посередине
  const setPos = (e, x, y, d) => { e.style.left = (x - d / 2) + 'px'; e.style.top = (y - d / 2) + 'px'; e.style.width = e.style.height = d + 'px'; };

  function render(L) {
    const want = L.b.map(b => Object.assign(b, place(b), { sys: ['pause', 'skip', 'back', 'ok'].includes(b.slot) })), u = T.u, pc = padC(), hr = lvOf() && L.kind !== 'mg' ? hero(lvOf()) : null;
    if (L.pad === 'h' && !floatStick()) for (const k of ['left', 'right']) want.push({ id: 'pad:' + k, pad: k, ic: k, x: pc.x + (k === 'left' ? -58 : 58) * u, y: bot(72), d: 100 * u });
    else if (L.pad && !floatStick()) { const A = mid() ? ARW2 : ARW1; for (const k in A) want.push({ id: 'pad:' + k, pad: k, ic: k, x: pc.x + A[k][0] * u, y: pc.y + A[k][1] * u, d: A[k][2] * u }); }
    const seen = {};
    for (const b of want) {
      seen[b.id] = 1;
      let e = els[b.id];
      if (!e) {
        e = els[b.id] = { n: el('div', 'tb', box), bd: '', cp: '' };
        if (b.draw) { e.cv = el('canvas', null, e.n); e.cv.width = e.cv.height = 96; } else e.n.innerHTML = svg(b.ic);
        if (b.flip) e.n.firstChild.style.transform = 'scaleX(-1)';
        e.b = el('b', null, e.n); e.b.style.display = 'none'; e.i = el('i', null, e.n); e.i.style.display = 'none';
      }
      const hid = hr && Math.abs(b.x - hr.x) < b.d / 2 + hr.w * 0.5 && b.y + b.d / 2 > hr.y0 && b.y - b.d / 2 < hr.y1;
      const pos = [b.x, b.y, b.d, T.set.op, !!b.act, !!b.off, hid].join();
      if (e.pos !== pos) {
        e.pos = pos; setPos(e.n, b.x, b.y, b.d); e.n.style.opacity = hid ? Math.min(b.act ? 0.55 : 0.3, T.set.op) : b.act ? Math.max(0.85, T.set.op) : T.set.op;
        e.n.classList.toggle('off', !!b.off); e.n.classList.toggle('act', !!b.act); e.n.classList.toggle('lf', b.x > VW * 0.5); e.n.classList.toggle('lm', b.x <= VW * 0.5);
      }
      const bd = b.badge || '', cp = b.cap || '';
      if (e.bd !== bd) { e.bd = bd; e.b.textContent = bd; e.b.style.display = bd ? '' : 'none'; }
      if (e.cp !== cp) { e.cp = cp; e.i.textContent = cp; e.i.style.display = cp ? '' : 'none'; }
      if (b.draw && e.cv && (e.wid !== b.wid || (e.wn = (e.wn || 0) + 1) % 60 === 0)) { e.wid = b.wid; const c = e.cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 96, 96); c.setTransform(2.5, 0, 0, 2.5, 48, 48); try { b.draw(c); } catch (er) {} }
    }
    for (const id in els) if (!seen[id]) { els[id].n.remove(); delete els[id]; }
    T.btns = want.filter(b => !b.pad);
  }
  // джойстик
  const stB = el('div', 'stk b', box), stK = el('div', 'stk k', box);
  const drawStick = L => {
    const fl = floatStick(), show = L.pad && (fl || (mid() && L.pad === 'all')), d = 132 * T.u;
    stB.style.display = show && fl ? '' : 'none'; stK.style.display = show ? '' : 'none';
    if (show) {
      const p = [...T.ptr.values()].find(p => p.kind === 'pad'), c = p && fl ? p.c : padC(); let kx = 0, ky = 0;
      if (p) { kx = p.x - c.x; ky = L.pad === 'h' ? 0 : p.y - c.y; const l = Math.hypot(kx, ky), m = fl ? d * 0.42 : 38 * T.u; if (l > m) { kx *= m / l; ky *= m / l; } }
      setPos(stB, c.x, c.y, d); setPos(stK, c.x + kx, c.y + ky, (fl ? 62 : 60) * T.u); stB.style.opacity = T.set.op * 0.9; stK.style.opacity = T.set.op;
    }
    // ур. 8: стик прицела под правым пальцем
    const a = L.kind === 'aim'; aB.style.display = aK.style.display = a ? '' : 'none'; if (!a) return;
    const q = [...T.ptr.values()].find(p => p.kind === 'astk'), c = q ? q.c : aimC(), R = 66 * T.u; let kx = 0, ky = 0;
    if (q) { kx = q.x - c.x; ky = q.y - c.y; const l = Math.hypot(kx, ky); if (l > R * 0.86) { kx *= R * 0.86 / l; ky *= R * 0.86 / l; } }
    setPos(aB, c.x, c.y, R * 2); setPos(aK, c.x + kx, c.y + ky, 64 * T.u); aB.style.opacity = T.set.op * 0.9; aK.style.opacity = T.set.op;
  };
  const aB = el('div', 'stk b', box), aK = el('div', 'stk k', box); aK.innerHTML = '<svg viewBox="0 0 24 24" style="width:100%;height:100%"><path d="M12 4v5M12 15v5M4 12h5M15 12h5" stroke="#14161a" stroke-width="2" fill="none"/></svg>';
  const aimC = () => ({ x: side(92, T.set.left), y: bot(92) });
  // прицел: чем дальше отклонён стик, тем быстрее; над врагом — медленнее (легче поймать)
  let aimT = 0;
  const aimStick = () => {
    const dt = U.clamp(G.t - aimT, 0, 0.05); aimT = G.t; const q = [...T.ptr.values()].find(p => p.kind === 'astk'), lv = lvOf(); if (!q || !lv || !dt) return;
    const R = 58 * T.u, dx = (q.x - q.c.x) / R, dy = (q.y - q.c.y) / R, l = Math.hypot(dx, dy); if (l < 0.12) return;
    const m = Math.min(1, (l - 0.12) / 0.88), cx = lv.cx + lv.cam, over = lv.foes && lv.foes.some(f => { if (f.dead || f.gone || !f.box) return false; const b = f.box(); return cx > b[0] - 6 && cx < b[0] + b[2] + 6 && lv.cy > b[1] - 6 && lv.cy < b[1] + b[3] + 6; });
    const v = (70 + 400 * m * m) * (m > 0.05 ? 1 : 0) * (over ? 0.55 : 1) * dt, M = L8.mouse;
    M.x = U.clamp(lv.cx + dx / l * v, 0, 640); M.y = U.clamp(lv.cy + dy / l * v, 0, H); M.moved = true;
  };

  // ---------- касания ----------
  const hitBtn = (x, y, k = 1.22) => { let best = null, bd = 1e9; for (const b of T.btns) { const d = Math.hypot(x - b.x, y - b.y) / (Math.max(b.d, 44) / 2); if (d < k && d < bd) { bd = d; best = b; } } return best; };
  const inPad = (x, y) => {
    if (!T.L || !T.L.pad) return false; const u = T.u, c = padC(), half = T.set.left ? x > VW * 0.56 : x < VW * 0.44;
    if (floatStick()) return half && y > VH * 0.3;
    return half && (Math.hypot(x - c.x, y - c.y) < 172 * u || (Math.abs(x - c.x) < 150 * u && y > c.y - 60 * u));
  };
  const padDirs = p => {
    const st = floatStick() && p.c; if (T.L.pad === 'h') { const d = p.x - (st ? p.c.x : padC().x); return Math.abs(d) < (st ? 14 * T.u : 1) ? [] : d < 0 ? ['left'] : ['right']; }
    const c = st ? p.c : padC(), dx = p.x - c.x, dy = p.y - c.y, l = Math.hypot(dx, dy); if (l < 16 * T.u) return [];
    const o = [], ax = Math.abs(dx) / l, ay = Math.abs(dy) / l; if (ax > 0.5) o.push(dx < 0 ? 'left' : 'right'); if (ay > 0.5) o.push(dy < 0 ? 'up' : 'down'); return o;     // по ±30° на прямые, между ними — диагональ
  };
  const inAim = (x, y) => (T.set.left ? x < VW * 0.4 : x > VW * 0.6) && y > VH * 0.42;     // зона стика прицела; выше и левее — прицел прямо под палец
  const buzz = () => { if (T.set.vib && navigator.vibrate) try { navigator.vibrate(9); } catch (e) {} };
  const pulse = (acts, ms = 70) => { for (const a of acts) { if (!T.cur.has(a)) I.release(a); I.press(a); } I.lastDevice = 'touch'; setTimeout(() => { for (const a of acts) if (!T.cur.has(a)) I.release(a); }, ms); };
  const bOf = p => (p.kind === 'btn' && p.b ? T.btns.find(b => b.id === p.b) : null);
  function sync() {
    const want = new Set(), held = new Set();
    for (const p of T.ptr.values()) {
      if (p.kind === 'pad' && T.L && T.L.pad) for (const a of padDirs(p)) { want.add(a); held.add('pad:' + a); }
      const b = bOf(p); if (b) { held.add(b.id); if (!b.once) for (const a of b.a) want.add(a); }
      if (p.kind === 'hold') want.add('down');
    }
    if (want.has('down') && T.L && T.L.pad === 'h') want.delete('up');     // тормоз главнее газа
    for (const a of want) if (!T.cur.has(a)) { T.cur.add(a); I.press(a); I.lastDevice = 'touch'; }
    for (const a of [...T.cur]) if (!want.has(a)) { T.cur.delete(a); I.release(a); }
    for (const id in els) if (els[id].on !== held.has(id)) { els[id].on = held.has(id); els[id].n.classList.toggle('on', els[id].on); }
  }
  T.clear = () => { T.ptr.clear(); sync(); if (typeof L8 !== 'undefined') L8.mouse.down = false; };
  const aim = p => { const M = L8.mouse; M.x = U.clamp(lx(p.x), 0, W); M.y = U.clamp(ly(p.y - 44 * T.u), 0, H); M.moved = true; };     // прицел чуть выше пальца — цель не закрыта
  const wheelSel = p => {
    const n = WeaponWheel.ws.list.length, w = n * 60 - 8, x = lu(p.x), y = ly(p.y), x0 = WIDE / 2 - w / 2; if (y < 80 || y > 280 || x < x0 - 30 || x > x0 + w + 30) return false;
    const i = U.clamp(Math.floor((x - x0) / 60), 0, n - 1); if (WeaponWheel.sel !== i) { WeaponWheel.sel = i; Sound.play('blip', 1000); buzz(); } return true;
  };
  function down(id, x, y) {
    Sound.unlock(); tick();
    const p = { x, y, x0: x, y0: y, mv: 0 }; T.ptr.set(id, p);
    if (WeaponWheel.open) { p.kind = 'wheel'; wheelSel(p); return; }
    const b = hitBtn(x, y);
    if (b) { p.kind = 'btn'; p.b = b.id; buzz(); if (b.slot === 'skip' && Scene.active) { p.b = null; if (Scene.t > 0.3) Scene.fast = true; }     // на ур. 8–9 «пауза» в сцене открыла бы меню
      if (b.once) pulse(b.a, 90); }
    else if (inPad(x, y)) { p.kind = 'pad'; p.c = { x, y }; }
    else if (T.L.kind === 'aim' && inAim(x, y)) { p.kind = 'astk'; const c = aimC(); p.c = Math.hypot(x - c.x, y - c.y) < 70 * T.u ? c : { x, y }; }
    else if (T.L.kind === 'aim') { p.kind = 'aim'; aim(p); L8.mouse.down = true; L8.mouse.click = true; }
    else p.kind = T.L.kind === 'credits' ? 'hold' : 'tap';
    sync();
  }
  function move(id, x, y) {
    const p = T.ptr.get(id); if (!p) return; const dy = y - p.y; p.x = x; p.y = y; p.mv = Math.max(p.mv, Math.hypot(x - p.x0, y - p.y0));
    if (p.kind === 'btn') {
      const b = bOf(p);
      if (b && b.wheel && WeaponWheel.open) { wheelSel(p); return; }
      if (!(b && (b.sys || b.once || (b.wheel && WeaponWheel.holdT > 0)))) {     // скольжение пальца между кнопками
        const h = hitBtn(x, y, 1.05); if (h && !h.sys && !h.once && h.id !== p.b) { p.b = h.id; buzz(); } else if (b && !h && Math.hypot(x - b.x, y - b.y) > b.d * 0.85) p.b = null;
      }
    } else if (p.kind === 'pad') { if (floatStick()) { const r = 58 * T.u, ex = x - p.c.x, ey = y - p.c.y, l = Math.hypot(ex, ey); if (l > r) { p.c.x += ex * (1 - r / l); p.c.y += ey * (1 - r / l); } } }
    else if (p.kind === 'aim') aim(p);
    else if (p.kind === 'astk') { const r = 78 * T.u, ex = x - p.c.x, ey = y - p.c.y, l = Math.hypot(ex, ey); if (l > r) p.c = { x: p.c.x + ex * (1 - r / l), y: p.c.y + ey * (1 - r / l) }; }
    else if (p.kind === 'wheel') { if (WeaponWheel.open) wheelSel(p); }
    else if (p.kind === 'tap' && T.L.kind === 'bestiary' && lx(p.x0) < 212) {
      p.ay = (p.ay || 0) - dy; const st = RC.height / H * 13, n = Math.trunc(p.ay / st); if (n) { p.ay -= n * st; Extras.moveRow(n); }
    }
    sync();
  }
  function up(id, cancel) {
    const p = T.ptr.get(id); if (!p) return; T.ptr.delete(id); Sound.unlock();
    if (p.kind === 'aim') L8.mouse.down = [...T.ptr.values()].some(q => q.kind === 'aim');
    if (p.kind === 'wheel' && !cancel && WeaponWheel.open && wheelSel(p)) pulse(['jump'], 30);
    sync();
    if (p.kind === 'tap' && !cancel) tap(p);
    if (p.kind === 'hold' && !cancel && p.mv < 24) pulse(['start'], 50);
    if (!cancel) goFull();
  }
  function tap(p) {
    const x = lx(p.x), y = ly(p.y), dx = p.x - p.x0, dy = p.y - p.y0, sw = Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy), st = App.state, start = () => pulse(['start'], 50);
    if (st === 'title') { if (p.mv < 24 && G.titlePick(x,y)) start(); return; }
    if (st === 'shop') { if (p.mv < 24) Shop.tap(x,y); return; }
    if (st === 'levels' || st === 'difficulty') {
      if (sw) { pulse([dx < 0 ? 'right' : 'left'], 30); return; }
      if (p.mv > 24) return;
      const lv = st === 'levels', xx = x - G.mx, j = Math.floor((xx - 11) / 205); if (j < 0 || j > 2 || y < 46 || y > 324) { if (lv && xx < 11) pulse(['left'], 30); else if (lv && xx > 626) pulse(['right'], 30); return; }
      const i = (lv ? U.clamp(App.lvlSel - 1, 0, Math.max(0, LEVELS.length - 3)) : 0) + j, key = lv ? 'lvlSel' : 'diffSel';
      if (App[key] === i) start(); else { App[key] = i; Sound.play('select'); } return;
    }
    if (st === 'bestiary') { if (sw && x > 212) pulse([dx < 0 ? 'right' : 'left'], 30); else if (p.mv < 14 && x < 208 && y > 26) Extras.pickRow(Math.floor((y - 27) / 13)); return; }
    if (T.L.kind === 'cine' || p.mv > 60 || T.L.kind === 'mg' && !(lvOf() && lvOf().run.menu)) return;     // катсцену-фильм случайное касание не пропускает
    const lv = lvOf(), run = lv && lv.run;
    if (run && run.menu) { const m = run.menu, i = Math.floor((y - 110) / 18); if (Math.abs(x - G.viewW / 2) < 130 && i >= 0 && i < m.items.length) { m.sel = i; pulse(['jump'], 30); } return; }
    start();
  }
  // мышь в принудительном режиме (?touch) и эмуляторе ведёт себя как палец
  const asTouch = e => e.pointerType !== 'mouse' || FORCE || COARSE;
  box.addEventListener('pointerdown', e => { if (!asTouch(e)) { mode(false); return; } e.preventDefault(); try { box.setPointerCapture(e.pointerId); } catch (er) {} down(e.pointerId, e.clientX, e.clientY); });
  box.addEventListener('pointermove', e => { if (!asTouch(e)) { mode(false); return; } move(e.pointerId, e.clientX, e.clientY); });
  box.addEventListener('pointerup', e => up(e.pointerId)); box.addEventListener('pointercancel', e => up(e.pointerId, true));
  // первое касание на устройстве с мышью — включаем слой
  canvas.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !T.on) { mode(true); Sound.unlock(); } });
  const noGhost = e => { if (T.on && !(e.target.closest && e.target.closest('.tpan')) && e.cancelable) e.preventDefault(); };     // без зума, прокрутки и «призрачных» кликов мышью
  for (const n of ['touchstart', 'touchmove', 'touchend']) document.addEventListener(n, noGhost, { passive: false });
  for (const n of ['contextmenu', 'selectstart', 'dragstart', 'gesturestart', 'dblclick']) document.addEventListener(n, e => { if (T.on) e.preventDefault(); });
  window.addEventListener('blur', () => { if (T.on) T.clear(); });
  const autoPause = () => { const lv = lvOf(); if (lv && lv.canPause && !App.paused && !Scene.active && !lv.loading && !lv.dead) { App.paused = true; App.pauseSel = 0; } };
  document.addEventListener('visibilitychange', () => { if (document.hidden && T.on) { T.clear(); autoPause(); } });
  const remeasure = () => { fitCanvas(); measure(); if (T.on && VH > VW) { T.clear(); autoPause(); } };
  for (const n of ['resize', 'orientationchange']) window.addEventListener(n, () => { remeasure(); setTimeout(remeasure, 120); setTimeout(remeasure, 450); });
  if (window.visualViewport) visualViewport.addEventListener('resize', remeasure);

  // ---------- полный экран и поворот ----------
  let fullAsked = !COARSE || FORCE;
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  const canFs = () => !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
  T.full = async on => {
    const d = document.documentElement;
    try {
      if (on) { await (d.requestFullscreen ? d.requestFullscreen({ navigationUI: 'hide' }) : d.webkitRequestFullscreen()); if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape'); }
      else await (document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen());
    } catch (e) {}
  };
  const goFull = () => { if (fullAsked) return; fullAsked = true; if (!fsEl() && canFs() && !navigator.standalone) T.full(true); };
  for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, () => { remeasure(); panKey = null; });

  // ---------- панель паузы и настроек ----------
  let panKey = null;
  const bt = (par, txt, fn, cls) => { const b = el('div', 'bt ' + (cls || ''), par, txt); b.addEventListener('click', e => { e.preventDefault(); Sound.unlock(); Sound.play('select'); fn(); panKey = null; tick(); }); return b; };
  const pct = v => Math.round(v * 100) + '%';
  function panel() {
    const st = !T.on ? '' : App.state === 'play' && App.paused ? 'pause' : App.state === 'controls' ? 'controls' : '';
    const key = st + (st && JSON.stringify(T.set) + Sound.muted + !!fsEl() + VW + 'x' + VH); if (key === panKey) return; panKey = key;
    pan.classList.toggle('show', !!st); pan.innerHTML = ''; if (!st) return;
    el('h2', null, pan, st === 'pause' ? 'ПАУЗА' : 'УПРАВЛЕНИЕ');
    const cols = el('div', 'cols', pan), A = el('div', 'col', cols), S = el('div', 'col', cols), s = T.set;
    if (st === 'pause') {
      bt(A, 'ПРОДОЛЖИТЬ', () => { App.paused = false; }, 'main'); bt(A, 'ВЫЙТИ В МЕНЮ', () => { App.paused = false; Music.play('title'); setState('title'); });
    } else {
      const leg = el('div', 'leg', A);
      for (const [ic, t] of [['right', 'Бег, лестницы, прицел'], ['down', 'Присесть, ползти'], ['jump', 'Прыжок (держи — выше)'], ['punch', 'Удар (3 раза — апперкот)'], ['fire', 'Огонь'], ['throw', 'Бросок'], ['swap', 'Оружие (держи — выбор)'], ['roll', 'Перекат'], ['hand', 'Дверь, рычаг, укрытие']]) { el('span', null, leg, svg(ic)); el('span', null, leg, t); }
    }
    bt(A, 'ЗВУК: ' + (Sound.muted ? 'ВЫКЛ' : 'ВКЛ'), () => Sound.toggleMute());
    const seg = (name, opts) => { const r = el('div', 'row', S); el('span', null, r, name); for (const [t, on, fn] of opts) bt(r, t, () => { fn(); save(); measure(); }, on ? 'sel' : ''); };
    const step = (name, k, d, lo, hi) => { const r = el('div', 'row', S), go = q => { s[k] = U.clamp(Math.round((s[k] + q) * 100) / 100, lo, hi); save(); measure(); }; el('span', null, r, name); bt(r, '-', () => go(-d)); el('em', null, r, pct(s[k])); bt(r, '+', () => go(d)); };
    seg('ХОДЬБА', [['ВСЁ', s.move === 'both', () => { s.move = 'both'; }], ['СТРЕЛКИ', s.move === 'arrows', () => { s.move = 'arrows'; }], ['СТИК', s.move === 'stick', () => { s.move = 'stick'; }]]);
    step('РАЗМЕР КНОПОК', 'size', 0.1, 0.7, 1.3); step('ЯРКОСТЬ КНОПОК', 'op', 0.1, 0.25, 0.95);
    seg('ДЛЯ ЛЕВШИ', [['НЕТ', !s.left, () => { s.left = false; }], ['ДА', s.left, () => { s.left = true; }]]);
    if (navigator.vibrate) seg('ВИБРАЦИЯ', [['НЕТ', !s.vib, () => { s.vib = false; }], ['ДА', s.vib, () => { s.vib = true; }]]);
    if (canFs()) seg('ВЕСЬ ЭКРАН', [['НЕТ', !fsEl(), () => T.full(false)], ['ДА', !!fsEl(), () => T.full(true)]]);
    if (st === 'controls') bt(S, 'НАЗАД', () => setState('title'), 'main');
    // вписать в экран
    pan.style.transform = 'translate(-50%,-50%)'; const k = Math.min(1.3, (VH - 10) / pan.offsetHeight, Math.max(Math.min((VW - SA.l - SA.r - 10) / pan.offsetWidth, 0.8), (VW - SA.l - SA.r) * (st === 'pause' ? 0.58 : 0.8) / pan.offsetWidth));     // на паузе по бокам видны кнопки — сразу понятно, как их меняют настройки pan.style.transform = 'translate(-50%,-50%) scale(' + k + ')';
  }

  // ---------- цикл ----------
  function mode(on) {
    if (T.on === on) return; T.on = on; document.body.classList.toggle('touch', on); memo.clear();
    if (on) { I.lastDevice = 'touch'; measure(); } else { T.clear(); panKey = null; panel(); }
  }
  T.mode = mode;
  function tick() {
    if (T.on && I.lastDevice !== 'touch') mode(false);     // взял клавиатуру или геймпад
    if (!T.on) return;
    const r = canvas.getBoundingClientRect(); if (r.width !== RC.width || r.left !== RC.left || r.top !== RC.top || innerWidth !== VW || innerHeight !== VH) measure();
    const L = T.L = layout(); T.kind = L.kind;
    render(L); aimStick(); drawStick(L); panel();
    for (const p of T.ptr.values()) {
      if (p.kind === 'btn' && p.b && !T.btns.some(b => b.id === p.b)) { const slot = p.b.split(':')[0], nb = T.btns.find(b => b.slot === slot && !b.sys && !b.once); if (nb) p.b = nb.id; }     // кнопка сменилась под пальцем (удар -> огонь); исчезла (пейджер, сцена) — вернётся, если палец не отпущен
      if (p.kind === 'aim') { if (L.kind === 'aim') L8.mouse.moved = true; else { p.kind = 'none'; L8.mouse.down = false; } }     // прицел держится под пальцем
    }
    sync();
  }
  T.tick = tick;
  (function loop() { try { tick(); } catch (e) { if (!T.err) { T.err = e; console.error(e); } } requestAnimationFrame(loop); })();
  if (FORCE || COARSE) mode(true);
})();
