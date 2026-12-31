'use strict';
// ============ ГЛАВНЫЙ ЦИКЛ, МЕНЮ, ИТОГИ, МУЗЫКА ============

// ---------- музыка (чиптюн) ----------
const bar = s => s.trim().split(/\s+/).join(' ');
Music.songs = {
  level: {
    bpm: 148, loop: true, tracks: [
      { wave: 'square', vol: 0.06, notes: bar(`
        A4 - - . C5 - E5 - D5 - C5 - B4 - C5 -   A4 - - - - - . . F4 - A4 - C5 - A4 -
        G4 - - . E4 - G4 - C5 - B4 - G4 - E4 -   D4 - - - G4 - B4 - D5 - - - B4 - - -
        A4 - - . C5 - E5 - A5 - G5 - E5 - C5 -   F5 - - - E5 - C5 - A4 - C5 - F5 - - -
        E5 - - . G5 - E5 - C5 - - - G4 - C5 -   B4 - - - D5 - B4 - G4 - - - . . . .`) },
      { wave: 'triangle', vol: 0.16, notes: bar(`
        A2 . A3 . A2 . A3 . A2 . A3 . G2 . G3 .   F2 . F3 . F2 . F3 . F2 . F3 . E2 . E3 .
        C3 . C4 . C3 . C4 . C3 . C4 . B2 . B3 .   G2 . G3 . G2 . G3 . G2 . G3 . E2 . G2 .
        A2 . A3 . A2 . A3 . A2 . A3 . G2 . G3 .   F2 . F3 . F2 . F3 . F2 . F3 . E2 . E3 .
        C3 . C4 . C3 . C4 . C3 . C4 . B2 . B3 .   G2 . G3 . G2 . G3 . G2 . G3 . E2 . G2 .`) },
      { drum: true, vol: 0.12, notes: 'k . h . s . h . k k h . s . h h' },
    ],
  },
  boss: {
    bpm: 172, loop: true, tracks: [
      { wave: 'square', vol: 0.06, notes: bar(`
        E5 - E5 - D5 - E5 - G5 - - - F#5 - E5 -   C5 - - - E5 - G5 - C6 - B5 - G5 - E5 -
        D5 - - - F#5 - A5 - D6 - - - C6 - A5 -   B4 - D#5 - F#5 - B5 - A5 - G5 - F#5 - D#5 -`) },
      { wave: 'sawtooth', vol: 0.07, notes: bar(`
        E2 E2 E3 E2 E2 E3 E2 E3 E2 E2 E3 E2 E2 E3 E2 E3   C2 C2 C3 C2 C2 C3 C2 C3 C2 C2 C3 C2 C2 C3 C2 C3
        D2 D2 D3 D2 D2 D3 D2 D3 D2 D2 D3 D2 D2 D3 D2 D3   B1 B1 B2 B1 B1 B2 B1 B2 B1 B1 B2 B1 D#2 D#2 F#2 F#2`) },
      { drum: true, vol: 0.13, notes: 'k . h k s . h . k . h k s . s s' },
    ],
  },
  cutscene: {
    bpm: 84, loop: true, tracks: [
      { wave: 'triangle', vol: 0.12, notes: bar(`A3 - - - - - - - E4 - - - - - - -   F3 - - - - - - - C4 - - - - - - -   C4 - - - - - - - G3 - - - - - - -   G3 - - - - - - - E3 - - - D3 - - -`) },
      { wave: 'square', vol: 0.025, notes: bar(`. . . . A4 . C5 . . . E5 . . . D5 .   . . . . A4 . F4 . . . C5 . . . A4 .   . . . . G4 . E4 . . . C5 . . . B4 .   . . . . D5 . B4 . . . G4 . . . . .`) },
    ],
  },
  intro: {
    bpm: 76, loop: true, tracks: [
      { wave: 'triangle', vol: 0.14, notes: bar(`D3 - - - - - - - - - - - - - - -   A#2 - - - - - - - - - - - - - - -   F3 - - - - - - - - - - - - - - -   C3 - - - - - - - - - - - A2 - - -`) },
      { wave: 'square', vol: 0.03, notes: bar(`D5 - - - F5 - - - A5 - - - G5 - F5 -   F5 - - - - - D5 - - - - - . . . .   C5 - - - D5 - - - F5 - - - A5 - G5 -   E5 - - - - - - - . . . . . . . .`) },
    ],
  },
  title: {
    bpm: 112, loop: true, tracks: [
      { wave: 'square', vol: 0.05, notes: bar(`
        E4 - G4 - A4 - - - G4 - E4 - D4 - E4 -   C4 - - - - - D4 - E4 - - - . . . .
        E4 - G4 - A4 - - - C5 - B4 - A4 - G4 -   A4 - - - - - - - . . . . . . . .`) },
      { wave: 'triangle', vol: 0.15, notes: bar(`
        A2 . A2 . E3 . A2 . A2 . A2 . E3 . A2 .   F2 . F2 . C3 . F2 . G2 . G2 . D3 . G2 .
        A2 . A2 . E3 . A2 . A2 . A2 . E3 . A2 .   E2 . E2 . B2 . E2 . E2 . G#2 . B2 . E3 .`) },
      { drum: true, vol: 0.09, notes: 'k . . . s . . . k . k . s . . h' },
    ],
  },
  city: {
    bpm: 118, loop: true, tracks: [
      { wave: 'square', vol: 0.07, notes: bar(`
        E4 - - G4 - - A4 - B4 - A4 - G4 - E4 -   D4 - - - E4 - - - G4 - - - . . . .
        E4 - - G4 - - A4 - B4 - D5 - B4 - A4 -   G4 - - - E4 - - - . . . . . . . .`) },
      { wave: 'triangle', vol: 0.2, notes: bar(`
        E2 . E3 . E2 . E3 . E2 . E3 . D2 . D3 .   C2 . C3 . C2 . C3 . D2 . D3 . D2 . B1 .
        E2 . E3 . E2 . E3 . E2 . E3 . D2 . D3 .   C2 . C3 . D2 . D3 . E2 . E3 . E2 . . .`) },
      { drum: true, vol: 0.14, notes: 'k . h . s . h k . k h . s . h h' },
    ],
  },
  epic: {
    bpm: 132, loop: true, tracks: [
      { wave: 'square', vol: 0.075, notes: bar(`
        D5 - - - A4 - D5 - F5 - E5 - D5 - C5 -   D5 - - - - - A4 - F4 - G4 - A4 - - -
        A#4 - - - A#4 - C5 - D5 - C5 - A#4 - A4 -   A4 - - - G4 - F4 - E4 - F4 - G4 - A4 -
        D5 - - - F5 - A5 - G5 - F5 - E5 - D5 -   C5 - - - D5 - E5 - F5 - - - E5 - D5 -
        A#4 - - - D5 - F5 - A5 - G5 - F5 - D5 -   E5 - - - C#5 - - - A4 - - - - - - -`) },
      { wave: 'sawtooth', vol: 0.05, notes: bar(`
        D4 - - - - - - - F4 - - - - - - -   D4 - - - - - - - A3 - - - - - - -
        A#3 - - - - - - - D4 - - - - - - -   A3 - - - - - - - C#4 - - - - - - -
        D4 - - - - - - - F4 - - - - - - -   C4 - - - - - - - F4 - - - - - - -
        A#3 - - - - - - - D4 - - - - - - -   A3 - - - - - - - E4 - - - - - - -`) },
      { wave: 'triangle', vol: 0.2, notes: bar(`
        D2 . D3 . D2 . D3 . D2 . D3 . D2 . D3 .   D2 . D3 . D2 . D3 . D2 . D3 . D2 . D3 .
        A#1 . A#2 . A#1 . A#2 . A#1 . A#2 . A#1 . A#2 .   A1 . A2 . A1 . A2 . A1 . A2 . A1 . A2 .
        D2 . D3 . D2 . D3 . D2 . D3 . D2 . D3 .   C2 . C3 . C2 . C3 . C2 . C3 . C2 . C3 .
        A#1 . A#2 . A#1 . A#2 . A#1 . A#2 . A#1 . A#2 .   A1 . A2 . A1 . A2 . A1 . A2 . C#2 . E2 .`) },
      { drum: true, vol: 0.15, notes: 'k . h . s . h k k . h . s . s s' },
    ],
  },
  chase: {
    bpm: 168, loop: true, tracks: [
      { wave: 'square', vol: 0.07, notes: bar(`
        A4 - A4 C5 - A4 E5 - D5 - C5 - B4 - G4 - -   A4 - A4 C5 - A4 E5 - F5 - E5 - D5 - C5 - -
        A4 - A4 C5 - A4 E5 - G5 - F5 - E5 - D5 - -   C5 - C5 E5 - C5 G5 - F5 - E5 - D5 - B4 - -
        A4 - A4 C5 - A4 E5 - D5 - C5 - B4 - G4 - -   A4 - A4 C5 - A4 E5 - F5 - E5 - D5 - C5 - -
        E5 - E5 D5 - C5 B4 - A4 - G4 - A4 - B4 - -   C5 - B4 A4 - G4 E4 - A4 - - - - - - - -`) },
      { wave: 'sawtooth', vol: 0.045, notes: bar(`
        A3 - - - E3 - - - A3 - - - E3 - - -   A3 - - - E3 - - - A3 - - - E3 - - -
        F3 - - - C3 - - - G3 - - - D3 - - -   A3 - - - E3 - - - A3 - - - E3 - - -
        A3 - - - E3 - - - A3 - - - E3 - - -   A3 - - - E3 - - - A3 - - - E3 - - -
        F3 - - - C3 - - - G3 - - - D3 - - -   A3 - - - E3 - - - A3 - - - - - - -`) },
      { wave: 'triangle', vol: 0.2, notes: bar(`
        A1 . A2 . A1 . A2 . A1 . A2 . A1 . A2 .   A1 . A2 . A1 . A2 . A1 . A2 . A1 . A2 .
        F1 . F2 . F1 . F2 . G1 . G2 . G1 . G2 .   A1 . A2 . A1 . A2 . A1 . A2 . A1 . A2 .
        A1 . A2 . A1 . A2 . A1 . A2 . A1 . A2 .   A1 . A2 . A1 . A2 . A1 . A2 . A1 . A2 .
        F1 . F2 . F1 . F2 . G1 . G2 . G1 . G2 .   A1 . A2 . A1 . A2 . E2 . E2 . A1 . A2 .`) },
      { drum: true, vol: 0.16, notes: 'k . h . s . h k k . h . s . s s' },
    ],
  },
  epicBoss: {
    bpm: 164, loop: true, tracks: [
      { wave: 'square', vol: 0.075, notes: bar(`
        E5 - E5 - G5 - E5 - B5 - - - A5 - G5 -   F#5 - - - D5 - F#5 - A5 - - - G5 - F#5 -
        E5 - E5 - G5 - B5 - E6 - - - D6 - B5 -   C6 - - - B5 - A5 - G5 - F#5 - D#5 - - -`) },
      { wave: 'sawtooth', vol: 0.06, notes: bar(`
        E2 E2 E3 E2 E2 E3 E2 E3 E2 E2 E3 E2 E2 E3 E2 E3   D2 D2 D3 D2 D2 D3 D2 D3 D2 D2 D3 D2 D2 D3 D2 D3
        E2 E2 E3 E2 E2 E3 E2 E3 E2 E2 E3 E2 E2 E3 E2 E3   C2 C2 C3 C2 C2 C3 C2 C3 B1 B1 B2 B1 B1 B2 D#2 F#2`) },
      { drum: true, vol: 0.16, notes: 'k . h k s . h . k k h k s . s s' },
    ],
  },
  sting: {
    bpm: 120, loop: false, tracks: [
      { wave: 'sawtooth', vol: 0.08, notes: 'A2 - - - - - - - A#2 - - - - - - - A2 - - - - - - - - - - - - - - -' },
      { wave: 'square', vol: 0.05, notes: 'E4 - - - - - - - F4 - - - - - - - E4 - - - - - - - - - - - - - - -' },
    ],
  },
  victory: {
    bpm: 150, loop: false, tracks: [
      { wave: 'square', vol: 0.07, notes: 'C5 . C5 . C5 . C5 - - - G#4 - - - A#4 - - - C5 - - A#4 C5 - - - - - - - - -' },
      { wave: 'triangle', vol: 0.15, notes: 'C3 . C3 . C3 . C3 - - - G#2 - - - A#2 - - - C3 - - - - - - - - - - - - -' },
    ],
  },
};

