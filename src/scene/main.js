import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { clamp, lerp, smooth } from './kit.js';
import { buildStack } from './stack.js';
import { buildWorld } from './world.js';
import { buildField } from './field.js';
import { pickTier, createGovernor } from './quality.js';
import { createScroll } from './scroll.js';

const COMPACT = '(max-width:899px),(max-aspect-ratio:1/1)', SHORT = '(min-width:600px) and (max-height:480px)';
const LIGHT = new T.Color(0xe9eded), DARK = new T.Color(0x0d0f12), YELLOW = new T.Color(0xffd21a);
const breathe = () => new Promise((r) => ('requestIdleCallback' in window ? requestIdleCallback(r, { timeout: 400 }) : setTimeout(r, 60)));

function place(cam, az, el, dist, tx, ty, tz) {
  cam.position.set(tx + Math.sin(az) * Math.cos(el) * dist, ty + Math.sin(el) * dist, tz + Math.cos(az) * Math.cos(el) * dist);
  cam.lookAt(tx, ty, tz); cam.updateMatrixWorld();
}

export async function mount(root) {
  const html = document.documentElement, canvas = document.getElementById('scene');
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  const gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.shadowMap.autoUpdate = false; gl.toneMapping = T.NeutralToneMapping; gl.autoClear = false;
  const tier = pickTier(gl), still = matchMedia('(prefers-reduced-motion: reduce)'), compactMq = matchMedia(COMPACT), shortMq = matchMedia(SHORT);
  const compact = () => compactMq.matches && !shortMq.matches;
  const env = new T.PMREMGenerator(gl).fromScene(new RoomEnvironment(), .03).texture;
  await Promise.all(['500 20px Archivo', '800 expanded 40px Archivo'].map((f) => document.fonts.load(f, 'Aż').catch(() => 0)));

  const story = $('[data-story]'), city = $('[data-city]'), field = $('[data-field]'), copy = $('[data-hero-copy]'), rail = $('[data-rail]');
  const cards = $$('[data-project]'), info = cards.map((c) => ({ name: c.dataset.title, image: c.dataset.image }));
  const view = (k, el, host) => ({ k, el, host, cam: new T.PerspectiveCamera(26, 1, .5, 200), scene: null, ptr: null, yaw: 0, vy: 0, px: 0, py: 0, first: true, key: '' });
  const views = [view('stack', $('[data-stage]'), story), view('world', $('[data-city-stage]'), city), view('field', field, field)];
  const scroll = createScroll({ stops: $$('[data-stop]'), still });
  const caps = $$('[data-cap]').map((c) => ({ c, host: c.closest('[data-stop]'), shown: '' }));

  let W = 0, H = 0, dead = false, raf = 0, t0 = performance.now();
  const resize = () => { W = canvas.clientWidth; H = canvas.clientHeight; if (W && H) gl.setSize(W, H, false); views.forEach((v) => { v.key = ''; }); };
  const governor = createGovernor(gl, tier, resize);

  const fit = (v, w, h) => { const t = 2 * Math.tan(v.cam.fov * Math.PI / 360); return Math.max(w / (t * v.w / v.h), h / t); };
  const shift = (v, x, y) => { v.cam.aspect = v.w / v.h; v.cam.setViewOffset(v.w, v.h, -x * v.w, -y * v.h, v.w, v.h); v.cam.updateProjectionMatrix(); };
  const bg = new T.Color();

  // wolne miejsce na bryłę, zmierzone na prawdziwym układzie strony
  const h1 = $('h1'), side = $('.hero-side'), room = { top: 0, height: 0, hero: 0, title: 0, cap: 0 };
  const measureRoom = () => {
    const top = story.getBoundingClientRect().top, a = h1.getBoundingClientRect(), b = side.getBoundingClientRect(), pad = parseFloat(getComputedStyle(copy).paddingLeft), left = copy.getBoundingClientRect().left + pad;
    room.top = a.bottom - top; room.height = Math.max(120, b.top - a.bottom); room.hero = left + side.offsetWidth + 24;
    const short = shortMq.matches; room.cap = left + (short ? 300 : Math.min(390, innerWidth * .36)) + 24; room.title = left + (short ? 300 : Math.min(520, innerWidth * .42)) + 24;
  };
  new ResizeObserver(measureRoom).observe(copy);

  function drawStack(v, t, calm) {
    const s = v.scene, small = compact(), pos = scroll.position(), p = clamp(pos, 0, 5), o = smooth(.05, 1, p), low = small ? 0 : smooth(820, 560, innerHeight);
    const H0 = { e: small ? .13 : .1, az: .52, el: .46, w: small ? 13.6 : 20.4, ox: small ? 0 : .135, oy: small ? (room.top + room.height / 2) / v.h - .5 : .155 + .075 * low };
    const beside = (left, w, x) => [Math.max(w, 12.4 * v.w / (v.w - left)), Math.max(x, (left + v.w) / 2 / v.w - .5)];
    if (!small) [H0.w, H0.ox] = beside(room.hero, H0.w, H0.ox);
    const S = small ? { w: 14.5, ox: 0, oy: -.12 } : { w: 23, ox: .2, oy: 0 };
    if (!small) [S.w, S.ox] = beside(room.title, S.w, S.ox);
    const [capW, capX] = small ? [0, 0] : beside(room.cap, 0, .18);
    const near = smooth(1, 2, p); let act = clamp(p - 2, 0, 3); const a = Math.floor(Math.min(act, 2.999)), q = smooth(0, 1, act - a); act = a + q;
    const A = [.42, .28, -.42, .5], E = small ? [.72, .95, .72, .72] : [.7, .98, .66, .66], Wd = small ? [12.4, 11.4, 12.4, 12.6] : [18.4, 17, 17.8, 18];
    const e = lerp(H0.e, 1, o), az = lerp(lerp(H0.az, .62, o), lerp(A[a], A[a + 1], q), near), el = lerp(lerp(H0.el, .3, o), lerp(E[a], E[a + 1], q), near);
    const wf = lerp(lerp(H0.w, S.w * 1.05, o), Math.max(capW, lerp(Wd[a], Wd[a + 1], q)), near), ox = lerp(lerp(H0.ox, S.ox, o), capX, near), oy = lerp(H0.oy, S.oy, o) - (small ? .02 : .03) * near;
    const hh = lerp(small ? 8.8 * v.h / room.height : 12.75 * (1 + .2 * low), lerp(small ? 18 : 16, small ? 8.2 : 10.6, near), o);
    copy.style.opacity = 1 - smooth(.18, .55, p);
    const st = s.update({ e: e + (calm ? 0 : .012 * Math.sin(t * .9)), dark: o, t, rot: v.yaw + v.px * (near ? .1 : .16), ptr: calm ? null : v.ptr, cam: v.cam, act, near, demo: !calm && near > .6 ? 1 : 0, snap: v.first || calm });
    let ty = st.h * .5; if (near) { const i = Math.floor(Math.min(act, 2.999)); ty = lerp(ty, lerp(st.ys[i], st.ys[i + 1], act - i) + .2, near); }
    shift(v, ox, oy); place(v.cam, az, clamp(el - v.py * .07, .1, 1.4), fit(v, wf, hh), 0, ty, 0);
    bg.copy(LIGHT).lerp(DARK, smooth(.2, .75, p)); return st.who >= 0 ? 'grab' : '';
  }

  function drawWorld(v, t, calm) {
    const s = v.scene, sp = s.spots, small = compact(), c = clamp(scroll.position() - 6, -1, 3), p = clamp((c + 1) * .5), m = clamp(c, 0, 3), i = Math.floor(Math.min(m, 2.999)), f = smooth(0, 1, m - i), w = [0, 0, 0];
    let q = 1, x, z, a, lift = 0;
    if (i === 0) { q = f; x = sp[0].x; z = sp[0].z; a = sp[0].r; w[0] = 1; }
    else { x = lerp(sp[i - 1].x, sp[i].x, f); z = lerp(sp[i - 1].z, sp[i].z, f); a = lerp(sp[i - 1].r, sp[i].r, f); lift = Math.sin(Math.PI * f); w[i - 1] = 1 - smooth(.5, 1, f); w[i] = smooth(0, .5, f); }
    const rot = (v.yaw + v.px * .1 + (calm ? 0 : Math.sin(t * .12) * .12)) * (1 - q);
    shift(v, lerp(small ? 0 : .12, small ? 0 : .2, q), lerp(small ? .07 : .1, small ? -.13 : 0, q));
    place(v.cam, lerp(.5, a + .12 + v.px * .12, q), lerp(lerp(.75, .42, p), .16 + lift * .42, q) - v.py * .05, lerp(fit(v, small ? 31 : 46, 22) * lerp(1.12, .95, p), fit(v, small ? 6.8 : 13, 7) * (1 + lift * .75), q), x * q, lerp(.6, 2.1, q), z * q);
    bg.copy(DARK); return s.update({ rot, t, w, q, compact: small, ptr: calm ? null : v.ptr, cam: v.cam, snap: v.first || calm }) >= 0 ? 'pointer' : '';
  }

  function drawField(v, t, calm) {
    const wide = clamp((v.w / v.h - .25) / .85);
    shift(v, 0, 0); place(v.cam, 0, lerp(1.05, .86, wide), lerp(58, 30, wide), .5, 0, 1);
    v.scene.update({ t, ptr: calm ? null : v.ptr, cam: v.cam, home: [lerp(0, -4.5, wide), lerp(-4.5, 5, wide)] }); bg.copy(YELLOW); return '';
  }
  const paint = { stack: drawStack, world: drawWorld, field: drawField };

  function tick(now) {
    if (dead) return; raf = requestAnimationFrame(tick);
    if (canvas.clientWidth !== W || canvas.clientHeight !== H) { resize(); scroll.measure(); }
    scroll.tick(now); captions(); governor.tick(now);
    const calm = still.matches, t = calm ? 2 : (now - t0) / 1000 + 2; let drew = false;
    const onScreen = views.map((v) => [v, v.el.getBoundingClientRect()]).filter(([, r]) => r.bottom > 0 && r.top < innerHeight);
    if (calm) { const key = onScreen.map(([v, r]) => v.k + Math.round(r.top) + !!v.scene).join() + Math.round(scroll.top()) + W; if (key === views[0].key) return; views[0].key = key; }
    gl.setScissorTest(false); 
    for (const [v, r] of onScreen) {
      v.w = r.width; v.h = r.height;
      v.yaw += v.vy; v.vy *= .92; const k = v.first || calm ? 1 : .075, mx = v.ptr && !calm ? v.ptr.x : 0, my = v.ptr && !calm ? v.ptr.y : 0; v.px += (mx - v.px) * k; v.py += (my - v.py) * k;
      let cur = ''; if (v.scene) cur = paint[v.k](v, t, calm); else bg.copy(v.k === 'field' ? YELLOW : DARK);
      if (cur !== v.cur) { v.cur = cur; v.host.style.cursor = cur; }
      gl.setViewport(r.left, H - r.bottom, r.width, r.height); gl.setScissor(r.left, H - r.bottom, r.width, r.height); gl.setScissorTest(true);
      gl.setClearColor(bg, 1); gl.clear();
      if (v.scene) { gl.shadowMap.needsUpdate = v.first || governor.shadows; gl.render(v.scene.scene, v.cam); v.first = false; drew = true; }
    }
    if (!drew) governor.pause();
  }

  function captions() {
    const pos = scroll.position();
    for (const x of caps) { const o = 1 - smooth(.22, .62, Math.abs(scroll.indexOf(x.host) - pos)), s = o.toFixed(2); if (s !== x.shown) { x.shown = s; x.c.style.opacity = s; x.c.style.visibility = o < .02 ? 'hidden' : 'visible'; } }
    const o = smooth(.7, 1, pos) * (1 - smooth(5.05, 5.4, pos)); rail.style.opacity = o; rail.style.visibility = o < .02 ? 'hidden' : 'visible';
    const on = Math.round(pos) - 2; if (on !== rail._on) { rail._on = on; [...rail.children].forEach((b, i) => (i === on ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'))); }
  }

  for (const v of views) {
    let drag = null, x0 = 0, y0 = 0; const host = v.host;
    const set = (e) => { const r = v.el.getBoundingClientRect(); if (e.clientY < r.top || e.clientY > r.bottom) { v.ptr = null; return; } (v.ptr ||= new T.Vector2()).set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height * 2 - 1)); };
    host.addEventListener('pointermove', (e) => { set(e); if (drag !== null) { v.vy = (e.clientX - drag) * .0035; drag = e.clientX; } });
    host.addEventListener('pointerdown', (e) => { if (e.target.closest('a,button,input,textarea,label,summary')) return; set(e); drag = x0 = e.clientX; y0 = e.clientY; });
    host.addEventListener('pointerleave', () => { v.ptr = null; });
    host.addEventListener('pointercancel', () => { v.ptr = null; drag = null; });
    addEventListener('pointerup', (e) => {
      if (drag !== null && v.k === 'world' && v.scene && v.ptr && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) { const h = v.scene.hit(v.ptr, v.cam); if (h >= 0) scroll.go(scroll.indexOf(cards[h])); }
      drag = null; if (e.pointerType !== 'mouse') v.ptr = null;
    });
  }
  // utrata karty graficznej: wracamy do zwykłej strony
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; cancelAnimationFrame(raf); scroll.stop(); caps.forEach((x) => { x.c.style.cssText = ''; }); copy.style.opacity = ''; html.classList.remove('live'); html.classList.add('flat'); });

  const build = { stack: () => buildStack(tier, root.dataset.lang), world: () => buildWorld(tier, info), field: () => buildField(tier) };
  async function prepare(v) {
    const s = await build[v.k](); s.scene.environment = env; const r = v.el.getBoundingClientRect(); v.w = r.width; v.h = r.height;
    v.scene = s; paint[v.k](v, 2, true); v.scene = null; // pierwszy układ, żeby skompilować właściwe shadery
    await gl.compileAsync(s.scene, v.cam); v.scene = s; v.first = true; views[0].key = '';
  }
  await prepare(views[0]);
  html.classList.add('live'); scroll.start(); raf = requestAnimationFrame(tick);
  for (const v of views.slice(1)) { await breathe(); governor.pause(); await prepare(v); governor.pause(); }
  html.dataset.ready = 'all';

  if (import.meta.env.DEV || location.hash === '#debug') window.__scene = { gl, views, scroll, governor, tier };
}
