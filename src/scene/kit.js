// Klocki do budowania modeli oraz „pieczenie": scalanie setek brył w jedną siatkę i jeden atlas.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const C = { Y: 0xffd21a, INK: 0x14171b, WHITE: 0xf3f5f5, GREY: 0xb9c0c4, BLUE: 0x2f55ff, GRAPH: 0x2a2f36 };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** Oddaje przeglądarce głos, gdy praca trwa dłużej niż kilka milisekund. */
let slice = 0;
export const rest = (force) => { const now = performance.now(); if (!force && now - slice < 8) return null; return new Promise((r) => setTimeout(() => { slice = performance.now(); r(); })); };
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/** Kolor bryły. `flat` daje ostre krawędzie, `glow` własne światło. */
export const mat = (c, o = {}) => { const m = new T.MeshStandardMaterial({ color: c, roughness: .4 }); m.userData.solid = { color: new T.Color(c), glow: 0, ...o }; return m; };
export const glow = (c, i = 1) => mat(c, { glow: i });
/** Węzeł, który porusza się osobno. Bryły pod nim trafią do jednej siatki. */
export const dyn = (g) => { g.userData.dyn = true; return g; };

const mesh = (geo, m, x = 0, y = 0, z = 0) => { const g = new T.Mesh(geo, m); g.position.set(x, y, z); return g; };
export const rb = (w, h, d, r, m, x, y, z) => mesh(new RoundedBoxGeometry(w, h, d, r > .06 && Math.max(w, h, d) > .7 ? 2 : 1, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m, x, y, z);
export const cyl = (r, h, m, x, y, z, s = 36, r2 = r) => mesh(new T.CylinderGeometry(r2, r, h, s), m, x, y, z);
export function bar(a, b, r, m) { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A); const g = cyl(r, d.length(), m, 0, 0, 0, 10); g.position.copy(A).add(B).multiplyScalar(.5); g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return g; }

/** Rysowanie w jednostkach sceny, dzięki czemu nadruki są ostre. */
export class Pen {
  constructor(ctx, s, ox = 0, oy = 0) { this.x = ctx; this.s = s; this.ox = ox; this.oy = oy; }
  X(v) { return this.ox + v * this.s; }
  Y(v) { return this.oy + v * this.s; }
  box(a, b, w, h, f, r = 0, line = 0) { const x = this.x, s = this.s; x.beginPath(); x.roundRect(this.X(a), this.Y(b), w * s, h * s, r * s); return this.ink(f, line); }
  dot(a, b, r, f, line = 0) { const x = this.x; x.beginPath(); x.arc(this.X(a), this.Y(b), r * this.s, 0, 7); return this.ink(f, line); }
  ink(f, line) { const x = this.x; if (line) { x.strokeStyle = f; x.lineWidth = line * this.s; x.stroke(); } else { x.fillStyle = f; x.fill(); } return this; }
  line(p, f, w) { const x = this.x; x.beginPath(); p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](this.X(q[0]), this.Y(q[1]))); x.strokeStyle = f; x.lineWidth = w * this.s; x.lineJoin = x.lineCap = 'round'; x.stroke(); return this; }
  text(t, a, b, z, f, o = {}) { const x = this.x, s = this.s; x.fontStretch = o.wide ? 'expanded' : 'normal'; x.font = `${o.w || 600} ${z * s}px ${o.mono ? 'ui-monospace, Menlo, Consolas, "DejaVu Sans Mono", monospace' : 'Archivo, "Helvetica Neue", Arial, sans-serif'}`; x.letterSpacing = (o.wide ? -z * s * .03 : 0) + 'px'; x.textAlign = o.align || 'left'; x.textBaseline = 'middle'; x.fillStyle = f; x.fillText(t, this.X(a), this.Y(b), o.max ? o.max * s : undefined); return x.measureText(t).width / s; }
}

/** Nadruk na bryle. Obraz trafia do wspólnego atlasu dopiero w bake(). */
export function decal(w, d, draw, o = {}) {
  const g = new T.Mesh(o.geo || new T.PlaneGeometry(w, d), new T.MeshBasicMaterial());
  if (!o.wall && !o.geo) g.rotation.x = -Math.PI / 2;
  g.userData.decal = { w, d, draw, basic: o.basic ? 1 : 0 };
  return g;
}

const addGlow = (m, decals) => {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow;varying float vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow=glow;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow;')
      .replace('#include <emissivemap_fragment>', decals ? 'totalEmissiveRadiance+=diffuseColor.rgb*vGlow;diffuseColor.rgb*=1.-vGlow;' : 'totalEmissiveRadiance+=diffuseColor.rgb*vGlow;');
  };
  m.customProgramCacheKey = () => 'glow' + decals;
  return m;
};

/**
 * Zamienia drzewo brył w dwie siatki: kolorowe bryły i nadruki.
 * Zwraca sync(), które co klatkę przepisuje położenia ruchomych węzłów.
 */
