import * as T from 'three';
import { mat } from './kit.js';

/** Klocek ze ściętymi krawędziami, bez niewidocznego spodu: 18 trójkątów. Góra na y=0... h w dół. */
export function blockGeometry(w, h, d, r) {
  const X = w / 2, Z = d / 2, x = X - r, z = Z - r, p = [], n = [];
  const quad = (a, b, c, e, na, nb, nc, ne) => { for (const v of [a, b, c, a, c, e]) p.push(...v); for (const v of [na, nb, nc, na, nc, ne]) n.push(...v); };
  const U = [0, 1, 0];
  quad([-x, h / 2, z], [x, h / 2, z], [x, h / 2, -z], [-x, h / 2, -z], U, U, U, U);
  for (const [dx, dz] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
    const N = [dx, 0, dz], tx = dz, tz = -dx, at = (u, y, out, rad) => [dx * out[0] + tx * u, y, dz * out[1] + tz * u];
    const half = dx ? Z : X, hi = dx ? z : x, O = [X, Z], I = [x, z];
    const a = at(-half, -h / 2, O), b = at(half, -h / 2, O), c = at(half, h / 2 - r, O), e = at(-half, h / 2 - r, O), f = at(hi, h / 2, I), g = at(-hi, h / 2, I);
    quad(a, b, c, e, N, N, N, N);
    quad(e, c, f, g, N, N, U, U);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  geo.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  return geo;
}

/** Pole żółtych klocków, które unoszą się pod kursorem. */
export function buildField(q) {
  const scene = new T.Scene(), nx = q.fieldX, nz = 46, N = nx * nz;
  const im = new T.InstancedMesh(blockGeometry(.94, 5, .94, .08), mat(0xffc800), N);
  im.material.roughness = .6; im.castShadow = im.receiveShadow = true; im.frustumCulled = false; scene.add(im);
  const key = new T.DirectionalLight(0xffffff, 2.5); key.position.set(-15, 10, -6); key.castShadow = true;
  const s = key.shadow; s.mapSize.set(q.shadow, q.shadow); Object.assign(s.camera, { left: -26, right: 26, top: 22, bottom: -22, near: 1, far: 70 }); s.bias = -.0008; s.normalBias = .03; s.radius = 4;
  scene.add(key); scene.environmentIntensity = .42;
  const hs = new Float32Array(N), ray = new T.Raycaster(), pl = new T.Plane(new T.Vector3(0, 1, 0), -.6), hit = new T.Vector3(), c = new T.Vector3();
  const m = im.instanceMatrix.array; for (let i = 0; i < N; i++) { m[i * 16] = m[i * 16 + 5] = m[i * 16 + 10] = m[i * 16 + 15] = 1; m[i * 16 + 12] = (i % nx) - nx / 2 + .5; m[i * 16 + 14] = Math.floor(i / nx) - nz / 2 + .5; }
  let first = true;
  return { scene, update(o) {
    if (o.ptr) { ray.setFromCamera(o.ptr, o.cam); if (ray.ray.intersectPlane(pl, hit)) c.lerp(hit, .16); }
    else c.lerp(hit.set(o.home[0] + Math.sin(o.t * .5) * 1.5, 0, o.home[1] + Math.cos(o.t * .4) * 1.2), first ? 1 : .03);
    for (let i = 0; i < N; i++) {
      const x = m[i * 16 + 12], z = m[i * 16 + 14], r2 = (x - c.x) ** 2 + (z - c.z) ** 2, r = Math.sqrt(r2);
      let g = .22 * Math.sin(x * .55 + o.t * .7) * Math.cos(z * .5 - o.t * .5);
      if (r < 16) g += 3.3 * Math.exp(-r2 / 11) + .5 * Math.cos(r * 1.1 - o.t * 2) * Math.exp(-r * .2);
      hs[i] = first ? g : hs[i] + (g - hs[i]) * .16; m[i * 16 + 13] = hs[i] - 2.5;
    }
    im.instanceMatrix.needsUpdate = true; first = false;
  } };
}