// ---------- состояния ----------
const App = { state: 'loading', t: 0, menu: 0, level: null, paused: false, pauseSel: 0, results: null };
G.App = App;
const titleActor = { a: null, dir: 1 };
const snow = [];
for (let i = 0; i < 90; i++) snow.push({ x: Math.random() * W, y: Math.random() * H, s: 10 + Math.random() * 25, d: Math.random() * 6 });

function setState(s) { if (s !== App.state) G.epoch++; App.state = s; App.t = 0; }

// Очки: внутри уровней счёт идёт в старых единицах, игроку показываем в 10 раз меньше — за всю игру десятки тысяч, а не миллионы
G.PTS_K = 0.1;
G.pts = n => Math.round((n || 0) * G.PTS_K);
// школьная оценка за миссию: 5, 5-, 4+, 4, 4-, 3+, 3, 3- (из 100 баллов: без смертей, мало урона, значки, время)
G.PAR = { 1: 420, 2: 480, 3: 540, 4: 540, 5: 360, 6: 720, 7: 900, 8: 480, 9: 900, 10: 720 };   // нормальное время уровня, с
G.grade = function (id, st, badgesOf) {
  const par = G.PAR[id] || 600;
  const pDeath = Math.max(0, 30 - st.deaths * 10);
  const pDmg = 25 * U.clamp(1 - (st.dmg || 0) / 400, 0, 1);
  const pBadge = badgesOf ? 25 * Math.min(1, (st.secrets || 0) / badgesOf) : 25;
  const pTime = 20 * U.clamp((par * 2 - st.time) / par, 0, 1);
  const p = Math.round(pDeath + pDmg + pBadge + pTime);
  const T = [[92, '5', 'Бригадир от Бога'], [84, '5-', 'Стропальщик 6-го разряда'], [76, '4+', 'Передовик производства'], [68, '4', 'Крепкий середнячок'], [60, '4-', 'Ударник через раз'],
    [50, '3+', 'Старательный практикант'], [40, '3', 'Практикант'], [0, '3-', 'Ученик стропальщика']];
  const t = T.find(q => p >= q[0]); return { p, rank: t[1], title: t[2] };
};
G.gradeColor = r => r[0] === '5' ? '#ffd84a' : r[0] === '4' ? '#8cf08c' : '#8cd0ff';
G.onLevelComplete = function (level) {
  const st = level.stats, id = level.id || 1, par = G.PAR[id] || 600;
  const score = G.pts(level.score);
  const timeBonus = Math.max(0, Math.round((par * 1.25 - st.time) * 0.8));     // за быстрое прохождение — до ~700
  const noDeath = st.deaths === 0 ? 300 : 0;
  const total = score + timeBonus + noDeath;
  const g = G.grade(id, st, G.levelHas(id, st).badges), rank = g.rank, title = g.title;
  App.results = { st, score, timeBonus, noDeath, total, rank, title, pts: g.p, shown: 0, id };
  App.results.balance = Shop.credit(level, total);
  try {
    const key = 'valera_best2_l' + (level.id || 1);   // новая шкала очков и оценок — старые рекорды не сравниваем
    const best = JSON.parse(localStorage.getItem(key) || 'null');
    App.results.best = best;
    if (!best || total > best.total) localStorage.setItem(key, JSON.stringify({ total, rank, time: st.time }));
    const sk = 'valera_stars_l' + (level.id || 1), sb = JSON.parse(localStorage.getItem(sk) || 'null'), of = G.levelHas(level.id || 1, st).badges;   // лучший сбор значков «Ударник» за уровень (0 — на уровне их нет)
    if (!of) localStorage.removeItem(sk); else if (!sb || st.secrets > sb.n || sb.of !== of) localStorage.setItem(sk, JSON.stringify({ n: Math.max(st.secrets, sb && sb.of === of ? sb.n : 0), of }));
    const prog = +(localStorage.getItem('valera_progress') || 1);
    localStorage.setItem('valera_progress', String(Math.max(prog, (level.id || 1) + 1)));
  } catch (e) {}
  Music.play('victory');
  setState('results');
};

