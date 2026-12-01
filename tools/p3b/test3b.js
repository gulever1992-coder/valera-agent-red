// Бот боя ур.3 (таракан на риге). В консоли на ?l3boss:
//   await import('/tools/p3b/test3b.js?'+Date.now()); await __B3.run({ tries: 3 })
// Гоняет симуляцию синхронно (update 1/60), жмёт кнопки через G.Input. Отчёт: время фаз, смерти, урон, дроп.
(() => {
  const I = G.Input, DT = 1 / 60;
  const shotPath = (x, y, vx, vy, grav, n = 50) => { const p = []; for (let i = 0; i < n; i++) { vy += grav * DT; x += vx * DT; y += vy * DT; p.push([x, y]); } return p; };
  function targets(ar) {
    const b = ar.boss, T = [];
    for (const a of ['uL', 'uR', 'lL', 'lR']) if (!b.lost[a]) for (const p of b.armPts(a)) T.push(p);
    if (!T.length) { const hb = b.headBox, bb = b.bodyBox; T.push([hb.x + hb.w / 2, hb.y + hb.h / 2], [bb.x + bb.w / 2, bb.y + bb.h / 2]); }
    return T;
  }
  function think(ar, M) {
    const pl = ar.player, b = ar.boss, D = I.down = {}; I.hit = {};
    const press = k => { D[k] = true; I.hit[k] = true; };
    if (!pl || pl.dead || !ar.fighting) return;
    M.react = (M.react || 0) - DT;
    // 1) опасности
    let danger = 0, flee = 0;
    for (const w of ar.waves) { const d = (pl.x - w.x) * w.dir; if (d > 0 && d < 55 && pl.onGround) danger = 2; }
    for (const g of ar.world.globs) { let x = g.x, y = g.y, vy = g.vy, t = 0; while (y < L3.AG - 50 && t < 2) { vy += 900 * DT; x += g.vx * DT; y += vy * DT; t += DT; } if (t < 0.8 && Math.abs(x - pl.x) < 28) flee = Math.sign(pl.x - x) || 1; }
    const s = b.st;
    if (s.name === 'paper' && pl.x < 260) flee = 1;
    if (s.name === 'spray' && s.t > 0.5 && pl.x > 420) flee = -1;
    for (const m of ar.mist || []) if (Math.hypot(m.x - pl.x, m.y - (pl.y - 40)) < 45) flee = Math.sign(pl.x - m.x) || 1;
    for (const q of ar.pellets || []) { const t = (pl.x - q.x) / (q.vx || 1); if (t > 0 && t < 0.35) { const y = q.y + q.vy * t; if (y > pl.y - 90 && y < pl.y) danger = 2; } }
    const acidHere = ar.acid.find(a => pl.x > a.x1 - 6 && pl.x < a.x2 + 6);
    if (acidHere && !flee) flee = pl.x - (acidHere.x1 + acidHere.x2) / 2 > 0 ? 1 : -1;
    // кольца
    let ring = null, rd = 1e9;
    for (const r of ar.rings) { if (r.back) continue; const d = Math.hypot(r.x - pl.x, r.y - (pl.y - 46)); if (d < rd) { rd = d; ring = r; } }
    if (ring && rd < 70) {
      const f = ring.x < pl.x ? -1 : 1;
      if (ring.pink && M.skill > Math.random() * 0.3 + 0.5) { pl.weapon = 'swatter'; if (pl.facing !== f) D[f < 0 ? 'left' : 'right'] = true; else if (rd < 46 && !pl.atk) press('punch'); return; }
      if (pl.weapon === 'chalk' && pl.ammo3.chalk > 0 && Math.abs(ring.y - (pl.y - 52)) < 14) { if (pl.facing !== f) D[f < 0 ? 'left' : 'right'] = true; else if (!pl.atk) press('punch'); return; }
      flee = -f; if (rd < 40 && pl.onGround) danger = 2;
    }
    if (danger && M.react <= 0 && pl.onGround) { press('jump'); M.react = 0.25 + (1 - M.skill) * 0.3; }
    M.c = M.c || {}; const tag = flee ? 'flee' : danger ? 'jump' : 'act'; M.c[tag] = (M.c[tag] || 0) + DT;
    if (flee) { D[flee < 0 ? 'left' : 'right'] = true; if (pl.x < 20 || pl.x > L3.AVW - 20) press('jump'); return; }
    // 2) подбор
    const need = pl.hp < 60 || pl.ammo3.chalk < 8;
    const pk = ar.world.pickups.filter(p => !p.dead && p.y > L3.AG - 30 && !ar.acid.some(a => p.x > a.x1 && p.x < a.x2)).sort((a, c) => Math.abs(a.x - pl.x) - Math.abs(c.x - pl.x))[0];
    if (need && pk && Math.abs(pk.x - pl.x) > 6) { M.c.pick = (M.c.pick || 0) + DT; D[pk.x < pl.x ? 'left' : 'right'] = true; return; }
    // 3) атака: проверка трёх траекторий мела
    pl.weapon = pl.ammo3.chalk > 0 ? 'chalk' : 'swatter';
    const T = targets(ar);
    if (pl.weapon === 'chalk' && !pl.atk) {
      for (const f of [pl.facing, -pl.facing]) {
        const paths = [['flat', shotPath(pl.x + f * 24, pl.y - 52, f * 470, -20, 120)], ['diag', shotPath(pl.x + f * 24, pl.y - 84, f * 300, -440, 120)], ['vert', shotPath(pl.x + f * 8, pl.y - 100, f * 10, -560, 120)]];
        for (const [k, P] of paths) if (P.some(([x, y]) => T.some(t => Math.hypot(t[0] - x, t[1] - y) < 15))) {
          if (f !== pl.facing) { D[f < 0 ? 'left' : 'right'] = true; return; }
          if (k !== 'flat') D.up = true; if (k === 'diag') D[f < 0 ? 'left' : 'right'] = true; press('punch'); M.c.shot = (M.c.shot || 0) + 1; return;
        }
      }
    }
    // 4) позиция: держим дистанцию, откуда диагональ достаёт цель
    const t0 = T[0], side = pl.x < L3.BCX ? -1 : 1;
    let off = 60; { const P = shotPath(0, pl.y - 84, 300, -440, 120, 80); const q = P.find(([, y]) => y <= t0[1]); if (q) off = q[0] + 24; }
    const bad = x => ar.acid.some(a => x > a.x1 - 10 && x < a.x2 + 10);
    let want = U.clamp(t0[0] + side * off, 20, L3.AVW - 20); if (bad(want)) { const w2 = U.clamp(t0[0] - side * off, 20, L3.AVW - 20); want = bad(w2) ? want + side * 50 : w2; }
    if (Math.abs(want - pl.x) > 10) D[want < pl.x ? 'left' : 'right'] = true;
    else { const f = t0[0] < pl.x ? -1 : 1; if (pl.facing !== f) D[f < 0 ? 'left' : 'right'] = true; }
    if (pl.weapon === 'swatter' && Math.abs(t0[0] - pl.x) < 60 && !pl.atk) press('punch');
  }
  window.__B3 = {
    async run({ tries = 3, maxT = 400, skill = 0.75 } = {}) {
      const lv = App.level; if (lv.mode !== 'boss') lv.startBoss();
      const R = { noAmmo: {}, src: {}, tries: 0, deaths: 0, phases: [], won: false, time: 0, hpLeft: [] }, M = { skill };
      let ar = lv.arena, ph = 1, t = 0, tryT = 0;
      for (let i = 0; i < maxT * 60; i++) {
        if (lv.arena !== ar || !ar._hk) {
          if (lv.arena !== ar) { ar = lv.arena; ph = 1; tryT = 0; }
          if (ar.player && !ar._hk) { ar._hk = 1; const p = ar.player, oh = p.hurt.bind(p); p.hurt = (d, ...a) => { const before = p.hp, r = oh(d, ...a); if (p.hp < before) { const nr = ar.rings.some(q => Math.hypot(q.x - p.x, q.y - p.y + 46) < 40), ng = ar.world.globs.some(q => Math.hypot(q.x - p.x, q.y - p.y + 40) < 50); const k = 'ф' + ar.boss.phase + ':' + (nr ? 'RING' : ng ? 'GLOB' : ar.boss.st.name + (ar.waves.length ? '/wave' : '')) + (ar.acid.some(q => p.x > q.x1 && p.x < q.x2) ? '/acid' : ''); R.src[k] = (R.src[k] || 0) + Math.round(before - p.hp); } return r; }; }
        }
        if (lv.mode !== 'boss') { if (lv.arena && lv.arena.dying != null || lv.mode !== 'boss') { R.won = true; break; } }
        think(ar, M);
        lv.update(DT); I.endFrame(); t += DT; tryT += DT;
        const b = ar.boss; if (ar.player) { const kk = 'ф' + b.phase; R.noAmmo[kk] = (R.noAmmo[kk] || 0) + (ar.player.ammo3.chalk > 0 ? 0 : DT); R.boxes = ar.world.pickups.filter(p => p.kind === 'chalkbox').length; }
        if (b.phase !== ph) { R.phases.push(`ф${ph}→${b.phase} @${tryT.toFixed(0)}с`); ph = b.phase; }
        if (ar.dying != null && !R.won) { R.won = true; R.time = tryT; R.hpLeft.push(ar.player ? Math.round(ar.player.hp) : "?"); }
        if (ar.player && ar.player.dead && !ar._cnt) { ar._cnt = 1; R.deaths++; R.hpLeft.push('dead ф' + b.phase + ' ' + Math.round(b.hp / b.hpMax * 100) + '% @' + tryT.toFixed(0)); if (R.deaths >= tries) break; }
        if (R.won && ar.dying > 4) break;
        if (i % 600 === 0) await new Promise(r => setTimeout(r, 0));
      }
      I.down = {}; I.hit = {}; R.total = t.toFixed(0); R.c = M.c;
      return R;
    },
  };
})();
