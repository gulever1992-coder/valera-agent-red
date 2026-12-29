// Стас: три броска с трубы -> быстрый спрыг/рывок -> таран -> возврат.
// Все позы — кадры Google Flow; бой и управление остаются активны.
(() => {
  const { clamp } = L8.K;
  const PIPE = { x: 255, y: 140 }, GROUND = 292;
  const DUR = { reach: 0.14, wind: 0.18, throw: 0.18, drop: 0.42, land: 0.10, run: 0.42, off: 0.20, back: 0.42, climb: 0.38 };
  const go = (s, mode, wait = 0) => { s.mode = mode; s.t = 0; s.wait = wait; };
  L8.Stas = {
    create() { return { mode: 'sit', t: 0, wait: 0.65, shots: 0, cycles: 0 }; },
    update(lv, dt, fire) {
      const A = lv.A, s = A.stas;
      if (!s || A.fall) { A.van = null; return; }
      s.t += dt;
      switch (s.mode) {
        case 'sit': if (s.t >= s.wait) go(s, 'reach'); break;
        case 'reach': if (s.t >= DUR.reach) go(s, 'wind'); break;
        case 'wind':
          if (s.t >= DUR.wind) {
            fire(lv, PIPE.x + 14, PIPE.y - 42, clamp(lv.pl.x + lv.cam, 30, 610), 0.85);
            Sound.play('throw'); s.shots++; go(s, 'throw');
          }
          break;
        case 'throw': if (s.t >= DUR.throw) { if (s.shots >= 3) Sound.play('jump'); go(s, s.shots >= 3 ? 'drop' : 'sit', 0.50); } break;
        case 'drop': if (s.t >= DUR.drop) { go(s, 'land'); Sound.play('land'); G.shake(1.5, 0.08); } break;
        case 'land': if (s.t >= DUR.land) go(s, 'run'); break;
        case 'run': if (s.t >= DUR.run) go(s, 'off'); break;
        case 'off':
          if (s.t >= DUR.off) {
            A.van = { lane: clamp(lv.pl.x + lv.cam, 70, 570), t: -0.85, duration: 0.95 };
            go(s, 'van'); Sound.play('honk'); lv.say('СТАС ЕДЕТ! В СТОРОНУ!', 1.15);
          }
          break;
        case 'van': {
          const v = A.van;
          if (!v) { go(s, 'back'); break; }
          v.t += dt;
          if (v.t >= 0 && !v.rev) { v.rev = true; Sound.play('honk'); }
          const z = v.t / v.duration;
          if (z >= 0.90 && !v.hit) {
            v.hit = true;
            if (Math.abs(lv.pl.x + lv.cam - v.lane) < 58) { lv.hurt(18, v.lane); G.shake(6, 0.18); }
          }
          if (z >= 1.40) { A.van = null; go(s, 'back'); }
          break;
        }
        case 'back': if (s.t >= DUR.back) go(s, 'climb'); break;
        case 'climb': if (s.t >= DUR.climb) { s.shots = 0; s.cycles++; go(s, 'sit', 0.5); } break;
      }
    },
    draw(lv, c) {
      const A = lv.A, s = A && A.stas;
      if (!s || !A.on || A.fall || s.mode === 'off' || s.mode === 'van') return;
      const data = window.L8D.stasPipe8;
      if (!data || !L8.img.stasPipe8) return;
      let x = PIPE.x, y = PIPE.y, scale = 0.7, frame = 'sit';
      const k = d => clamp(s.t / d, 0, 1), runFrame = () => 'run' + ((s.t * 18 | 0) % 3);
      switch (s.mode) {
        case 'sit': frame = (lv.t * 3 | 0) % 2 ? 'sit2' : 'sit'; break;
        case 'reach': case 'wind': case 'throw': frame = s.mode; break;
        case 'drop': { const u = k(DUR.drop); x += u * 35; y += (GROUND - PIPE.y) * u * u; frame = u < 0.45 ? 'jump' : 'fall'; scale += 0.15 * u; break; }
        case 'land': x += 35; y = GROUND; scale = 0.85; frame = 'land'; break;
        case 'run': x = PIPE.x + 35 + (G.VW + 70 - PIPE.x - 35) * k(DUR.run); y = GROUND; scale = 0.85; frame = runFrame(); break;
        case 'back': x = -60 + 260 * k(DUR.back); y = GROUND; scale = 0.85; frame = runFrame(); break;
        case 'climb': { const u = k(DUR.climb); x = 200 + (PIPE.x - 200) * u; y = GROUND + (PIPE.y - GROUND) * u - Math.sin(Math.PI * u) * 55; scale = 0.85 - 0.15 * u; frame = u < 0.6 ? 'jump' : 'fall'; break; }
      }
      L8.spr(c, 'stasPipe8', data.n.indexOf(frame), x - lv.cam, y, scale);
    },
  };
})();