function startLevel7(opts = {}) {
  if (G.portraits && G.portraits.valera6) G.portraits.valera = G.portraits.valera6;
  if (!Object.keys(opts).length) opts = { stage: 'intro' };   // новая версия ур.7 (v4); старая — ?l7* тест-параметрами
  App.level = opts.stage ? new V4.Level() : new L7.Level();
  setState('play');
  App.paused = false;
  App.level.start(opts);
}
function startLevel6(opts = {}) {
  if (G.portraits && G.portraits.valera6) G.portraits.valera = G.portraits.valera6;
  App.level = new L6.Level();
  setState('play');
  App.paused = false;
  App.level.start(opts);
}
function startLevel5(opts = {}) {
  if (G.portraits && G.portraits.valera4) G.portraits.valera = G.portraits.valera4;
  App.level = new L5.Level();
  setState('play');
  App.paused = false;
  App.level.start(opts);
}
function startLevel4(opts = {}) {
  if (G.portraits && G.portraits.valera4) G.portraits.valera = G.portraits.valera4;
  App.level = new L4.Level();
  setState('play');
  App.paused = false;
  App.level.start(opts);
}
function startLevel3(opts = {}) {
  if (G.portraits && G.portraits.valeraOrig) G.portraits.valera = G.portraits.valeraOrig;
  App.level = new L3.Level();
  setState('play');
  App.paused = false;
  App.level.start(opts);
}
function startLevel2(opts = {}) {
  if (G.portraits && G.portraits.valeraOrig) G.portraits.valera = G.portraits.valeraOrig;
  App.level = new L2.Level();
  setState('play');
  App.paused = false;
  App.level.start(opts);
}
// ---------- сложность и выбор уровня ----------
const DIFFS = [
  { name: 'ВАЛЕРА ПОСЛЕ ОТПУСКА', tag: 'ЛЁГКИЙ', color: '#8cf08c', anim: 'beerHappy', dmg: 1.0, heal: 1.5, boss: 0.75, text: ['Отдохнул, выспался.', 'Враги бьют слабее,', 'еда лечит больше.'] },
  { name: 'ВАЛЕРА ПОСЛЕ СМЕНЫ', tag: 'НОРМАЛЬНЫЙ', color: '#ffd84a', anim: 'tiredStand', dmg: 1.5, heal: 1.0, boss: 1.0, text: ['Устал, но держится.', 'Честная драка', 'как задумано.'] },
  { name: 'ВАЛЕРА С ПОХМЕЛЬЯ', tag: 'ХАРДКОР', color: '#ff5a3a', anim: 'dazed', dmg: 2.2, heal: 0.7, boss: 1.3, text: ['Голова трещит.', 'Бьют очень больно,', 'боссы крепче.'] },
];
const LEVELS = [
  { id: 1, name: 'СЕВМОЛОТ', sub: 'День первый', start: () => startLevel1() },
  { id: 2, name: 'ДОРОГА ДОМОЙ', sub: 'Вечерний Выборгск', start: () => startLevel2() },
  { id: 3, name: 'ГЛЮКИ', sub: 'Квартира Валеры', start: () => startLevel3() },
  { id: 4, name: 'ДИКИЕ КОШКИ', sub: 'Клуб. Спасти Вову', start: () => startLevel4() },
  { id: 5, name: 'ПОГОНЯ', sub: 'Вид сверху. Гонка с Граблионком', start: () => startLevel5() },
  { id: 6, name: 'ГРИБНОЙ ДОЖДЬ', sub: 'Лес, болото, дюны. Ванделорд', start: () => startLevel6() },
  { id: 7, name: 'ЗАВОДОУПРАВЛЕНИЕ', sub: 'Стелс под дождём. Главный зал', start: () => startLevel7() },
  { id: 8, name: 'ЗАКУЛИСЬЕ', sub: 'Тир. Зомби, кран, роботы', start: () => startLevel8() },
  { id: 9, name: 'ПОДЗЕМКА', sub: 'Капсула, лаборатория, Семён', start: () => startLevel9() },
  { id: 10, name: 'ФИНАЛ', sub: 'Гигант-Семён. Крыши, небо, море', start: () => startLevel10() },
];
// ТЕСТ: только ссылка ?unlock=1 открывает все уровни; обычное прохождение не меняется.
const OPEN_ALL = new URLSearchParams(location.search).get('unlock') === '1';
function progress() { if (OPEN_ALL) return 99; try { return +(localStorage.getItem('valera_progress') || 1); } catch (e) { return 1; } }
function applyDiff(i) {
  const d = DIFFS[i];
  G.DMG_MULT = d.dmg; G.HEAL_MULT = d.heal; G.BOSS_MULT = d.boss; G.DIFF = i;
  try { localStorage.setItem('valera_diff', String(i)); } catch (e) {}
}
try { const sd = localStorage.getItem('valera_diff'); if (sd != null) applyDiff(+sd); else applyDiff(1); } catch (e) { applyDiff(1); }
function chooseDiff(levelIdx) { App.pendingLevel = levelIdx; App.diffSel = G.DIFF != null ? G.DIFF : 1; setState('difficulty'); }
// Одна геометрия для рисования, мыши и касаний.
function titleSlot(i, touch) {
  return touch ? { x: WIDE / 2 - 235 + (i % 2) * 240, y: 120 + Math.floor(i / 2) * 57, w: 230, h: 50 }
    : { x: WIDE / 2 - 115, y: 129 + i * 25, w: 230, h: 24 };
}
G.titlePick = (x,y) => {
  const i = menuItems().findIndex((_,i) => {
    const r = titleSlot(i, G.Touch?.on);
    return x >= r.x && x < r.x+r.w && y >= r.y && y < r.y+r.h;
  });
  if (i < 0) return false;
  App.menu = i; return true;
};
function menuItems() {
  const it = [['НАЧАТЬ ИГРУ', () => chooseDiff(0)]];
  it.push(['ВЫБОР УРОВНЯ', () => { App.lvlSel = OPEN_ALL ? 0 : Math.min(progress(), 2) - 1; setState('levels'); }]);
  it.push(['МАГАЗИН', Shop.open]);
  it.push(['ЭНЦИКЛОПЕДИЯ', () => { Extras.openBestiary(); setState('bestiary'); }]);
  it.push(['УПРАВЛЕНИЕ', () => setState('controls')]);
  it.push(['ЗВУК: ' + (Sound.muted ? 'ВЫКЛ' : 'ВКЛ'), () => Sound.toggleMute()]);
  return it;
}
function startLevel1(opts = {}) {
  if (G.portraits && G.portraits.valeraOrig) G.portraits.valera = G.portraits.valeraOrig;
  App.level = new L1.Level();
  setState('play');
  App.paused = false;
  if (opts.boss) {
    App.level.carry = { ammo: { nuts: 10, wrench: 1, bricks: 4 }, weapon: 'nuts', hp: 100 };
    App.level.arena = new L1.Arena(App.level);
    App.level.startBoss();
  } else App.level.start(opts.skip);
}

