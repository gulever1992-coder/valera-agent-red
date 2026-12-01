'use strict';
// ============ ШИРОКИЙ КАДР (телефон без чёрных полос) ============
// WIDE (engine.js) — ширина холста по форме экрана; на ПК 640 и этот файл ничего не делает.
// Режимы показа: native — уровень сам рисует W = WIDE (видно больше по бокам); fit — уровень собран ровно под 640 (комнаты, арены, сценки):
// фон растягивается на всю ширину, а герои, текст, HUD и окна реплик сохраняют пропорции (обратное сжатие вокруг своей точки); cine — фильмы ур. 10.
(() => {
  const Wd = G.wide = { on: WIDE > 640, mode: 'native' };
  G.mx = (WIDE - 640) / 2;
  if (!Wd.on) return;
  const K = WIDE / 640, CY = 1 + (K - 1) * 0.55;     // CY — фильмы ур. 10 немного увеличены и по высоте (срезаются чёрные кинополосы), чтобы не растягивать лица
  const mode = () => {
    const lv = App.level; if (App.state !== 'play' || !lv) return 'native';
    const id = Pager.levelId(lv);
    switch (id) {
      case 2: case 5: return lv.mode === 'scene' ? 'fit' : 'native';
      case 3: return lv.mode === 'run' ? 'native' : 'fit';
      case 4: return lv.mode === 'stage' && lv.stage && lv.stage.W > WIDE ? 'native' : 'fit';
      case 6: return 'native';
      case 7: return lv.mode === 'run' && lv.run && lv.run.D && lv.run.D.w >= WIDE ? 'native' : 'fit';
      case 9: return ['lab', 'tun', 'sanya', 'shut'].includes(lv.partName) ? 'native' : 'fit';
      case 10: return lv.P && lv.P.cine ? 'cine' : 'fit';
    }
    return 'fit';
  };
  const playW = () => (App.state === 'play' && Wd.mode === 'native' ? WIDE : 640);
  G.wideUpdate = () => { Wd.mode = mode(); W = playW(); };
  G.wideDraw = c => {
    const m = Wd.mode = mode(); W = m === 'native' ? WIDE : 640; G.KX = m === 'native' ? 1 : K; G.TX = m === 'cine' ? CY / K : 1 / G.KX; G.viewW = W;
    if (m === 'fit') c.setTransform(2 * K, 0, 0, 2, 0, 0); else if (m === 'cine') c.setTransform(2 * K, 0, 0, 2 * CY, 0, -(CY - 1) * H);
    wrapFoes();
  };
  // после уровня: пейджер, меню оружия, пауза — обычный широкий холст
  G.wideUi = c => { c.setTransform(2, 0, 0, 2, 0, 0); W = WIDE; G.KX = G.TX = 1; };
  G.wideEnd = () => { G.KX = G.TX = 1; W = playW(); };
  // кусок интерфейса внутри растянутого кадра — без растяжения, на всю ширину
  const ui = (c, fn, dx = 0) => {
    if (c !== ctx) return fn();
    const w = W, kx = G.KX, tx = G.TX; c.save(); if (kx !== 1) c.setTransform(2, 0, 0, 2, 0, 0); if (dx) c.translate(dx, 0); W = WIDE; G.KX = G.TX = 1;
    try { return fn(); } finally { W = w; G.KX = kx; G.TX = tx; c.restore(); }
  };
  // сжать обратно вокруг x (герои, боссы)
  const keep = (c, x, fn) => {
    if (G.KX === 1 || c !== ctx) return fn();
    const tx = G.TX, kx = G.KX; c.save(); c.translate(x, 0); c.scale(tx, 1); c.translate(-x, 0); G.KX = G.TX = 1;
    try { return fn(); } finally { G.KX = kx; G.TX = tx; c.restore(); }
  };
  Wd.ui = ui; Wd.keep = keep;
  // отступ HUD от выреза камеры и скруглённых углов, логические px
  let insL = 8, insR = 8, insT = -9;
  const ins = () => {
    if (Math.abs(G.t - insT) < 0.5) return; insT = G.t;
    const r = canvas.getBoundingClientRect(), k = WIDE / Math.max(1, r.width), sa = G.Touch && G.Touch.safe ? G.Touch.safe() : { l: 0, r: 0 };
    insL = Math.max(8, (sa.l - r.left) * k + 4); insR = Math.max(8, (sa.r - (innerWidth - r.right)) * k + 4);
  };
  const wrapUi = (o, name, dx) => { const f = o[name]; o[name] = function (c, ...a) { ins(); return ui(c, () => f.call(this, c, ...a), dx ? dx() : 0); }; };
  wrapUi(HUD, 'drawLeft', () => insL); wrapUi(HUD, 'sub', () => insL); wrapUi(HUD, 'drawRight', () => -insR);
  wrapUi(Scene, 'drawDialog'); wrapUi(G, 'bigTitle'); wrapUi(Game, 'drawHint');
  const bub = G.drawBubble; G.drawBubble = function (c, x, ...a) { const k = G.KX; return k === 1 ? bub.call(G, c, x, ...a) : ui(c, () => bub.call(G, c, x * k, ...a)); };
  const text0 = G.text; G.text = function (s, x, y, o) {
    if (G.KX === 1) return text0(s, x, y, o);
    ctx.save(); ctx.translate(x, 0); ctx.scale(G.TX, 1); text0(s, 0, y, o); ctx.restore();
  };
  const anim0 = Spr.drawAnim; Spr.drawAnim = function (c, set, name, t, x, ...a) { return keep(c, x, () => anim0.call(Spr, c, set, name, t, x, ...a)); };
  const spr8 = L8.spr; L8.spr = function (c, sh, i, x, ...a) { return keep(c, x, () => spr8(c, sh, i, x, ...a)); };
  const wrapAt = (o, name) => { const f = o && o[name]; if (typeof f !== 'function' || f._k) return; const g = o[name] = function (c, ...a) { return keep(c, this.x, () => f.call(this, c, ...a)); }; g._k = 1; };
  wrapAt(L9.PARTS.lab, 'drawValera'); wrapAt(L10.PARTS.jet, 'drawValera'); wrapAt(L10.PARTS.sea, 'drawValera');
  function wrapFoes() {
    const lv = App.level, id = lv && App.state === 'play' ? Pager.levelId(lv) : 0; if ((id !== 9 && id !== 10) || !lv.P || G.KX === 1) return;
    const P = lv.P.x == null ? L9.PARTS.lab : lv.P; for (const f of P.foes || []) if (f && f.x != null) wrapAt(f, 'draw');
    if (id === 10 && P.B) { wrapAt(P.B, 'draw'); wrapAt(P.B, 'drawOver'); }
  }
  // константы ширины, посчитанные при загрузке
  Object.defineProperty(L3, 'VW', { get: () => W, configurable: true });
  // комнаты ур. 7 собираются под 640
  const load0 = V4.Run.prototype.load; V4.Run.prototype.load = function (...a) { const w = W; W = 640; try { return load0.apply(this, a); } finally { W = w; } };
})();
