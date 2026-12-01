// Проверка сенсора в консоли страницы ?touch: eval(await (await fetch('tools/touch/test_touch.js')).text())
// Настоящие PointerEvent (pointerType touch, несколько пальцев) по слою #touch; кадры гоняются вручную (пауза rAF в скрытой вкладке не мешает).
window.TT = (() => {
  if (window.__errs === undefined) { window.__errs = []; const ce = console.error; console.error = (...a) => { __errs.push(a.map(x => (x && x.stack) || String(x)).join(' ').slice(0, 300)); ce(...a); }; }
  if (window.__drv) { clearInterval(window.__drv); window.__drv = 0; }
  const box = document.getElementById('touch');
  const ev = (t, id, x, y) => box.dispatchEvent(new PointerEvent(t, { pointerId: id, pointerType: 'touch', isPrimary: id === 1, clientX: x, clientY: y, bubbles: true, cancelable: true }));
  const frames = n => { for (let i = 0; i < n; i++) { const dt = 1 / 60; G.t += dt; G.dt = dt; if (G.shakeT > 0) G.shakeT -= dt; if (G.flashT > 0) G.flashT -= dt; if (G.hitStop > 0) G.hitStop -= dt; try { update(dt); if (i % 4 === 0 || i === n - 1) draw(); } catch (e) { console.error(e); } G.Input.endFrame(); try { Touch.tick(); } catch (e) { console.error(e); } } };
  const sec = async s => { const n = Math.round(s * 60); for (let i = 0; i < n; i += 15) { frames(Math.min(15, n - i)); await new Promise(r => setTimeout(r, 6)); } };
  const pos = k => { const b = Touch.btns.find(b => b.slot === k || b.ic === k || b.a[0] === k); if (b) return [b.x, b.y]; const p = document.querySelectorAll('#touch .tb'); throw new Error('нет кнопки ' + k + ': ' + Touch.btns.map(b => b.ic)); };
  const pad = d => { const u = Touch.u, L = Touch.set.left, mb = Touch.set.move === 'both', c = [L ? innerWidth - (mb ? 126 : 118) * u : (mb ? 126 : 118) * u, innerHeight - (mb ? 98 : 88) * u], v = { left: [-66, -2], right: [66, -2], up: [0, -64], down: [0, 54], ur: [50, -50], ul: [-50, -50], dr: [50, 45], dl: [-50, 45] }[d]; return [c[0] + v[0] * u, c[1] + v[1] * u]; };
  const at = k => (Array.isArray(k) ? k : ['left', 'right', 'up', 'down', 'ur', 'ul', 'dr', 'dl'].includes(k) ? pad(k) : pos(k));
  let n = 10;
  return { errs: __errs, sec, frames, ev,
    down(k, id = 1) { const [x, y] = at(k); ev('pointerdown', id, x, y); }, move(k, id = 1) { const [x, y] = at(k); ev('pointermove', id, x, y); }, up(id = 1) { ev('pointerup', id, 0, 0); },
    async hold(k, s, id = 1) { this.down(k, id); await sec(s); this.up(id); await sec(0.05); },
    async tap(k) { const id = n++; this.down(k, id); await sec(0.06); this.up(id); await sec(0.12); },
    async skip(max = 60) { for (let i = 0; i < max; i++) { if (Pager.msg) { await sec(0.8); await this.tap([innerWidth / 2, innerHeight / 2]); await sec(0.5); continue; } const b = Touch.btns.find(b => b.slot === 'skip'); if (!b) { if (Touch.L && (Touch.L.pad || Touch.L.kind === 'aim')) return true; await sec(0.25); continue; } await this.tap('skip'); await sec(0.3); } return false; },
    st() { const lv = App.level, P = lv && lv.P, pl = Touch.player(); return { s: App.state, mode: lv && lv.mode, part: lv && lv.partName, kind: Touch.kind, pad: Touch.L && Touch.L.pad, b: Touch.btns.map(b => b.ic + (b.badge ? ':' + b.badge : '') + (b.cap ? '[' + b.cap + ']' : '')).join(' '), x: pl ? Math.round(pl.x) : P && Math.round(P.x), y: pl ? Math.round(pl.y) : P && Math.round(P.y), hp: pl ? pl.hp : P && P.hp, errs: __errs.slice(-3) }; } };
})();