function startCredits() { Extras.startCredits(LEVELS); setState('credits'); Music.play('title'); }

const fmtTime = s => { s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

// ---------- обновление ----------
function update(dt) {
  if (G.wideUpdate) G.wideUpdate();
  const I = G.Input;
  App.t += dt;
  if (I.pressed('mute')) Sound.toggleMute();
  switch (App.state) {
    case 'title': {
      const mi = menuItems(); App.menu = Math.min(App.menu, mi.length - 1);
      if (I.pressed('up')) { App.menu = (App.menu + mi.length - 1) % mi.length; Sound.play('select'); }
      if (I.pressed('down')) { App.menu = (App.menu + 1) % mi.length; Sound.play('select'); }
      if (I.pressed('start') || I.pressed('jump') || I.pressed('punch')) {
        Sound.unlock(); Sound.play('confirm');
        mi[App.menu][1]();
      }
      const a = titleActor.a;
      if (a) {
        a.update(dt);
        if (a.anim === 'walk') { a.x += a.facing * 50 * dt; if (a.x > 600 || a.x < 40) { a.setAnim(U.choice(['stomp', 'scratch', 'yawn', 'belly'])); a.facing *= -1; a.idleT = 0; } }
        else { a.idleT = (a.idleT || 0) + dt; if (a.idleT > 3) a.setAnim('walk'); }
      }
      break;
    }
    case 'difficulty': {
      if (I.pressed('left')) { App.diffSel = (App.diffSel + 2) % 3; Sound.play('select'); }
      if (I.pressed('right')) { App.diffSel = (App.diffSel + 1) % 3; Sound.play('select'); }
      if (App.t > 0.2 && I.pressed('pause')) { Sound.play('select'); setState('title'); }
      if (App.t > 0.2 && (I.pressed('start') || I.pressed('jump') || I.pressed('punch'))) { Sound.play('confirm'); applyDiff(App.diffSel); LEVELS[App.pendingLevel].start(); }
      break;
    }
    case 'levels': {
      const open = progress();
      if (I.pressed('left')) { App.lvlSel = (App.lvlSel + LEVELS.length - 1) % LEVELS.length; Sound.play('select'); }
      if (I.pressed('right')) { App.lvlSel = (App.lvlSel + 1) % LEVELS.length; Sound.play('select'); }
      if (App.t > 0.2 && I.pressed('pause')) { Sound.play('select'); setState('title'); }
      if (App.t > 0.2 && (I.pressed('start') || I.pressed('jump') || I.pressed('punch'))) {
        const L = LEVELS[App.lvlSel];
        if (L.start && L.id <= open) { Sound.play('confirm'); chooseDiff(App.lvlSel); }
        else { Sound.play('warn'); App.lockedT = 1; }
      }
      if (App.lockedT > 0) App.lockedT -= dt;
      break;
    }
    case 'shop': Shop.update(I); break;
    case 'bestiary':
      if (App.t > 0.2) Extras.updateBestiary(dt, I, () => setState('title'));
      break;
    case 'credits':
      Extras.updateCredits(dt, I, () => { setState('title'); Music.play('title'); });
      break;
    case 'controls':
      if (App.t > 0.2 && (I.pressed('start') || I.pressed('jump') || I.pressed('punch') || I.pressed('pause'))) { Sound.play('select'); setState('title'); }
      break;
    case 'play': {
      if (App.level && App.lastSaved !== App.level) { App.lastSaved = App.level; try { localStorage.setItem('valera_last', String(Pager.levelId(App.level))); } catch (e) {} }   // фон меню = последний уровень
      const lv = App.level;
      if (App.paused) {
        if (I.pressed('up') || I.pressed('down')) { App.pauseSel = 1 - App.pauseSel; Sound.play('select'); }
        if (I.pressed('pause')) App.paused = false;
        if (I.pressed('start') || I.pressed('jump')) {
          if (App.pauseSel === 0) App.paused = false;
          else { App.paused = false; Music.play('title'); setState('title'); }
        }
        return;
      }
      if (lv.canPause && I.pressed('pause')) { G.Impatient.reset(); App.paused = true; App.pauseSel = 0; Sound.play('select'); return; }
      if (Pager.update(dt, lv, I)) { G.Impatient.reset(); return; }   // пейджер на экране — игра на паузе
      if (WeaponWheel.update(dt, lv, I)) { G.Impatient.reset(); return; }   // меню оружия (держать Q) — время стоит
      const aiming = lv.id === 8 && (L8.mouse.moved || L8.mouse.click || L8.mouse.gren);
      lv.update(dt);
      if (aiming || App.level !== lv) G.Impatient.reset();
      else G.Impatient.update(lv, dt);
      break;
    }
    case 'results': {
      const r = App.results;
      r.shown += dt;
      if (r.shown > 1 && (I.pressed('start') || I.pressed('jump') || I.pressed('punch'))) { Sound.play('confirm'); if (r.id === 1) startLevel2(); else if (r.id === 2) startLevel3(); else if (r.id === 3) startLevel4(); else if (r.id === 4) startLevel5(); else if (r.id === 5) startLevel6(); else if (r.id === 6) startLevel7(); else if (r.id === 7) startLevel8(); else if (r.id === 8) startLevel9(); else if (r.id === 9) startLevel10(); else if (r.id === 10) startCredits(); else { setState('soon'); Music.play('title'); } }
      break;
    }
    case 'soon':
      if (App.t > 0.5 && (I.pressed('start') || I.pressed('jump') || I.pressed('punch'))) { Sound.play('select'); setState('title'); }
      break;
  }
}

// ---------- отрисовка ----------
// фон меню — по уровню, на котором игрок остановился (valera_last пишет update, case 'play'); AI-фоны самих уровней
const MENU_BG = { 1: ['assets/bg_hall.jpg', 0.5, 328], 3: ['assets/wall_living.jpg', 0.5, 322], 4: ['assets/menu_l4_city.jpg', 0.5, 0], 5: ['assets/l5_hq.jpg', 0.5, 322],
  6: ['assets/l6/bgf.jpg', 0.3, 306], 7: ['assets/l7v4/shopbig.jpg', 0.5, 336], 8: ['assets/l8/back.jpg', 0.5, 318], 9: ['assets/l9/lab3a.jpg', 0.5, 266], 10: ['assets/l10/mid/glade.jpg', 0.5, 322] };
const menuBg = { id: null, im: null };
function menuBgImg() {
  let id = 0; try { id = +(localStorage.getItem('valera_last') || 0); } catch (e) {}
  if (!MENU_BG[id]) return null;
  if (menuBg.id !== id) { menuBg.id = id; menuBg.im = null; G.loadImage(MENU_BG[id][0]).then(im => { if (menuBg.id === id) menuBg.im = im; }); }
  return menuBg.im;
}
// ур.10: поляна из финала — Вова-гриб, таракан бегает по шляпке, грустный Басов с гитарой (кадры assets/l10/mid, как в level10cut.js glade)
const MG = {};
function menuGlade(c) {
  const im = n => { if (!(n in MG)) { MG[n] = null; G.loadImage('assets/l10/mid/' + n + '.png').then(i => MG[n] = i); } return MG[n]; };
  const dr = (n, x, y, h, flip) => { const i = im(n); if (!i) return; const w = i.width * h / i.height; c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); c.drawImage(i, -w / 2, -h, w, h); c.restore(); };
  const t = performance.now() / 1000, fr = (fps, n) => ((t * fps) | 0) % n;
  for (let k = 0; k < 7; k++) im('vova' + k); for (let k = 0; k < 4; k++) im('bs' + k);
  dr('vova' + (fr(0.7, 6) === 5 ? 1 : 2), 330, 300, 135);
  const p = (t * 0.6) % 2, u = p < 1 ? p : 2 - p, rx = 290 + u * 80;
  dr('vova' + (3 + fr(10, 4)), rx, 300 - 126 + ((rx - 330) / 40) ** 2 * 14 - 4, 32, p >= 1);
  dr('bs' + fr(2.2, 4), 520, 320, 104);
}
// ур.4: вид сверху (тайлы ур.5), Валера паркуется задом между фургоном и джипом: 1-я попытка — бум, 2-я — встал
const PARK_K = [[0, -50, 212, 0], [2.6, 468, 212, 0], [3.0, 468, 212, 0], [4.8, 374, 238, -0.55], [5.3, 378, 236, -0.55], [6.8, 468, 212, 0], [7.2, 468, 212, 0], [8.4, 420, 234, -0.45], [9.6, 390, 248, 0], [10.0, 394, 248, 0], [14, 394, 248, 0]];
function menuPark(c) {
  if (!Spr.sheets.l5cars) return;
  const t = (performance.now() / 1000) % 14; let i = 0; while (i < PARK_K.length - 2 && t > PARK_K[i + 1][0]) i++;
  const a = PARK_K[i], b = PARK_K[i + 1], u = Math.min(1, (t - a[0]) / (b[0] - a[0])), e = u * u * (3 - 2 * u), L = (k) => a[k] + (b[k] - a[k]) * e;
  let x = L(1), y = L(2); const an = L(3);
  if (t > 4.8 && t < 5.1) { x += Math.sin(t * 90) * 2; y += Math.cos(t * 70); }
  if (L5.R && L5.R.SH) L5.R.SH(1, x + 2, y + 4, 62, 31, 0.55, an);
  Spr.drawC(c, 'l5cars', 0, x, y, an, 0.8);
  if (t > 4.8 && t < 5.6) G.text('БУМ!', 330, 222 - (t - 4.8) * 20, { size: 12, align: 'center', color: '#ffd040', outline: true });
}
function drawTitle(c) {
  const mb = menuBgImg();
  if (mb) { const k = Math.max(W / mb.width, H / mb.height), w = mb.width * k, h = mb.height * k, cx = MENU_BG[menuBg.id][1];
    c.drawImage(mb, Math.min(0, Math.max(W - w, W / 2 - w * cx)), (H - h) / 2, w, h); if (menuBg.id === 10) menuGlade(c); if (menuBg.id === 4) menuPark(c); }
  else if (G.img.street) c.drawImage(G.img.street, 0, 0, W, H);
  c.fillStyle = 'rgba(10,12,16,0.45)'; c.fillRect(0, 0, W, H);
  if (!mb || menuBg.id === 7) for (const s of snow) {
    s.y += s.s * G.dt; s.x += Math.sin(G.t + s.d) * 8 * G.dt;
    if (s.y > H) { s.y = -4; s.x = Math.random() * W; }
    Art.R(c, s.x, s.y, 2, 2, 'rgba(230,236,240,0.8)');
  }
  // логотип
  const bob = Math.sin(G.t * 2) * 2;
  G.text('ВАЛЕРА', W / 2, 36 + bob, { size: 40, align: 'center', color: '#f06a14', outline: true });
  G.text('АГЕНТ RED', W / 2, 84 + bob, { size: 16, align: 'center', color: '#e03030', outline: true });
  if (titleActor.a && !(mb && menuBg.id === 4)) { titleActor.a.y = mb ? MENU_BG[menuBg.id][2] : 312; titleActor.a.draw(c); }
  if (G.bg.fgCars && !mb) c.drawImage(G.bg.fgCars, 0, 0, W, H);
  // меню
  const items = menuItems().map(m => m[0]);
  const tch = G.Touch && G.Touch.on;     // на телефоне пункты крупнее — по ним тычут пальцем
  items.forEach((s, i) => {
    const { x,y,w,h } = titleSlot(i,tch), sel = App.menu === i, shop = s === 'МАГАЗИН';
    if (tch) {
      Art.R(c,x,y,w,h,'#080d14');
      Art.R(c,x+1,y+1,w-2,h-2,shop ? '#184139' : '#242d39');
      Art.R(c,x+1,y+1,w-2,2,shop ? '#87edbe' : i ? '#536475' : '#f06a14');
      G.text(s,x+w/2,y+20,{ align:'center', size:12, color:shop ? '#87edbe' : i ? '#e8e0c8' : '#ffd84a' });
    } else {
      if (sel) { Art.R(c,x,y,w,h,'rgba(240,106,20,0.32)'); G.text('>',x+13+Math.sin(G.t*8)*2,y+7,{color:'#ffd84a'}); }
      G.text(s,W/2,y+7,{align:'center',size:10,color:sel ? '#fff' : shop ? '#87edbe' : '#bdc7cf'});
    }
  });
  let best = null;
  try { best = JSON.parse(localStorage.getItem('valera_best2_l1') || 'null'); } catch (e) {}
  if (best) G.text('Рекорд ур.1: ' + best.total + ' (' + best.rank + ')', W / 2, tch ? 301 : 293, { align: 'center', size: 8, color: '#ffd84a' });
  if ((G.t * 2 | 0) % 2) G.text('Нажми ENTER', W / 2, H - 22, { align: 'center', color: '#e8e0c8' });
  G.text('v1.0 · 10 уровней', 6, H - 12, { size: 8, color: 'rgba(255,255,255,0.4)' });
}

