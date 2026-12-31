// Босс ур.3 — огромный таракан, ПОКАДРОВЫЙ (Cuphead-стиль). Все кадры — целые рисунки Flow (правки одного мастер-кадра),
// сборка tools/p3b/build_frames4.py -> assets/l3/roach_f/*.png + js/roach_frames.js (window.ROACH_F).
// Отстрел рук без стыков: на кадр поверх маски руки (минус «движущаяся» часть кадра mv_*) кладётся рисунок без рук (noarm).
// Кадры: base; sg1-3 обрез целится (влево, вниз-влево), sg4/sg5 через грудь вправо; sp1-3 дихлофос (вправо, вниз), sp4/sp5 влево;
// pp2/pp3 газета (удар слева), ppR2 между ног (дальше центра не бьёт, ppR3 — длинная лапа, отклонён), ppU2 замах; ppU, ppR, pp1 — БРАК (5-я рука / рука из живота); smD/smD2/smB сигарета;
// stU/stD топот; fAng/fLau/fPai/fSca лица; acC/acS/acS2 кислота (только без рук). pp1 НЕ использовать (лишняя рука).
(function () {
  const NS = typeof L3 !== 'undefined' ? L3 : (window.L3 = window.L3 || {});
  const F = window.ROACH_F; if (!F) return;
  const ARMS = ['uL', 'uR', 'lL', 'lR'], DIR = 'assets/l3/roach_f/';
  const ITEM = { sg: 'uL', sp: 'uR', pp: 'lL', sm: 'lR' };       // группа кадров -> рука с предметом
  const NEED = { stU: ['lL'], stD: ['lL', 'lR'], ppU2: ['uL'] };             // кадры топота двигают нижние руки
  const BAD = { pp1: 1, ppU: 1, ppR: 1, ppR3: 1 };                     // брак Flow: лишняя рука / рука из живота
  let tmp = null;

  NS.Roach = class {
    constructor() {
      this.key = 'base'; this.t = 0; this.kt = 0; this.lost = {}; this.flash = 0; this.pop = 0; this.sq = 0;
      this.k = 270 / F.h; this.x = L3.BCX; this.y = 314; this.cache = {};
      if (!NS.ROACH_IMG) {
        const I = NS.ROACH_IMG = {}, ld = n => G.loadImage(DIR + n + '.png').then(im => { if (im) I[n] = im; });
        for (const k in F.fr) { if (BAD[k]) continue; ld('f_' + k); if (F.fr[k].mv) ld('mv_' + k); }
        for (const a of ARMS) ld('arm_' + a); ld('noarm');
        for (let i = 0; i < 4; i++) { ld('ring_' + i); ld('shot_' + i); }   // дым-кольца и дробь (Flow, tools/p3b/build_fx.py)
      }
      this.I = NS.ROACH_IMG;
    }
    get ready() { return !!(this.I.f_base && this.I.noarm); }
    // кадр можно показать при текущих потерях? (предмет отстреленной руки не рисуем)
    ok(key) {
      if (!F.fr[key] || BAD[key]) return false;
      const g = ITEM[key.slice(0, 2)]; if (g && this.lost[g]) return false;
      return !(NEED[key] || []).some(a => this.lost[a]);
    }
    set(key) { if (!this.ok(key)) key = 'base'; if (key !== this.key) { this.prev = this.key; this.fade = 1; this.key = key; this.kt = 0; } }
    update(dt) { this.t += dt; this.kt += dt; this.flash = Math.max(0, this.flash - dt); this.pop = Math.max(0, this.pop - dt * 7); this.fade = Math.max(0, (this.fade || 0) - dt * 10); }
    place(x, y) { this.x = x; this.y = y; }
    // точка кадра (px исходника) -> логика 640x360
    pt(x, y) { return [this.x + (x - F.ax) * this.k, this.y + (y - F.ay) * this.k]; }
    get allLost() { return ARMS.every(a => this.lost[a]); }
    // плечо и кончик предмета руки в текущем кадре
    sh(a) { return this.pt(...F.arm[a].sh); }
    tip(a) { const f = F.fr[this.key], g = ITEM[this.key.slice(0, 2)]; return this.pt(...(g === a && f.tip ? f.tip : F.arm[a].tip)); }
    tipOf(key, a) { const f = F.fr[key]; return this.pt(...(f && f.tip ? f.tip : F.arm[a].tip)); }
    // точки для попаданий по руке: от плеча до предмета
    armPts(a) {
      const g = ITEM[this.key.slice(0, 2)], [sx, sy] = this.sh(a), [tx, ty] = this.tip(a);
      if (g === a) return [0.35, 0.6, 0.85, 1].map(u => [sx + (tx - sx) * u, sy + (ty - sy) * u]);
      const [cx, cy] = this.pt(...F.arm[a].c);
      return [[(sx + cx) / 2, (sy + cy) / 2], [cx, cy], [(cx + tx) / 2, (cy + ty) / 2], [tx, ty]];
    }
    // кадр с учётом отстреленных рук (кэш по кадру и набору потерь)
    comp(key) {
      const I = this.I, lk = ARMS.filter(a => this.lost[a]).join('');
      if (!lk || key.startsWith('ac')) return I['f_' + key] || null;
      if (key === 'base' && lk.length === 8) return I.noarm || null;
      const id = key + '|' + lk; if (this.cache[id]) return this.cache[id];
      const f = I['f_' + key], hasMv = F.fr[key] && F.fr[key].mv, mv = hasMv ? I['mv_' + key] : null;
      if (!f || !I.noarm || (hasMv && !mv) || ARMS.some(a => this.lost[a] && !I['arm_' + a])) return null;
      const W = F.W, H = F.H, c = document.createElement('canvas'); c.width = W; c.height = H;
      const x = c.getContext('2d'); x.drawImage(f, 0, 0, W, H);
      const t = document.createElement('canvas'); t.width = W; t.height = H; const y = t.getContext('2d');
      for (const a of ARMS) if (this.lost[a]) {
        y.globalCompositeOperation = 'source-over'; y.clearRect(0, 0, W, H); y.drawImage(I['arm_' + a], 0, 0, W, H);
        if (mv) { y.globalCompositeOperation = 'destination-out'; y.drawImage(mv, 0, 0, W, H); }
        x.globalCompositeOperation = 'destination-out'; x.drawImage(t, 0, 0);
        y.globalCompositeOperation = 'source-in'; y.drawImage(I.noarm, 0, 0, W, H);
        x.globalCompositeOperation = 'source-over'; x.drawImage(t, 0, 0);
      }
      return (this.cache[id] = c);
    }
    draw(c, x, y) {
      G.Extras?.meet('ЦАРЬ-ТАРАКАН');
      if (x != null) this.place(x, y);
      const im = this.comp(this.ok(this.key) ? this.key : 'base') || this.comp('base'); if (!im) return;
      // плавная смена кадра: старый кадр под новым, новый проявляется за ~0.1 с
      const pv = this.fade > 0 && this.prev ? this.comp(this.ok(this.prev) ? this.prev : 'base') : null;
      const k = this.k, s = Math.sin(this.t * 3.4);
      const sy = 1 + 0.012 * s - 0.05 * this.pop + this.sq, sx = 1 - 0.008 * s + 0.03 * this.pop - this.sq * 0.6;
      c.save(); c.translate(this.x, this.y); c.scale(sx * k, sy * k); c.translate(-F.ax, -F.ay);
      let src = im;
      if (this.flash > 0 || pv) {
        tmp = tmp || document.createElement('canvas'); tmp.width = F.W; tmp.height = F.H;
        const t = tmp.getContext('2d'); t.clearRect(0, 0, F.W, F.H);
        if (pv && pv !== im) { t.drawImage(pv, 0, 0, F.W, F.H); t.globalAlpha = 1 - this.fade; }
        t.drawImage(im, 0, 0, F.W, F.H); t.globalAlpha = 1;
        if (this.flash > 0) { t.globalCompositeOperation = 'source-atop'; t.fillStyle = 'rgba(255,255,255,' + Math.min(0.7, this.flash * 6) + ')'; t.fillRect(0, 0, F.W, F.H); t.globalCompositeOperation = 'source-over'; }
        src = tmp;
      }
      c.drawImage(src, 0, 0, F.W, F.H);
      c.restore();
    }
  };
  NS.ROACH_ITEM = ITEM;
})();