export async function bake(root, { density = 150, atlas = 4096, maxTexture = 8192, roughness = .4 } = {}) {
  root.updateMatrixWorld(true);
  const solids = new Map(), prints = new Map(), all = [], inv = new T.Matrix4();
  const ownerOf = (n) => { while (n && !n.userData.dyn && n !== root) n = n.parent; return n || root; };
  root.traverse((n) => { if (n.isMesh && !n.isInstancedMesh && (n.material.userData?.solid || n.userData.decal)) all.push(n); });

  // atlas: układanie prostokątów na półkach
  const decals = all.filter((n) => n.userData.decal), pad = 6;
  let s = density, H = 0;
  const pack = () => { let x = pad, y = pad, row = 0; for (const n of [...decals].sort((a, b) => b.userData.decal.d - a.userData.decal.d)) { const q = n.userData.decal, w = Math.ceil(q.w * s), h = Math.ceil(q.d * s); if (x + w + pad > atlas) { x = pad; y += row + pad; row = 0; } q.x = x; q.y = y; x += w + pad; row = Math.max(row, h); } return y + row + pad; };
  while ((H = pack()) > maxTexture || Math.max(...decals.map((n) => n.userData.decal.w), 0) * s + 2 * pad > atlas) s *= .9;
  let map = null;
  if (decals.length) {
    const c = document.createElement('canvas'); c.width = atlas; c.height = H; const ctx = c.getContext('2d');
    for (const n of decals) { const q = n.userData.decal; ctx.save(); ctx.beginPath(); ctx.rect(q.x, q.y, q.w * s, q.d * s); ctx.clip(); q.draw(new Pen(ctx, s, q.x, q.y)); ctx.restore(); await rest(); }
    map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
    map.onUpdate = () => { c.width = c.height = 1; map.onUpdate = null; }; // obraz jest już w pamięci karty
  }

  for (const n of all) {
    await rest();
    const owner = ownerOf(n), q = n.userData.decal, S = n.material.userData.solid;
    let g = n.geometry.clone(); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (S?.flat) { g = g.toNonIndexed(); g.computeVertexNormals(); }
    if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
    g.applyMatrix4(inv.copy(owner.matrixWorld).invert().multiply(n.matrixWorld));
    const N = g.attributes.position.count, gl = new Float32Array(N).fill(q ? q.basic : S.glow);
    if (q) { const uv = g.attributes.uv; for (let i = 0; i < N; i++) uv.setXY(i, (q.x + uv.getX(i) * q.w * s) / atlas, 1 - (q.y + (1 - uv.getY(i)) * q.d * s) / H); }
    else { g.deleteAttribute('uv'); const col = new Float32Array(N * 3); for (let i = 0; i < N; i++) S.color.toArray(col, i * 3); g.setAttribute('color', new T.BufferAttribute(col, 3)); }
    g.setAttribute('glow', new T.BufferAttribute(gl, 1));
    const m = q ? prints : solids; if (!m.has(owner)) m.set(owner, []); m.get(owner).push(g); n.geometry.dispose();
    if (n === owner) n.layers.disableAll(); else n.removeFromParent(); // ruchomy węzeł zostaje jako sam układ współrzędnych
  }

  await rest(true);
  const batches = [];
  const build = (parts, material, shadow) => {
    if (!parts.size) return null;
    const list = [...parts].map(([o, g]) => [o, mergeGeometries(g)]);
    const b = new T.BatchedMesh(list.length, list.reduce((a, [, g]) => a + g.attributes.position.count, 0), list.reduce((a, [, g]) => a + g.index.count, 0), material);
    b.sortObjects = false; b.castShadow = shadow; b.receiveShadow = true; b.frustumCulled = false; b.matrixAutoUpdate = false;
    const items = list.map(([o, g]) => { const id = b.addInstance(b.addGeometry(g)); g.dispose(); return { o, id, on: true }; });
    batches.push({ b, items }); return b;
  };
  const solid = build(solids, addGlow(new T.MeshStandardMaterial({ vertexColors: true, roughness }), 0), true);
  await rest(true);
  build(prints, map && addGlow(new T.MeshStandardMaterial({ map, transparent: true, roughness: .6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 1), false);
  const shown = (o) => { while (o && o !== root.parent) { if (!o.visible) return false; o = o.parent; } return true; };
  const ids = new Map(batches[0]?.items.map((i) => [i.o, i.id]));
  return {
    meshes: batches.map((x) => x.b),
    tint: (o, color) => solid.setColorAt(ids.get(o), color),
    sync() { root.updateMatrixWorld(); for (const { b, items } of batches) for (const i of items) { const v = shown(i.o); if (v !== i.on) b.setVisibleAt(i.id, i.on = v); if (v) b.setMatrixAt(i.id, i.o.matrixWorld); } },
  };
}