function drawDifficulty(c) {
  if (G.img.street) c.drawImage(G.img.street, 0, 0, W, H);
  c.fillStyle = 'rgba(8,10,14,0.72)'; c.fillRect(0, 0, W, H);
  G.text('ВЫБЕРИ ВАЛЕРУ', W / 2, 16, { size: 16, align: 'center', color: '#f06a14', outline: true });
  G.text('Уровень: ' + LEVELS[App.pendingLevel].name, W / 2, 40, { align: 'center', color: '#c8d0d8' });
  DIFFS.forEach((d, i) => {
    const cw = 194, x = (W - 640) / 2 + 16 + i * (cw + 11), y = 58, ch = 262, sel = App.diffSel === i;
    Art.R(c, x - 2, y - 2, cw + 4, ch + 4, sel ? d.color : '#2a2e34');
    Art.R(c, x, y, cw, ch, sel ? 'rgba(40,34,30,0.96)' : 'rgba(20,22,26,0.94)');
    // портрет-сцена
    Art.R(c, x + 6, y + 6, cw - 12, 150, '#15181e');
    c.save(); c.beginPath(); c.rect(x + 6, y + 6, cw - 12, 150); c.clip();
    const g = c.createLinearGradient(0, y + 6, 0, y + 156);
    g.addColorStop(0, i === 0 ? '#3a6a8a' : i === 1 ? '#5a3a2a' : '#2a1a2a'); g.addColorStop(1, '#101216');
    c.fillStyle = g; c.fillRect(x + 6, y + 6, cw - 12, 150);
    Spr.drawAnim(c, 'valeraBig', d.anim, G.t, x + cw / 2, y + 158, 1, { scale: sel ? 0.9 : 0.84, alpha: sel ? 1 : 0.65 });
    c.restore();
    G.text(d.tag, x + cw / 2, y + 166, { align: 'center', size: 16, color: d.color, outline: true });
    G.wrap(d.name, cw - 12, 8).forEach((l, k) => G.text(l, x + cw / 2, y + 190 + k * 12, { align: 'center', color: '#f4f0e4' }));
    d.text.forEach((l, k) => G.text(l, x + cw / 2, y + 216 + k * 12, { align: 'center', size: 8, color: '#9aa4ae' }));
    if (sel) G.text('<  >', x + cw / 2, y + ch - 12, { align: 'center', color: d.color });
  });
  if ((G.t * 2 | 0) % 2) G.text('ENTER — играть     ESC — назад', W / 2, H - 22, { align: 'center', color: '#e8e0c8' });
}

