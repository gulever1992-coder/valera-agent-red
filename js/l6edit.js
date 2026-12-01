'use strict';
// ============ РЕДАКТОР УРОВНЯ 6 (?edit6) ============
// Простой редактор для владельца: двигать объекты мышью, добавлять/удалять врагов и декор,
// дорисовывать/подрезать готовые спрайты кистями. Сохранение — js/l6_layout.js и сами картинки
// через tools/p6/edit6_server.py (порт 8806). Это UI-инструмент: сам ничего не рисует в игре.
const L6Edit = (() => {
  const E = { on: false, cam: 0, mode: 'obj', sel: null, undo: [], redo: [], dirty: false, cat: 'foes' };
  const SRV = location.port === '8806' ? '' : 'http://127.0.0.1:8806';
  const GY = () => L6.GROUND;
  const NAMES = {
    foes: { amanita: 'Мухомор', crow: 'Ворона', yeti: 'Йети', rose: 'Роза', nettle: 'Крапива', mowgli: 'Маугли', beaver: 'Бобёр', viper: 'Гадюка' },
    plats: { hill: 'Холм', moss: 'Кочка', log: 'Бревно', log2: 'Бревно-2', stump: 'Пень', boulder: 'Валун', drift: 'Коряга', slab: 'Плита', plank: 'Доска', island: 'Островок', dn1: 'Дюна: острый гребень', dn2: 'Дюна: высокая с травой', dn3: 'Дюна: два горба', dn4: 'Дюна: с бревном', dn5: 'Дюна: крутая справа', dn6: 'Дюна: низкая длинная', dn7: 'Дюна: плоский верх', dn8: 'Дюна: куст и корни' },
    props: { mush: 'Грибы', fern: 'Папоротник', cattail: 'Камыш', sign: 'Табличка', camp: 'Костёр', tire: 'Шина', bones: 'Кости', birch: 'Берёзка' },
    pickups: { coin: 'Монета', pie: 'Пирожок', kefir: 'Кефир', growshroom: 'Гриб-рост', badge: 'Значок' },
  };
  const CATS = [['foes', 'Враги'], ['plats', 'Платформы'], ['props', 'Мелкий декор'], ['lms', 'Крупные объекты'], ['scen', 'Фон-декор'], ['pickups', 'Предметы'], ['checkpoints', 'Контр. точки']];
  const CATNAME = Object.assign(Object.fromEntries(CATS), { arenaMarks: 'Бой с боссом' });
  const run = () => App.level && App.level.run;
  const D = () => run().D;

  // ---------- рамки объектов (мировые координаты) ----------
  const frBox = (sheet, fr, x, y, sx, sy, flip) => { const f = Spr.frame(sheet, fr); if (!f) return { x: x - 20, y: y - 40, w: 40, h: 40 }; return { x: x - (flip ? f[2] - f[4] : f[4]) / 2 * sx, y: y - f[5] / 2 * sy, w: f[2] / 2 * sx, h: f[3] / 2 * sy }; };
  const BOX = {
    arenaMarks: o => o.id === 'boss' ? { x: o.x - 26, y: GY() - 104, w: 52, h: 104 } : { x: o.x - 20, y: GY() - 86, w: 40, h: 86 },
    foes: (o, i) => { const e = E.arena ? E.ar && E.ar.foes.find(f => f._fi === i) : run().world.enemies[i]; if (e) { try { const b = e.box; if (b && isFinite(b.x)) return { x: b.x - 4, y: b.y - 4, w: b.w + 8, h: b.h + 8 }; } catch (er) {} } return { x: o.x - 16, y: GY() - 60, w: 32, h: 60 }; },
    plats: o => frBox(L6.platSheet(o.name), PLATDEF[o.name] ? PLATDEF[o.name][0] : 0, o.x, GY() + 2 + L6.SINK, o.sx || 1, o.sy || 1, o.flip),
    props: o => frBox('deco6', DECO[o.kind], o.x, o.y + L6.SINK * 0.6, o.s || 1, o.s || 1),
    lms: o => frBox('lm6', o.fr, o.x, GY() + 3 + L6.SINK, o.s || 1, o.s || 1),
    scen: o => frBox(...L6.scenArt(o.fr), o.x, GY() + 3 + L6.SINK, o.s || 1, o.s || 1, o.flip),
    pickups: o => ({ x: o.x - 10, y: (o.y || GY() - 4) - 20, w: 20, h: 22 }),
    checkpoints: o => ({ x: o.x - 12, y: GY() - 64, w: 24, h: 64 }),
  };
  const ORDER = ['arenaMarks', 'pickups', 'foes', 'checkpoints', 'props', 'plats', 'lms', 'scen'];
  const label = (k, o) => k === 'arenaMarks' ? (o.id === 'boss' ? 'БОСС' : 'ВАЛЕРА (старт)') : k === 'foes' ? NAMES.foes[o.type] || o.type : k === 'plats' ? NAMES.plats[o.name] || o.name : k === 'props' ? NAMES.props[o.kind] || o.kind : k === 'pickups' ? NAMES.pickups[o.kind] || o.kind : k === 'lms' ? 'Объект ' + o.fr : k === 'scen' ? (o.fr >= 100 ? 'Фон: ' + NAMES.plats['dn' + (o.fr - 99)] : 'Фон ' + o.fr) : 'Точка';

  // видно ли объект в текущем режиме: на арене — только её объекты, на уровне — без меток боя
  const shown = (k, o) => E.arena ? o.x >= L6.ARENA_X - (k === 'plats' ? 60 : 0) : k !== 'arenaMarks';
  function setArena(on) {
    const keep = snap();
    E.arena = on; E.sel = null; E.hover = null; L6.editing = true;
    if (on) { E.camLvl = E.cam; E.cam = L6.ARENA_X; if (E.cat === 'checkpoints') E.cat = 'plats'; } else if (E.camLvl != null) E.cam = E.camLvl;
    rebuild(keep);
  }
  // вернуть арену как было задумано изначально (остальной уровень не трогаем)
  function resetArena() {
    if (!confirm('Вернуть арену босса к исходной? Остальной уровень не изменится. (Можно отменить Ctrl+Z)')) return;
    const cur = snap(), keep = window.L6LAYOUT; window.L6LAYOUT = null; const d = L6.build(); window.L6LAYOUT = keep;
    change(() => { for (const k of L6.LAYOUT_KEYS) { const m = k === 'plats' ? 60 : 0; D()[k] = k === 'arenaMarks' ? d[k] : cur[k].filter(o => o.x < L6.ARENA_X - m).concat((d[k] || []).filter(o => o.x >= L6.ARENA_X - m)); } E.sel = null; });
    say('Арена возвращена к исходной');
  }
  // ---------- состояние раскладки ----------
  const snap = () => { const d = D(), o = {}; for (const k of L6.LAYOUT_KEYS) o[k] = JSON.parse(JSON.stringify(d[k] || [])); return o; };
  function rebuild(layout) {
    const lv = App.level; window.L6LAYOUT = layout;
    lv.run = new L6.Run(lv); lv.mode = 'run'; lv.run.player.controls = false;
    lv.run.world.cam.x = E.cam; lv.run.camUp = 0; lv.run.fade = 0; lv.run.hint = null;   // уровень на паузе: без затемнения и подсказок
    E.ar = null;
    if (E.arena) { const r = lv.run; E.ar = new L6.Arena(lv, r); r.player.x = L6.arenaMark('hero').x || L6.ARENA_X + 120; r.player.y = L6.GROUND; r.player.facing = 1; r.player.setAnim('stand'); E.ar.boss.play('crossed'); }
  }
  function change(fn) { E.undo.push(snap()); if (E.undo.length > 80) E.undo.shift(); E.redo = []; fn(); rebuild(snap()); E.dirty = true; ui(); }
  function undo() { if (E.mode === 'paint') return P.undoAct(); if (!E.undo.length) return say('Отменять нечего'); E.redo.push(snap()); rebuild(E.undo.pop()); E.sel = null; E.dirty = true; ui(); say('Отменено'); }
  function redoF() { if (E.mode === 'paint') return P.redoAct(); if (!E.redo.length) return; E.undo.push(snap()); rebuild(E.redo.pop()); E.dirty = true; ui(); }

  // ---------- сохранение ----------
  async function post(path, body) { const r = await fetch(SRV + path, { method: 'POST', body }); const t = await r.text(); if (!r.ok) throw new Error(t); return t; }
  function download(name, text) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/javascript' })); a.download = name; a.click(); }
  async function save() {
    const txt = "'use strict';\n// Раскладка уровня 6 из редактора (?edit6). null — расстановка по умолчанию из L6.build.\nwindow.L6LAYOUT = " + JSON.stringify(snap()) + ';\n';
    try { say(await post('/save6', txt)); E.dirty = false; ui(); return true; }
    catch (e) { download('l6_layout.js', txt); say('Сервер редактора не запущен — файл l6_layout.js скачан. Положите его в папку игры js/ (или запустите «Редактор уровня 6.bat»).', 9); return false; }
  }

  // ---------- мышь в режиме объектов ----------
  const cv = () => document.getElementById('game');
  const toWorld = ev => { const r = cv().getBoundingClientRect(); return { x: (ev.clientX - r.left) / r.width * W + E.cam, y: (ev.clientY - r.top) / r.height * H }; };
  // под курсором: все объекты сверху вниз (слой z, затем вид). Alt+щелчок — следующий под выбранным
  const LAYERED = { props: 1, plats: 1, lms: 1, scen: 1 };
  const rank = (k, o) => { const z = k === 'plats' && L6.isFront(o) ? 90 : LAYERED[k] ? o.z || 0 : 50; return z * 100 + (ORDER.length - ORDER.indexOf(k)); };
  function hits(p) { const r = []; for (const k of ORDER) { const a = D()[k] || []; for (let i = 0; i < a.length; i++) { if (!shown(k, a[i])) continue; const b = BOX[k](a[i], i); if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) r.push({ k, i, q: rank(k, a[i]) * 1000 + i }); } } return r.sort((a, b) => b.q - a.q); }
  function hit(p, under) {
    const r = hits(p); if (!r.length) return null;
    if (under && E.sel) { const n = r.findIndex(h => h.k === E.sel.k && h.i === E.sel.i); return r[(n + 1) % r.length]; }
    return r[0];
  }
  let drag = null, lastRb = 0;
  function onDown(ev) {
    if (!E.on || E.mode !== 'obj' || ev.button === 2) return;
    const p = toWorld(ev), under = ev.altKey, top = hits(p), keep = !under && E.sel && top.find(h => h.k === E.sel.k && h.i === E.sel.i);
    const h = keep || hit(p, under);   // уже выбранный объект тащится, даже если он под другим
    if (h) { E.sel = { k: h.k, i: h.i }; const o = D()[h.k][h.i]; drag = { p0: p, o0: JSON.parse(JSON.stringify(o)), before: snap(), moved: false }; }
    else { E.sel = null; drag = { pan: true, x0: ev.clientX, cam0: E.cam }; }
    ui(); ev.preventDefault();
  }
  function onMove(ev) {
    if (!E.on || E.mode !== 'obj') return;
    if (!drag) { const h = hit(toWorld(ev)); cv().style.cursor = h ? 'grab' : 'default'; E.hover = h; return; }
    if (drag.pan) { const r = cv().getBoundingClientRect(); setCam(drag.cam0 - (ev.clientX - drag.x0) / r.width * W); return; }
    const p = toWorld(ev), dx = Math.round(p.x - drag.p0.x), dy = Math.round(p.y - drag.p0.y), k = E.sel.k, o = D()[k][E.sel.i], o0 = drag.o0;
    if (Math.abs(dx) + Math.abs(dy) > 1) drag.moved = true;
    o.x = o0.x + dx; if (E.arena) o.x = Math.max(L6.ARENA_X + 2, Math.min(L6.ARENA_X + 638, o.x));
    if (k === 'props' || k === 'pickups') o.y = Math.min(GY() + 8, (o0.y || GY() - 4) + dy);
    if (k === 'foes' && o.o && o.o.at) { o.o.at.x = o0.o.at.x + dx; o.o.at.y = o0.o.at.y + dy; }
    cv().style.cursor = 'grabbing';
    const now = performance.now(); if (now - lastRb > 50) { lastRb = now; rebuild(snap()); }
  }
  function onUp() {
    if (!drag) return;   // отпускание мыши не на уровне: панель перерисовывать нельзя — кнопка исчезнет до срабатывания click
    if (drag && !drag.pan && drag.moved) { E.undo.push(drag.before); E.redo = []; E.dirty = true; rebuild(snap()); }
    drag = null; ui();
  }
  function setCam(x) { if (E.arena) x = L6.ARENA_X; E.cam = Math.max(0, Math.min(L6.W - W, Math.round(x))); const r = run(); if (r) r.world.cam.x = E.cam; const s = document.getElementById('e6cam'); if (s) s.value = E.cam; }

  // ---------- действия с объектами ----------
  function add(k, v) {
    const x = Math.round(E.cam + W / 2);
    const o = k === 'foes' ? { type: v, x, o: {} } : k === 'plats' ? { name: v, x, sx: /^dn/.test(v) ? 0.65 : 1, sy: /^dn/.test(v) ? 0.65 : 1 } : k === 'props' ? { kind: v, x, y: GY() + 2, s: 1, back: true }
      : k === 'lms' ? { fr: +v, x, s: 1 } : k === 'scen' ? { fr: +v, x, s: +v >= 100 ? 0.45 : 0.7 } : k === 'pickups' ? { kind: v, x, y: v === 'growshroom' ? 0 : GY() - 30 } : { x };
    change(() => { D()[k].push(o); E.sel = { k, i: D()[k].length - 1 }; });
    say('Добавлено: ' + label(k, o) + '. Тащите мышью на нужное место.');
  }
  function del() { if (!E.sel) return say('Сначала щёлкните по объекту'); const { k, i } = E.sel; if (k === 'arenaMarks') return say('Босса и героя удалить нельзя, только передвинуть'); change(() => { D()[k].splice(i, 1); E.sel = null; }); say('Удалено'); }
  function scale(m) {
    if (!E.sel) return say('Сначала щёлкните по объекту'); const { k, i } = E.sel, o = D()[k][i];
    if (k === 'plats') change(() => { o.sx = +((o.sx || 1) * m).toFixed(3); o.sy = +((o.sy || 1) * m).toFixed(3); });
    else if ('s' in o || k === 'props' || k === 'lms' || k === 'scen') change(() => { o.s = +((o.s || 1) * m).toFixed(3); });
    else say('У этого объекта размер не меняется');
  }
  // ---------- слои ----------
  const LAYNAME = o => o.z == null ? 'обычный' : o.z >= 100 ? 'перед героем' : o.z <= -100 ? 'самый задний' : o.z > 0 ? 'ближе +' + o.z : o.z < 0 ? 'дальше ' + o.z : 'за героем';
  function layer(v) {
    if (!E.sel) return say('Сначала щёлкните по объекту');
    const { k, i } = E.sel; if (!LAYERED[k]) return say('Слой меняется у платформ, декора и крупных объектов');
    const o0 = D()[k][i], z0 = o0.z == null ? (k === 'plats' && L6.isFront(o0) ? 100 : 0) : o0.z;
    let z = v === 'front' ? 100 : v === 'back' ? -100 : v === 'def' ? null : Math.max(-100, Math.min(100, z0 + +v));
    if (v === '1' && z0 === -100) z = -20; if (v === '-1' && z0 === 100) z = 20;   // с края возвращаемся ближе к середине
    if (v === '1' && z > 20) z = 100; if (v === '-1' && z < -20) z = -100;
    change(() => { const o = D()[k][i]; if (z == null) delete o.z; else o.z = z; });
    say(label(k, D()[k][i]) + ': слой — ' + LAYNAME(D()[k][i]));
  }
  function dup() { if (!E.sel) return say('Сначала щёлкните по объекту'); if (E.sel.k === 'arenaMarks') return say('Босс и герой только одни'); const { k, i } = E.sel, o = JSON.parse(JSON.stringify(D()[k][i])); o.x += 40; if (o.o && o.o.at) o.o.at.x += 40; change(() => { D()[k].push(o); E.sel = { k, i: D()[k].length - 1 }; }); }

  // ---------- рисование рамок поверх игры (UI) ----------
  function overlay(c) {
    if (!E.on || E.mode !== 'obj') return;
    c.save(); c.setTransform(2, 0, 0, 2, 0, 0); c.lineWidth = 1; c.font = '7px "Press Start 2P", monospace';
    for (const k of ORDER) { const a = D()[k] || []; for (let i = 0; i < a.length; i++) {
      if (!shown(k, a[i])) continue;
      const b = BOX[k](a[i], i), sx = b.x - E.cam; if (sx + b.w < 0 || sx > W) continue;
      const sel = E.sel && E.sel.k === k && E.sel.i === i, hov = E.hover && E.hover.k === k && E.hover.i === i;
      c.strokeStyle = sel ? '#ffe24a' : k === 'arenaMarks' ? '#ff5ad0' : hov ? '#ffffff' : k === 'foes' ? 'rgba(255,90,90,.55)' : k === 'pickups' ? 'rgba(120,220,255,.55)' : 'rgba(160,255,160,.35)';
      c.lineWidth = sel ? 2 : 1; c.strokeRect(Math.round(sx) + .5, Math.round(b.y) + .5, Math.round(b.w), Math.round(b.h));
      if (sel || hov || k === 'arenaMarks') { const t = label(k, a[i]); c.fillStyle = 'rgba(0,0,0,.7)'; c.fillRect(sx, b.y - 11, t.length * 7 + 4, 10); c.fillStyle = '#fff'; c.fillText(t, sx + 2, b.y - 3); }
    } }
    c.restore();
  }

  // ---------- КИСТИ: правка картинок ----------
  const P = { img: null, path: '', sheet: null, key: null, cv: null, orig: null, zoom: 1, ox: 0, oy: 0, tool: 'brush', size: 8, color: '#6b4a2a', undo: [], redo: [], frame: null, rect: null, dirty: false };
  function imgList() {
    const L = [['⚔ Фон боя с боссом', 'img:assets/l6/arena.jpg'], ['Платформы (plat6)', 'plat6'], ['Дюны (dune6)', 'dune6'], ['Мелкий декор (deco6)', 'deco6'], ['Крупные объекты (lm6)', 'lm6'], ['Передний план (fg6)', 'fg6'], ['Предметы (items6)', 'items6']];
    const foe = ['amanita', 'amanita2', 'beaver', 'beaver2', 'crow2', 'yeti', 'yeti2', 'rose', 'rose2', 'nettle', 'nettle2', 'mowgli', 'mowgli2', 'viper'];
    for (const n of foe) if (window.SPRITES && SPRITES[n]) L.push(['Враг: ' + n, n]);
    L.push(['Дерево-ворота', 'img:assets/spr/tree_tall.png'], ['Стена-ворота', 'img:assets/spr/wall_tall.png']);
    const bg = { sky: 'Небо', city: 'Город вдали', far: 'Холмы вдали', forest: 'Лес (средний план)', bog: 'Болото (средний план)', dunes: 'Дюны (средний план)', gr_forest: 'Земля: лес', gr_bog: 'Земля: болото', gr_sand: 'Земля: песок' };
    for (const [k, t] of Object.entries(bg)) { const f = { sky: 'sky.jpg' }[k] || k + '.png'; L.push(['Фон: ' + t, 'img:assets/l6/' + f]); }
    return L;
  }
  const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = rej; i.src = src; });
  async function openImg(v) {
    if (P.dirty && !confirm('Картинка не сохранена. Открыть другую и потерять правки?')) return;
    P.sheet = v.startsWith('img:') ? null : v; P.path = P.sheet ? SPRITES[v].img : v.slice(4); P.key = v;
    say('Загружаю ' + P.path + '...');
    const im = await loadImg(P.path + '?t=' + Date.now());
    P.cv = document.createElement('canvas'); P.cv.width = im.width; P.cv.height = im.height; P.cv.getContext('2d').drawImage(im, 0, 0);
    let o = im; try { o = await loadImg(SRV + '/orig6?p=' + encodeURIComponent(P.path)); } catch (e) {}
    P.orig = document.createElement('canvas'); P.orig.width = im.width; P.orig.height = im.height; P.orig.getContext('2d').drawImage(o, 0, 0, im.width, im.height);
    P.undo = []; P.redo = []; P.frame = null; P.rect = null; P.dirty = false; fitImg(); ui(); paintDraw();
    say('Открыто: ' + P.path + (P.sheet ? '. Щёлкните по кадру с зажатым Alt, чтобы приблизить его.' : ''));
  }
  function fitImg() { const pc = document.getElementById('e6paint'); if (!pc || !P.cv) return; P.zoom = Math.min(pc.width / P.cv.width, pc.height / P.cv.height) * 0.95; P.ox = (pc.width - P.cv.width * P.zoom) / 2; P.oy = (pc.height - P.cv.height * P.zoom) / 2; }
  function zoomFrame(f) { const pc = document.getElementById('e6paint'); P.zoom = Math.min(pc.width / f[2], pc.height / f[3]) * 0.85; P.ox = pc.width / 2 - (f[0] + f[2] / 2) * P.zoom; P.oy = pc.height / 2 - (f[1] + f[3] / 2) * P.zoom; }
  const toImg = ev => { const pc = document.getElementById('e6paint'), r = pc.getBoundingClientRect(), k = pc.width / r.width; return { x: ((ev.clientX - r.left) * k - P.ox) / P.zoom, y: ((ev.clientY - r.top) * k - P.oy) / P.zoom }; };
  function paintDraw() {
    const pc = document.getElementById('e6paint'); if (!pc) return; const c = pc.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#2a2a30'; c.fillRect(0, 0, pc.width, pc.height);
    if (!P.cv) { c.fillStyle = '#ccc'; c.font = '20px sans-serif'; c.fillText('Выберите картинку в списке справа', 30, 50); return; }
    c.save(); c.translate(P.ox, P.oy); c.scale(P.zoom, P.zoom);
    const cs = 16 / P.zoom; c.fillStyle = '#3a3a44'; for (let y = 0; y < P.cv.height; y += cs * 2) for (let x = 0; x < P.cv.width; x += cs * 2) { c.fillRect(x, y, cs, cs); c.fillRect(x + cs, y + cs, cs, cs); }   // «шахматка» — видно прозрачность
    c.imageSmoothingEnabled = P.zoom < 1; c.drawImage(P.cv, 0, 0);
    c.lineWidth = 1 / P.zoom;
    if (P.sheet) for (const f of Spr.sheets[P.sheet].f) { c.strokeStyle = P.frame === f ? '#ffe24a' : 'rgba(255,255,255,.25)'; c.strokeRect(f[0], f[1], f[2], f[3]); }
    if (P.rect) { const r = P.rect; c.strokeStyle = '#ff4a4a'; c.setLineDash([6 / P.zoom, 4 / P.zoom]); c.strokeRect(Math.min(r.x0, r.x1), Math.min(r.y0, r.y1), Math.abs(r.x1 - r.x0), Math.abs(r.y1 - r.y0)); c.setLineDash([]); }
    if (P.cur && 'brush eraser restore'.includes(P.tool)) { c.strokeStyle = '#fff'; c.beginPath(); c.arc(P.cur.x, P.cur.y, P.size / 2, 0, 7); c.stroke(); }
    c.restore();
  }
  function pushUndo() { const x = P.cv.getContext('2d'); P.undo.push(x.getImageData(0, 0, P.cv.width, P.cv.height)); if (P.undo.length > 25) P.undo.shift(); P.redo = []; }
  P.undoAct = function () { if (!P.undo.length) return say('Отменять нечего'); const x = P.cv.getContext('2d'); P.redo.push(x.getImageData(0, 0, P.cv.width, P.cv.height)); x.putImageData(P.undo.pop(), 0, 0); applyLive(); paintDraw(); say('Отменено'); };
  P.redoAct = function () { if (!P.redo.length) return; const x = P.cv.getContext('2d'); P.undo.push(x.getImageData(0, 0, P.cv.width, P.cv.height)); x.putImageData(P.redo.pop(), 0, 0); applyLive(); paintDraw(); };
  function inFrame(p) { if (!P.sheet) return null; return Spr.sheets[P.sheet].f.find(f => p.x >= f[0] && p.x < f[0] + f[2] && p.y >= f[1] && p.y < f[1] + f[3]) || null; }
  function dab(p, q) {
    const x = P.cv.getContext('2d'), r = P.size / 2; x.save();
    if (P.sheet && P.frame) { x.beginPath(); x.rect(P.frame[0], P.frame[1], P.frame[2], P.frame[3]); x.clip(); }   // кисть не вылезает на соседние кадры
    x.lineCap = 'round'; x.lineWidth = P.size;
    const line = () => { x.beginPath(); x.moveTo(q.x, q.y); x.lineTo(p.x, p.y); x.stroke(); };
    if (P.tool === 'brush') { x.strokeStyle = P.color; line(); }
    else if (P.tool === 'eraser') { x.globalCompositeOperation = 'destination-out'; x.strokeStyle = '#000'; line(); }
    else if (P.tool === 'restore') { x.beginPath(); x.moveTo(q.x, q.y); x.lineTo(p.x, p.y); x.lineWidth = P.size; x.strokeStyle = '#000';
      const tmp = document.createElement('canvas'); tmp.width = P.cv.width; tmp.height = P.cv.height; const t = tmp.getContext('2d'); t.lineCap = 'round'; t.lineWidth = P.size; t.beginPath(); t.moveTo(q.x, q.y); t.lineTo(p.x, p.y); t.stroke();
      t.globalCompositeOperation = 'source-in'; t.drawImage(P.orig, 0, 0);
      x.globalCompositeOperation = 'destination-out'; x.drawImage(tmp, 0, 0); x.globalCompositeOperation = 'source-over'; x.drawImage(tmp, 0, 0); }
    x.restore(); P.dirty = true;
  }
  let pd = null;
  function pDown(ev) {
    if (!P.cv) return; const p = toImg(ev);
    if (ev.button === 1 || ev.button === 2 || P.space) { pd = { pan: true, x: ev.clientX, y: ev.clientY, ox: P.ox, oy: P.oy }; ev.preventDefault(); return; }
    const f = inFrame(p); if (f) P.frame = f;
    if (ev.altKey && f) { zoomFrame(f); paintDraw(); return; }
    if (P.tool === 'pick') { const d = P.cv.getContext('2d').getImageData(Math.floor(p.x), Math.floor(p.y), 1, 1).data; if (d[3] > 10) { P.color = '#' + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, '0')).join(''); P.tool = 'brush'; ui(); say('Цвет взят. Включена кисть.'); } return; }
    if (P.tool === 'crop' || P.tool === 'cut') { P.rect = { x0: p.x, y0: p.y, x1: p.x, y1: p.y }; pd = { rect: true }; return; }
    pushUndo(); dab(p, p); pd = { last: p }; paintDraw();
  }
  function pMove(ev) {
    if (!P.cv) return; const p = toImg(ev); P.cur = p;
    if (pd && pd.pan) { const pc = document.getElementById('e6paint'), k = pc.width / pc.getBoundingClientRect().width; P.ox = pd.ox + (ev.clientX - pd.x) * k; P.oy = pd.oy + (ev.clientY - pd.y) * k; }
    else if (pd && pd.rect) { P.rect.x1 = p.x; P.rect.y1 = p.y; }
    else if (pd) { dab(p, pd.last); pd.last = p; }
    paintDraw();
  }
  function pUp() {
    if (pd && pd.rect && P.rect) {
      const r = P.rect, x0 = Math.round(Math.min(r.x0, r.x1)), y0 = Math.round(Math.min(r.y0, r.y1)), x1 = Math.round(Math.max(r.x0, r.x1)), y1 = Math.round(Math.max(r.y0, r.y1));
      if (x1 - x0 > 2 && y1 - y0 > 2) {
        pushUndo(); const x = P.cv.getContext('2d');
        if (P.tool === 'cut') x.clearRect(x0, y0, x1 - x0, y1 - y0);
        else { const f = P.frame || (P.sheet ? null : [0, 0, P.cv.width, P.cv.height]);
          if (!f) { say('Сначала щёлкните по кадру, который подрезаете'); P.undo.pop(); }
          else { x.save(); x.beginPath(); x.rect(f[0], f[1], f[2], f[3]); x.rect(x0, y0, x1 - x0, y1 - y0); x.clip('evenodd'); x.clearRect(f[0], f[1], f[2], f[3]); x.restore(); } }
        P.dirty = true; applyLive();
      }
      P.rect = null;
    } else if (pd && !pd.pan) applyLive();
    pd = null; paintDraw(); ui();
  }
  function applyLive() {   // правка сразу видна в игре
    if (P.sheet) { Spr.sheets[P.sheet].img = P.cv; Spr.flashCache.clear(); }
    else { const n = P.path.split('/').pop().replace(/\.(png|jpg)$/, ''); for (const [k, v] of Object.entries(L6.img)) if (v && (k === n || (n === 'tree_tall' && k === 'treeT') || (n === 'wall_tall' && k === 'wallT'))) L6.img[k] = P.cv; }
  }
  async function saveImg() {
    if (!P.cv) return say('Картинка не открыта');
    try { say('Сохраняю ' + P.path + '...'); say(await post('/img6', P.path + '|' + P.cv.toDataURL('image/png'))); P.dirty = false; ui(); }
    catch (e) { const a = document.createElement('a'); a.href = P.cv.toDataURL('image/png'); a.download = P.path.split('/').pop().replace('.jpg', '.png'); a.click(); say('Сервер редактора не запущен — картинка скачана. Замените ей файл ' + P.path, 9); }
  }

  // ---------- интерфейс ----------
  let msgT = 0;
  function say(t, sec = 4) { const m = document.getElementById('e6msg'); if (m) { m.textContent = t; m.style.opacity = 1; clearTimeout(msgT); msgT = setTimeout(() => m.style.opacity = 0.55, sec * 1000); } }
  const B = (txt, fn, o = {}) => `<button class="e6b${o.on ? ' on' : ''}${o.big ? ' big' : ''}" data-f="${fn}" title="${o.t || ''}">${txt}</button>`;
  function ui() {
    const p = document.getElementById('e6panel'); if (!p) return;
    let h = `<div class="e6tabs">${B('🧱 Уровень', 'mode:obj', { on: E.mode === 'obj' && !E.arena, big: 1 })}${B('👹 Бой с боссом', 'mode:arena', { on: E.mode === 'obj' && !!E.arena, big: 1 })}${B('🖌️ Кисти', 'mode:paint', { on: E.mode === 'paint', big: 1 })}</div>`;
    h += `<div class="e6row">${B('↶ Отменить', 'undo', { t: 'Ctrl+Z' })}${B('↷ Вернуть', 'redo', { t: 'Ctrl+Y' })}</div>`;
    if (E.mode === 'obj') {
      if (E.arena) { const bm = D().arenaMarks.find(m => m.id === 'boss'); h += `<div class="e6sel">Арена боя. Розовые рамки — БОСС и ВАЛЕРА: тащите мышью. Платформы, декор, врагов и предметы добавляйте ниже.</div><div class="e6h">Здоровье босса: <b id="e6hpv">${bm.hp || 350}</b> (обычно 350)</div><input id="e6hp" type="range" min="50" max="1500" step="10" value="${bm.hp || 350}" style="width:100%"><div class="e6row">${B('🖌 Править фон боя кистью', 'arenabg')}</div>`; }
      else h += `<div class="e6h">Где я на уровне</div><input id="e6cam" type="range" min="0" max="${L6.W - W}" value="${E.cam}" style="width:100%">`;
      if (!E.arena) h += `<div class="e6row">${B('« Лес', 'go:0')}${B('Болото', 'go:3600')}${B('Дюны', 'go:9400')}${B('👹 Босс »', 'mode:arena')}</div>`;
      if (E.sel) { const o = D()[E.sel.k][E.sel.i]; h += `<div class="e6sel">Выбрано: <b>${label(E.sel.k, o)}</b> (${CATNAME[E.sel.k]}), x=${o.x}</div><div class="e6row">${B('🗑 Удалить', 'del', { t: 'Delete' })}${B('⧉ Копия', 'dup')}${E.sel.k === 'plats' || E.sel.k === 'scen' ? B('⇄ Зеркально', 'flip') : ''}${B('＋ Больше', 'sc:1.1')}${B('－ Меньше', 'sc:0.909')}</div>`;
        if (LAYERED[E.sel.k]) h += `<div class="e6h">Слой: ${LAYNAME(o)}</div><div class="e6row">${B('⏫ На передний план', 'lay:front', { on: o.z >= 100, t: 'Перед героем и врагами' })}${B('⏬ На задний план', 'lay:back', { on: o.z <= -100, t: 'За всеми объектами' })}</div><div class="e6row">${B('▲ Ближе', 'lay:1', { t: 'клавиша ]' })}${B('▼ Дальше', 'lay:-1', { t: 'клавиша [' })}${B('Как было', 'lay:def')}</div>`; }
      else h += `<div class="e6sel">Щёлкните объект в игре, чтобы выбрать. Тяните — двигать. Тяните пустое место — листать уровень.</div>`;
      h += `<div class="e6h">Добавить</div><div class="e6row">${CATS.filter(q => !E.arena || q[0] !== 'checkpoints').map(([k, t]) => B(t, 'cat:' + k, { on: E.cat === k })).join('')}</div><div class="e6row">`;
      const k = E.cat;
      if (NAMES[k]) h += Object.entries(NAMES[k]).map(([v, t]) => B('＋ ' + t, 'add:' + k + ':' + v)).join('');
      else if (k === 'lms') h += Array.from({ length: (Spr.sheets.lm6 ? Spr.sheets.lm6.f.length : 18) }, (_, i) => B('＋ ' + i, 'add:lms:' + i)).join('');
      else if (k === 'scen') h += Array.from({ length: 11 }, (_, i) => i === 6 ? '' : B('＋ ' + i, 'add:scen:' + i)).join('') + [1, 2, 3, 4, 5, 6, 7, 8].map(i => B('＋ ' + NAMES.plats['dn' + i], 'add:scen:' + (99 + i))).join('');
      else h += B('＋ Контрольная точка', 'add:checkpoints:1');
      h += `</div><div class="e6row">${B('💾 Сохранить уровень', 'save', { big: 1 })}${E.arena ? B('▶ Играть бой', 'playboss', { big: 1 }) : B('▶ Играть отсюда', 'play', { big: 1 })}</div><div class="e6row">${E.arena ? B('Вернуть арену по умолчанию', 'resetarena') : B('Вернуть расстановку по умолчанию', 'reset')}</div>`;
    } else {
      h += `<div class="e6h">Картинка</div><select id="e6img" style="width:100%"><option value="">— выберите —</option>${imgList().map(([t, v]) => `<option value="${v}"${P.key === v ? ' selected' : ''}>${t}</option>`).join('')}</select>`;
      const T = [['brush', '🖌 Кисть'], ['eraser', '🧽 Ластик'], ['pick', '💧 Пипетка'], ['restore', '↺ Вернуть из оригинала'], ['crop', '✂ Обрезать кадр рамкой'], ['cut', '▭ Стереть рамкой']];
      h += `<div class="e6h">Инструмент</div><div class="e6row">${T.map(([v, t]) => B(t, 'tool:' + v, { on: P.tool === v })).join('')}</div>`;
      h += `<div class="e6h">Размер кисти: <span id="e6sz">${P.size}</span></div><input id="e6size" type="range" min="1" max="80" value="${P.size}" style="width:100%">`;
      h += `<div class="e6h">Цвет</div><input id="e6color" type="color" value="${P.color}" style="width:100%;height:40px">`;
      h += `<div class="e6row">${B('🔍 Весь лист', 'fit')}${B('🔍 Кадр', 'zf')}</div>`;
      h += `<div class="e6row">${B('💾 Сохранить картинку', 'saveimg', { big: 1 })}</div>`;
      h += `<div class="e6sel">Колесо — приблизить. Правая кнопка или пробел — двигать лист. Alt+щелчок по кадру — приблизить кадр. Кисть не выходит за выбранный кадр.${P.dirty ? '<br><b style="color:#ffb74a">Есть несохранённые правки</b>' : ''}</div>`;
    }
    h += `<div class="e6sel" style="opacity:.75">${E.dirty ? '<b style="color:#ffb74a">Расстановка не сохранена</b><br>' : ''}Alt+щелчок — выбрать объект под другим. Клавиши [ и ] — дальше / ближе. Ctrl+Z — отменить, Ctrl+Y — вернуть, Delete — удалить, стрелки — листать.</div>`;
    p.innerHTML = h;
    const cam = document.getElementById('e6cam'); if (cam) cam.oninput = () => setCam(+cam.value);
    const hp = document.getElementById('e6hp'); if (hp) { hp.oninput = () => { document.getElementById('e6hpv').textContent = hp.value; }; hp.onchange = () => change(() => { D().arenaMarks.find(m => m.id === 'boss').hp = +hp.value; }); }
    const si = document.getElementById('e6img'); if (si) si.onchange = () => si.value && openImg(si.value);
    const sz = document.getElementById('e6size'); if (sz) sz.oninput = () => { P.size = +sz.value; document.getElementById('e6sz').textContent = P.size; };
    const col = document.getElementById('e6color'); if (col) col.oninput = () => { P.color = col.value; };
    document.getElementById('e6paint').style.display = E.mode === 'paint' ? 'block' : 'none';
  }
  async function act(f) {
    const [a, b, c] = f.split(':');
    if (a === 'mode') { if (b === 'obj' && E.arena) setArena(false); if (b === 'arena') { if (!E.arena) setArena(true); E.mode = 'obj'; } else E.mode = b; setCam(E.cam); ui(); if (b === 'paint') { fitImg(); paintDraw(); } }
    else if (a === 'undo') undo(); else if (a === 'redo') redoF();
    else if (a === 'go') setCam(+b);
    else if (a === 'arenabg') { E.mode = 'paint'; ui(); openImg('img:assets/l6/arena.jpg'); }
    else if (a === 'playboss') { if (!E.dirty || await save()) location.href = location.pathname + '?l6boss'; }
    else if (a === 'resetarena') resetArena();
    else if (a === 'del') del(); else if (a === 'dup') dup(); else if (a === 'flip') { const { k, i } = E.sel || {}; if (k === 'plats' || k === 'scen') change(() => { const o = D()[k][i]; if (o.flip) delete o.flip; else o.flip = true; }); } else if (a === 'sc') scale(+b); else if (a === 'lay') layer(b);
    else if (a === 'cat') { E.cat = b; ui(); }
    else if (a === 'add') add(b, c);
    else if (a === 'save') save();
    else if (a === 'play') { if (!E.dirty || await save()) location.href = location.pathname + '?l6&at=' + Math.round(E.cam + W / 2); }
    else if (a === 'reset') { if (confirm('Вернуть расстановку объектов по умолчанию? (Можно отменить Ctrl+Z)')) { E.undo.push(snap()); window.L6LAYOUT = null; rebuild(null); E.dirty = true; ui(); } }
    else if (a === 'tool') { P.tool = b; ui(); }
    else if (a === 'fit') { fitImg(); paintDraw(); } else if (a === 'zf') { if (P.frame) { zoomFrame(P.frame); paintDraw(); } else say('Сначала щёлкните по кадру'); }
    else if (a === 'saveimg') saveImg();
  }

  function layoutDom() {
    const panelW = 360, avW = window.innerWidth - panelW - 8, s = Math.min(avW / W, (window.innerHeight - 8) / H), c = cv();
    c.style.width = Math.floor(W * s) + 'px'; c.style.height = Math.floor(H * s) + 'px';
    c.style.position = 'fixed'; c.style.left = '4px'; c.style.top = '4px';
    const pc = document.getElementById('e6paint'); if (pc) { pc.style.left = '4px'; pc.style.top = '4px'; pc.style.width = c.style.width; pc.style.height = c.style.height; pc.width = Math.floor(W * s); pc.height = Math.floor(H * s); paintDraw(); }
  }
  function open() {
    if (E.on) return; E.on = true;
    const st = document.createElement('style');
    st.textContent = `#e6panel{position:fixed;right:0;top:0;bottom:0;width:356px;overflow:auto;background:#1b1d24;color:#eee;font:16px/1.35 Segoe UI,Arial,sans-serif;padding:10px;box-sizing:border-box;z-index:20;user-select:none}
      .e6b{font:15px Segoe UI,Arial,sans-serif;background:#2e3240;color:#fff;border:1px solid #4a5068;border-radius:7px;padding:8px 10px;margin:3px;cursor:pointer;min-height:40px}
      .e6b:hover{background:#3d4256}.e6b.on{background:#3c7a3a;border-color:#7fd07a}.e6b.big{font-size:17px;font-weight:600;flex:1}
      .e6row{display:flex;flex-wrap:wrap;margin:4px -3px}.e6tabs{display:flex;margin:-3px}.e6h{margin:10px 0 3px;color:#9fb0d0;font-weight:600}
      .e6sel{background:#262a35;border-radius:7px;padding:8px;margin:6px 0;font-size:14px}
      #e6msg{position:fixed;left:8px;bottom:8px;max-width:60vw;background:rgba(0,0,0,.8);color:#ffe7a0;font:16px Segoe UI,Arial,sans-serif;padding:8px 12px;border-radius:8px;z-index:21;transition:opacity .4s}
      #e6paint{position:fixed;z-index:15;display:none;cursor:crosshair}`;
    document.head.appendChild(st);
    document.body.insertAdjacentHTML('beforeend', '<div id="e6panel"></div><canvas id="e6paint"></canvas><div id="e6msg"></div>');
    window.removeEventListener('resize', window.fitCanvas || (() => {}));
    window.addEventListener('resize', layoutDom); layoutDom();
    // игра на паузе: уровень только рисуется, камера — у редактора
    const lv = App.level, draw0 = lv.draw.bind(lv);
    lv.update = () => { const r = run(); if (r) { r.world.cam.x = E.cam; r.camUp = 0; } };
    L6.editing = true;
    lv.draw = c => { if (E.arena && E.ar && E.mode === 'obj') E.ar.draw(c); else draw0(c); overlay(c); };
    E.cam = Math.max(0, (lv.startX || 90) - 200); setCam(E.cam);
    if (window.L6LAYOUT == null) rebuild(null); else rebuild(window.L6LAYOUT);
    const c = cv();
    c.addEventListener('mousedown', onDown); window.addEventListener('mousemove', onMove); window.addEventListener('mouseup', onUp);
    c.addEventListener('wheel', e => { if (E.mode === 'obj') { setCam(E.cam + (e.deltaY + e.deltaX) * 0.8); e.preventDefault(); } }, { passive: false });
    c.addEventListener('contextmenu', e => e.preventDefault());
    const pc = document.getElementById('e6paint');
    pc.addEventListener('mousedown', pDown); window.addEventListener('mousemove', e => E.mode === 'paint' && pMove(e)); window.addEventListener('mouseup', () => E.mode === 'paint' && pd && pUp());
    pc.addEventListener('contextmenu', e => e.preventDefault());
    pc.addEventListener('wheel', e => { if (!P.cv) return; const r = pc.getBoundingClientRect(), k = pc.width / r.width, mx = (e.clientX - r.left) * k, my = (e.clientY - r.top) * k, z = e.deltaY < 0 ? 1.2 : 1 / 1.2;
      P.ox = mx - (mx - P.ox) * z; P.oy = my - (my - P.oy) * z; P.zoom *= z; paintDraw(); e.preventDefault(); }, { passive: false });
    document.getElementById('e6panel').addEventListener('click', e => { const b = e.target.closest('.e6b'); if (b) act(b.dataset.f); });
    // клавиши: перехватываем до игры
    window.addEventListener('keydown', e => {
      if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'range') return;
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && (k === 'z' || k === 'я')) { e.shiftKey ? (E.mode === 'paint' ? P.redoAct() : redoF()) : (E.mode === 'paint' ? P.undoAct() : undo()); }
      else if ((e.ctrlKey || e.metaKey) && (k === 'y' || k === 'н')) { E.mode === 'paint' ? P.redoAct() : redoF(); }
      else if ((e.ctrlKey || e.metaKey) && (k === 's' || k === 'ы')) { E.mode === 'paint' ? saveImg() : save(); }
      else if (k === 'delete' || k === 'backspace') { if (E.mode === 'obj') del(); }
      else if (k === 'arrowleft' || k === 'arrowright') { if (E.mode === 'obj') setCam(E.cam + (k === 'arrowleft' ? -1 : 1) * (e.shiftKey ? 400 : 80)); }
      else if (e.code === 'BracketRight' || e.code === 'BracketLeft') { if (E.mode === 'obj') layer(e.code === 'BracketRight' ? '1' : '-1'); }
      else if (k === ' ') { P.space = true; }
      else return;
      e.preventDefault(); e.stopImmediatePropagation();
    }, true);
    window.addEventListener('keyup', e => { if (e.key === ' ') P.space = false; e.stopImmediatePropagation(); }, true);
    window.addEventListener('beforeunload', e => { if (E.dirty || P.dirty) { e.preventDefault(); e.returnValue = ''; } });
    ui(); say('Редактор уровня 6. Тяните объекты мышью. Справа — добавить, удалить, сохранить.', 8);
    fetch(SRV + '/ping6').then(r => r.ok && say('Сервер редактора на связи — «Сохранить» запишет файлы в игру.')).catch(() => say('Сервер редактора не запущен: сохранение скачает файлы. Для записи прямо в игру запустите «Редактор уровня 6.bat».', 8));
  }
  return { open, E, P, snap, save };
})();
