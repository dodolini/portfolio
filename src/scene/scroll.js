// Krokowy scroll: jeden gest to jeden przystanek. Na dotyku robi to przeglądarka (scroll-snap).
import { clamp } from './kit.js';

export function createScroll({ stops: els, still }) {
  const html = document.documentElement, coarse = matchMedia('(pointer: coarse)');
  let at = [], anim = null, ended = 0, lastWheel = 0, lastSize = 0, sum = 0, moved = 0, lastY = -1, held = false, on = false;
  const top = () => window.scrollY, end = () => at[at.length - 1] ?? 0;
  const measure = () => { const y = top(); at = els.map((e) => Math.round(e.getBoundingClientRect().top + y)); };
  const jump = (y) => window.scrollTo({ top: y, behavior: 'instant' });
  const position = () => { const y = top(); if (y <= at[0]) return 0; for (let i = 1; i < at.length; i++) if (y < at[i]) return i - 1 + (y - at[i - 1]) / (at[i] - at[i - 1]); return at.length - 1 + (y - end()) / innerHeight; };
  const snap = (v) => { if (html.style.scrollSnapType !== v) html.style.scrollSnapType = v; };

  function go(i, ms) {
    const a = top(), b = at[clamp(i, 0, at.length - 1)];
    if (still.matches || Math.abs(a - b) < 2) { jump(b); anim = null; return; }
    if (coarse.matches) snap('none');
    anim = { a, b, t: performance.now(), ms: ms || clamp(700 + Math.abs(b - a) / innerHeight * 450, 750, 1800) };
  }

  function wheel(e) {
    if (!on || still.matches || e.ctrlKey || !e.deltaY) return;
    const y = top(), E = end(), dy = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1);
    if (!anim && dy > 0 && y >= E - 3) return;
    if (!anim && y > E + 3) { if (dy < 0 && y + dy <= E) { e.preventDefault(); lastWheel = e.timeStamp; lastSize = 1e5; go(at.length - 1, 420); } return; }
    e.preventDefault();
    const n = e.timeStamp, d = Math.abs(dy), gap = n - lastWheel; lastWheel = n;
    if (anim) { lastSize = d; return; }
    // odróżnia nowy ruch od rozpędu gładzika
    const fresh = gap > 150 || d > lastSize * 1.4 + 4 || (n - ended > 260 && d >= 60); lastSize = d;
    if (!fresh && sum === 0) return;
    sum = gap > 150 ? dy : sum + dy; if (Math.abs(sum) < 6) return; sum = 0;
    let i; if (dy > 0) i = at.findIndex((s) => s > y + 4); else { i = at.length - 1; while (i > 0 && at[i] >= y - 4) i--; }
    go(i);
  }

  function tick(now) {
    if (anim) { const q = clamp((now - anim.t) / anim.ms), e = q < .5 ? 4 * q ** 3 : 1 - (-2 * q + 2) ** 3 / 2; jump(anim.a + (anim.b - anim.a) * e); if (q >= 1) { anim = null; ended = moved = now; } return; }
    const y = top(); if (y !== lastY) { lastY = y; moved = now; }
    if (still.matches) return snap('none');
    if (coarse.matches) return snap(y < end() - 3 ? 'y mandatory' : 'none');
    snap('none');
    if (!held && now - moved > 170 && y < end() - 3) { const i = Math.round(position()); if (Math.abs(at[i] - y) > 3) go(i, 560); }
  }

  const click = (e) => { const a = e.target.closest?.('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey) return; const el = document.getElementById(a.hash.slice(1)); if (!el) return;
    let i = els.indexOf(el); if (i < 0) i = els.findIndex((s) => el.contains(s) && Math.abs(s.getBoundingClientRect().top - el.getBoundingClientRect().top) < 4);
    if (i >= 0) { e.preventDefault(); history.pushState(null, '', a.hash); go(i); } };
  const down = (e) => { if (e.pointerType === 'mouse') held = true; }, up = () => { held = false; moved = performance.now(); };
  const watch = new ResizeObserver(() => { if (!anim) measure(); });
  measure();
  return {
    top, position, go, measure, tick, stops: () => at, indexOf: (el) => els.indexOf(el),
    start() { on = true; measure(); els.forEach((e) => { e.style.scrollSnapAlign = 'start'; e.style.scrollSnapStop = 'always'; }); watch.observe(document.body);
      addEventListener('wheel', wheel, { passive: false }); addEventListener('click', click); addEventListener('pointerdown', down, true); addEventListener('pointerup', up, true); addEventListener('touchstart', () => { anim = null; }, { passive: true }); },
    stop() { on = false; snap(''); removeEventListener('wheel', wheel); removeEventListener('click', click); watch.disconnect(); },
  };
}