// обложки уровней 182x150: assets/covers/covN.jpg (кадры из самой игры, сборка py tools/build_covers.py)
const COVERS = {};
for (let n = 1; n <= 10; n++) G.loadImage('assets/covers/cov' + n + '.jpg').then(im => { if (im) COVERS[n] = im; });

function drawLevels(c) {
  if (G.img.street) c.drawImage(G.img.street, 0, 0, W, H);
  c.fillStyle = 'rgba(8,10,14,0.72)'; c.fillRect(0, 0, W, H);
  G.text('ВЫБОР УРОВНЯ', W / 2, 16, { size: 16, align: 'center', color: '#f06a14', outline: true });
  const open = progress();
  // видно три карточки, остальные — прокруткой
  const first = U.clamp(App.lvlSel - 1, 0, Math.max(0, LEVELS.length - 3));
  if (first > 0 && (G.t * 3 | 0) % 2) G.text('<', (W - 640) / 2 + 6, 170, { size: 16, color: '#ffd84a', outline: true });
  if (first + 3 < LEVELS.length && (G.t * 3 | 0) % 2) G.text('>', (W + 640) / 2 - 18, 170, { size: 16, color: '#ffd84a', outline: true });
  LEVELS.slice(first, first + 3).forEach((L, j) => {
    const i = first + j;
    const cw = 194, x = (W - 640) / 2 + 16 + j * (cw + 11), y = 50, ch = 260, sel = App.lvlSel === i, locked = !L.start || L.id > open;
    Art.R(c, x - 2, y - 2, cw + 4, ch + 4, sel ? (locked ? '#8a2a2a' : '#ffd84a') : '#2a2e34');
    Art.R(c, x, y, cw, ch, 'rgba(20,22,26,0.95)');
    const px = x + 6, py = y + 6, pw = cw - 12, ph = 150;
    c.save(); c.beginPath(); c.rect(px, py, pw, ph); c.clip();
    if (COVERS[L.id]) c.drawImage(COVERS[L.id], px, py, pw, ph);
    else if (L.id === 1 && G.bg.hall) { c.drawImage(G.bg.hall, 200, 0, 880, 720, px, py, pw, ph); Spr.draw(c, 'sub', 0, px + pw / 2 + 10, py + 120, 1, { scale: 0.35 }); }
    else if (L.id === 2 && L2.img.sky) { c.drawImage(L2.img.sky, 0, 0, 900, 720, px, py, pw * 1.3, ph * 1.3); if (L2.img.b_shop) c.drawImage(L2.img.b_shop, px + 10, py + 10, pw - 20, (pw - 20) * 0.99); }
    else if (L.id === 4 && L4.img.l4_sq) { const im = L4.img.l4_sq, sh = im.width * ph / pw; c.drawImage(im, 0, (im.height - sh) * 0.6, im.width, sh, px, py, pw, ph); }
    else if (L.id === 5 && L5.img.l5_card) c.drawImage(L5.img.l5_card, 200, 0, 880, 720, px, py, pw, ph);
    else if (L.id === 7 && L7.img.card) c.drawImage(L7.img.card, 200, 0, 880, 720, px, py, pw, ph);
    else if (L.id === 7 && L7.img.plaza) c.drawImage(L7.img.plaza, 200, 0, 880, 720, px, py, pw, ph);
    else if (L.id === 6 && L6.img.card) c.drawImage(L6.img.card, 200, 0, 880, 720, px, py, pw, ph);
    else if (L.id === 8 && L8.card) c.drawImage(L8.card, 200, 0, 880, 720, px, py, pw, ph);
    else if (L.id === 3 && L3.img.comic4) c.drawImage(L3.img.comic4, 200, 0, 880, 720, px, py, pw, ph);
    else { c.fillStyle = '#0c0d10'; c.fillRect(px, py, pw, ph); G.text('?', px + pw / 2, py + 55, { align: 'center', size: 32, color: '#3a3f45' }); }
    if (locked) {
      c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(px, py, pw, ph);
      // замок
      const lx = px + pw / 2, ly = py + ph / 2;
      c.strokeStyle = '#c8a020'; c.lineWidth = 4; c.beginPath(); c.arc(lx, ly - 8, 11, Math.PI, 0); c.stroke();
      Art.R(c, lx - 16, ly - 8, 32, 26, '#c8a020'); Art.R(c, lx - 3, ly, 6, 10, '#3a2a10');
    }
    c.restore();
    G.text('УРОВЕНЬ ' + L.id, x + cw / 2, y + 164, { align: 'center', color: locked ? '#6a6e74' : '#ffd84a' });
    G.text(L.name, x + cw / 2, y + 180, { align: 'center', size: L.name.length > 10 ? 12 : 16, color: locked ? '#6a6e74' : '#f4f0e4', outline: true });
    const subL = G.wrap(L.sub, cw - 14, 8).slice(0, 2), sy = y + 202 + (subL.length - 1) * 11 + 20;   // звёзды сразу под подзаголовком
    subL.forEach((ln, k) => G.text(ln, x + cw / 2, y + 202 + k * 11, { align: 'center', color: '#9aa4ae' }));
    let best = null; try { best = JSON.parse(localStorage.getItem('valera_best2_l' + L.id) || 'null'); } catch (e) {}
    if (best && !locked) G.text('Рекорд: ' + best.total + ' (' + best.rank + ')', x + cw / 2, sy + 20, { align: 'center', size: 8, color: '#8cf08c' });
    if (!locked) { let sb = null; try { sb = JSON.parse(localStorage.getItem('valera_stars_l' + L.id) || 'null'); } catch (e) {}
      const of = G.levelHas(L.id).badges, n = sb ? Math.min(sb.n || 0, of) : 0;     // уровни без значков — без ряда серых значков
          // значки «Ударник»: собранные цветные, остальные серые
      for (let i = 0; i < of; i++) {
        const bx = x + cw / 2 + (i - (of - 1) / 2) * 22, earned = i < n;
        HUD.drawBadge(c, bx, sy, earned);
      } }
    if (locked) G.text(L.start ? 'Пройди уровень ' + (L.id - 1) : 'В разработке', x + cw / 2, y + 226, { align: 'center', size: 8, color: '#a86a5a' });
  });
  if (App.lockedT > 0) G.text('ЭТОТ УРОВЕНЬ ЕЩЁ ЗАКРЫТ!', W / 2, 322, { align: 'center', color: '#ff5a3a', outline: true });
  else if ((G.t * 2 | 0) % 2) G.text('ENTER — выбрать     ESC — назад', W / 2, H - 22, { align: 'center', color: '#e8e0c8' });
}

function drawControls(c) {
  Art.R(c, 0, 0, W, H, '#16191e');
  if (G.Touch && G.Touch.on) return;
  G.text('УПРАВЛЕНИЕ', W / 2, 20, { size: 16, align: 'center', color: '#f06a14', outline: true });
  const rows = [
    ['СТРЕЛКИ / A D', 'Бег'],
    ['ВВЕРХ ВНИЗ / W S', 'Лестницы'],
    ['Z / ПРОБЕЛ / K', 'Прыжок (держи — выше)'],
    ['ВНИЗ', 'Присесть (пули и удары пролетят мимо)'],
    ['ВНИЗ + ПРЫЖОК', 'Спрыгнуть с балки'],
    ['X / J', 'Удар (3 раза — апперкот)'],
    ['C / L', 'Бросить гайку/ключ/кирпич'],
    ['Q / V', 'Сменить снаряд'],
    ['ESC / P', 'Пауза, пропуск сценки'],
    ['ENTER', 'Далее в диалогах'],
    ['M', 'Звук вкл/выкл'],
  ];
  rows.forEach(([k, v], i) => { G.text(k, 60, 60 + i * 20, { color: '#ffd84a' }); G.text(v, 300, 60 + i * 20, { color: '#e8e0c8' }); });
  G.text('Геймпад: A — прыжок, X — удар, B — бросок, Y — смена', W / 2, 272, { align: 'center', size: 8, color: '#9aa4ae' });
  G.text('На телефоне — кнопки на экране', W / 2, 288, { align: 'center', size: 8, color: '#9aa4ae' });
  if ((G.t * 2 | 0) % 2) G.text('ENTER — назад', W / 2, H - 28, { align: 'center' });
}

function drawResults(c) {
  const r = App.results, st = r.st, has = G.levelHas(r.id, st);
  Art.R(c, 0, 0, W, H, '#14171c');
  if (G.img.street) { c.globalAlpha = 0.18; c.drawImage(G.img.street, 0, 0, W, H); c.globalAlpha = 1; }
  G.text('УРОВЕНЬ ' + r.id + ' ПРОЙДЕН!', W / 2, 18, { size: 16, align: 'center', color: '#ffd84a', outline: true });
  G.text(['', '«Севмолот. День первый»', '«Дорога домой»', '«Глюки»', '«Дикие кошки»', '«Погоня»', '«Грибной дождь»', '«Заводоуправление»', '«Закулисье»', '«Подземка»', '«Финал»'][r.id] || '', W / 2, 42, { align: 'center', color: '#c8d0d8' });
  const rows = [
    ['Время', fmtTime(st.time)],
    ['Врагов повержено', st.kills],
    ...(has.deflect ? [['Отбито предметов', st.deflect]] : []),       // только то, что на уровне реально есть
    ...(has.food ? [['Съедено вкусняшек', st.food]] : []),
    ...(has.badges ? [['Значков «Ударник»', Math.min(st.secrets, has.badges) + ' / ' + has.badges]] : []),
    ...(st.shots ? [['Точность', Math.min(100, Math.round(100 * (st.hits || 0) / st.shots)) + '%']] : []),
    ...(st.eggsTotal ? [['Пасхалок найдено', (st.eggs || 0) + ' / ' + st.eggsTotal]] : []),
    ['Получено урона', Math.round(st.dmg)],
    ['Падений (смертей)', st.deaths],
    ['Очки за бой и находки', r.score],
    ['Бонус за время', r.timeBonus],
    ['Без смертей', r.noDeath],
  ];
  const n = Math.min(rows.length, Math.floor(r.shown * 5));
  rows.slice(0, n).forEach(([k, v], i) => {
    G.text(k, (W - 640) / 2 + 110, 66 + i * 17, { color: '#c8d0d8' });
    G.text(String(v), (W - 640) / 2 + 530, 66 + i * 17, { color: '#fff', align: 'right' });
  });
  if (r.shown > 2.3) {
    G.text('ИТОГО: ' + r.total, W / 2, 242, { size: 16, align: 'center', color: '#ffd84a', outline: true });
    G.text(r.balance == null ? 'Не удалось сохранить очки' : 'На счету в магазине: ' + r.balance, W / 2, 296, { align: 'center', color: r.balance == null ? '#ff8975' : '#87edbe' });
    const k = Math.min(1, (r.shown - 2.6) * 3);
    if (k > 0) {
      c.save(); c.translate((W - 640) / 2 + 588, 276); c.scale(1 + (1 - k) * 2, 1 + (1 - k) * 2);
      G.text(r.rank, 0, -20, { size: 40, align: 'center', color: G.gradeColor(r.rank), outline: true });
      c.restore();
      G.text('ОЦЕНКА', (W - 640) / 2 + 588, 236, { size: 7, align: 'center', color: '#c8d0d8' });
      G.text('Звание: ' + r.title, W / 2, 268, { align: 'center', color: '#f06a14' });
    }
  }
  if (r.shown > 1 && (G.t * 2 | 0) % 2) G.text('ENTER — дальше', W / 2, H - 24, { align: 'center' });
}

function drawSoon(c) {
  Art.R(c, 0, 0, W, H, '#0e1014');
  G.text('УРОВЕНЬ 5', W / 2, 90, { size: 24, align: 'center', color: '#e03030', outline: true });
  G.text('СКОРО', W / 2, 126, { size: 16, align: 'center', color: '#f4f0e4', outline: true });
  G.text('Клуб «Дикие кошки». Вова ждёт спасения...', W / 2, 180, { align: 'center', color: '#c8d0d8' });
  G.text('(жду описание следующего уровня)', W / 2, 200, { align: 'center', color: '#8a929a' });
  if ((G.t * 2 | 0) % 2) G.text('ENTER — в меню', W / 2, H - 28, { align: 'center' });
}

// отладка: все атласы (?sprites)
function drawSprites(c) {
  Art.R(c, 0, 0, W, H, '#5a6068');
  let x = 4, y = 4, rowH = 0;
  const sc = App.spriteScale || 0.5;
  for (const [name, sh] of Object.entries(Spr.sheets)) {
    sh.f.forEach((f, i) => {
      const w = f[2] / 2 * sc, h = f[3] / 2 * sc;
      if (x + w > W - 4) { x = 4; y += rowH + 4; rowH = 0; }
      Spr.draw(c, name, i, x + f[4] / 2 * sc, y + f[5] / 2 * sc, 1, { scale: sc });
      x += w + 3; rowH = Math.max(rowH, h);
    });
  }
}

function drawPause(c) {
  c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(0, 0, W, H);
  if (G.Touch && G.Touch.on) return;     // на телефоне — панель из touch.js
  G.text('ПАУЗА', W / 2, 110, { size: 24, align: 'center', color: '#ffd84a', outline: true });
  ['ПРОДОЛЖИТЬ', 'ВЫЙТИ В МЕНЮ'].forEach((s, i) => {
    const sel = App.pauseSel === i;
    G.text((sel ? '> ' : '  ') + s, W / 2, 170 + i * 22, { align: 'center', color: sel ? '#fff' : '#8a929a' });
  });
  G.text('M — звук: ' + (Sound.muted ? 'ВЫКЛ' : 'ВКЛ'), W / 2, 240, { align: 'center', color: '#8a929a' });
}

// ---------- заставка студии (пока идёт загрузка) ----------
const SPLASH_MIN = 3.2, SPLASH_FADE = 0.6;
function splashWord(c, str, y, size, depth) {
  // объёмные буквы: тёмно-красные слои «выдавливания», сверху яркая грань
  for (let d = depth; d >= 1; d--) {
    const k = d / depth;
    const r = Math.round(90 + 40 * (1 - k));
    G.text(str, W / 2 + d, y + d, { size, align: 'center', color: `rgb(${r},0,0)`, shadow: false });
  }
  G.text(str, W / 2, y, { size, align: 'center', color: '#ff1a1a', shadow: false });
  c.save();
  c.beginPath(); c.rect(0, y, W, Math.max(1, Math.round(size * 0.3))); c.clip();
  G.text(str, W / 2, y, { size, align: 'center', color: '#ff7a6a', shadow: false });
  c.restore();
}
function drawSplash(c) {
  // пока шрифт не загружен — чёрный экран, иначе надпись выходит запасным узким шрифтом
  if (!App.fontOK) { App.t = 0; return; }
  if (App.bootErr) { G.text('ОШИБКА ЗАГРУЗКИ', W / 2, 160, { align: 'center' }); G.text('ОБНОВИТЕ СТРАНИЦУ (F5)', W / 2, 184, { align: 'center' }); return; }
  const t = App.t;
  let a = Math.min(1, t / 0.7);
  if (App.splashOut != null) a = Math.max(0, 1 - (t - App.splashOut) / SPLASH_FADE);
  c.globalAlpha = a;
  const drop = Math.round(Math.max(0, 1 - t / 0.7) * -24);
  splashWord(c, 'IZVRASHENIE GAMES', 134 + drop, 32, 5);
  if (t > 0.6) {
    c.globalAlpha = a * Math.min(1, (t - 0.6) / 0.5);
    splashWord(c, 'PRESENT VIDEO GAME', 192, 14, 3);
  }
  // мигающая строка загрузки внизу
  if (App.splashOut == null && t > 1 && Math.floor(t * 2) % 2 === 0)
    G.text('ЗАГРУЗКА...', W / 2, H - 30, { size: 8, align: 'center', color: '#5a1010', shadow: false });
  c.globalAlpha = 1;
}

function draw() {
  const c = ctx;
  c.setTransform(2, 0, 0, 2, 0, 0);
  if (G.wideDraw) G.wideDraw(c);     // телефон: ширина кадра и растяжение под режим
  c.save();
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  if (G.shakeT > 0) c.translate(Math.round(U.rand(-G.shakeAmt, G.shakeAmt)), Math.round(U.rand(-G.shakeAmt, G.shakeAmt)));
  switch (App.state) {
    case 'loading': drawSplash(c); break;
    case 'title': drawTitle(c); break;
    case 'controls': drawControls(c); break;
    case 'shop': Shop.draw(c); break;
    case 'bestiary': Extras.drawBestiary(c); break;
    case 'credits': Extras.drawCredits(c); break;
    case 'difficulty': drawDifficulty(c); break;
    case 'levels': drawLevels(c); break;
    case 'play': App.level.draw(c); if (G.wideUi) G.wideUi(c); G.Impatient.aside(c, App.level); WeaponWheel.draw(c); Pager.draw(c); if (App.paused) drawPause(c); break;
    case 'results': drawResults(c); break;
    case 'soon': drawSoon(c); break;
    case 'sprites': drawSprites(c); break;
  }
  c.restore();
  if (G.flashT > 0) { c.globalAlpha = Math.min(0.7, G.flashT * 3); c.fillStyle = G.flashColor; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  if (G.wideEnd) G.wideEnd();
}

// ---------- цикл ----------
let last = performance.now();
function frame(now) {
  let dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  G.t += dt;
  G.Input.pollGamepad();
  let gdt = dt;
  if (G.hitStop > 0) { G.hitStop -= dt; gdt = dt * 0.1; }
  if (G.shakeT > 0) { G.shakeT -= dt; if (G.shakeT <= 0) G.shakeAmt = 0; }
  if (G.flashT > 0) G.flashT -= dt;
  G.dt = gdt;
  try { update(gdt); } catch (e) { console.error(e); }
  Music.update();
  try { draw(); } catch (e) { console.error(e); }
  G.Input.endFrame();
  requestAnimationFrame(frame);
}

// ---------- загрузка ----------
(async function boot() {
  const fontWait = Promise.race([
    Promise.all([document.fonts.load('8px "Press Start 2P"', 'AZ'), document.fonts.load('8px "Press Start 2P"', 'АЯ')]),
    new Promise(r => setTimeout(r, 2500))]).catch(() => {}).then(() => { App.fontOK = true; });
  requestAnimationFrame(frame);
  const [head, street] = await Promise.all([G.loadImage('assets/valera_head.png'), G.loadImage('assets/street.jpg'), Spr.load(), Spr.loadBGs(), G.Impatient.load(), L2.load(), L3.load(), L4.load(), L5.load(), L6.load(), L7.load(), V4.load()]).catch(e => { console.error(e); App.bootErr = String(e); return []; });
  if (App.bootErr) return;
  G.img.valeraHeadSrc = head; G.img.street = street;
  await fontWait;
  G.img.valeraHud = G.downscale(head, 52, 54);
  G.img.valeraPortrait = G.downscale(head, 120, 122);
  titleActor.a = new G.Actor('valera', 120, 312, 1);
  titleActor.a.setAnim('walk');
  const q = new URLSearchParams(location.search);
  if (q.has('credits')) { startCredits(); return; }
  if (q.has('shop')) { Shop.open(); return; }
  if (q.has('best')) { Extras.openBestiary(); setState('bestiary'); return; }
  if (q.has('sprites')) { App.spriteScale = +(q.get('scale') || 0.5); setState('sprites'); return; }
  if (q.has('edit6')) { startLevel6({ at: +(q.get('x') || 90) }); L6Edit.open(); }
  else if (q.has('l6') && q.has('at')) startLevel6({ at: +q.get('at') });
  else if (q.has('l6boss')) startLevel6({ boss: true });
  else if (q.has('l6wand')) startLevel6({ wand: true });
  else if (q.has('l6dunes')) startLevel6({ dunes: true });
  else if (q.has('l6eat')) startLevel6({ grown: true });
  else if (q.has('l6')) startLevel6();
  else if (q.has('l8')) startLevel8({ stage: q.get('l8') || 'A' });
  else if (q.has('l10')) startLevel10({ part: q.get('l10') || 'intro' });
  else if (q.has('l9')) startLevel9({ part: q.get('l9') || 'tun', ck: +(q.get('ck') || 0) });
  else if (q.has('l7v4')) startLevel7({ stage: q.get('l7v4') || 'intro' });
  else if (q.has('l7wall')) startLevel7({ wall: true });
  else if (q.has('l7yard')) startLevel7({ yard: true });
  else if (q.has('l7sewer')) startLevel7({ sewer: true });
  else if (q.has('l7in')) startLevel7({ inside: true });
  else if (q.has('l7run')) startLevel7({ run: true });
  else if (q.has('l7hall')) startLevel7({ hall: true });
  else if (q.has('l7van')) startLevel7({ van: true });
  else if (q.has('l7plaza')) startLevel7({ plaza: true });
  else if (q.has('l7bus')) startLevel7({ bus: true });
  else if (q.has('l7')) startLevel7();
  else if (q.has('l5')) startLevel5();
  else if (q.has('l5drive')) startLevel5({ drive: true });
  else if (q.has('l5race')) startLevel5({ race: true });
  else if (q.has('l5end')) startLevel5({ end: true });
  else if (q.has('l4')) startLevel4();
  else if (q.has('l4tower')) startLevel4({ tower: true });
  else if (q.has('l4inner')) startLevel4({ inner: true });
  else if (q.has('l4boss')) startLevel4({ boss: true });
  else if (q.has('l4escort')) startLevel4({ escort: true });
  else if (q.has('l3boss')) startLevel3({ boss: true });
  else if (q.has('l3')) startLevel3();
  else if (q.has('l2boss')) startLevel2({ boss: true });
  else if (q.has('l2')) startLevel2();
  else if (q.has('boss')) { Sound.unlock(); startLevel1({ boss: true }); }
  else if (q.has('climb')) { startLevel1({ skip: true }); }
  else if (q.has('tut')) { Sound.unlock(); L1.TUT_ONLY = true; startLevel1(); }   // обучение Юрика в цеху
  else {
    // заставка держится минимум SPLASH_MIN секунд, затем гаснет
    while (App.t < SPLASH_MIN) await new Promise(r => setTimeout(r, 50));
    App.splashOut = App.t;
    await new Promise(r => setTimeout(r, SPLASH_FADE * 1000));
    setState('title'); Music.play('title');
  }
})();
