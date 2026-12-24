// Dobór jakości: ostrożny start według urządzenia, potem korekta według zmierzonych klatek.
export function pickTier(gl) {
  const phone = matchMedia('(pointer: coarse)').matches, mem = navigator.deviceMemory || (phone ? 4 : 8), cores = navigator.hardwareConcurrency || 4;
  const maxTexture = Math.min(gl.capabilities.maxTextureSize, 8192);
  const low = mem <= 3 || cores <= 4 && phone || maxTexture < 4096;
  if (low) return { name: 'low', density: 84, atlas: 2048, maxTexture: 4096, shadow: 1024, records: 70, fieldX: 32, level: 1 };
  if (phone) return { name: 'phone', density: 116, atlas: 2048, maxTexture: 8192, shadow: 1024, records: 110, fieldX: 36, level: 0 };
  return { name: 'desktop', density: 180, atlas: 4096, maxTexture, shadow: 2048, records: 190, fieldX: 44, level: 0 };
}

/** Kolejne stopnie: ułamek rozdzielczości i co ile klatek odświeżać cienie (0 = stoją w miejscu). */
const LEVELS = [[1, 1], [.8, 1], [.66, 2], [.5, 3]];

export function createGovernor(gl, tier, resize) {
  let level = tier.level, seen = [], skip = 40, frame = 0, before = 0, locked = false, last = 0;
  const cap = matchMedia('(pointer: coarse)').matches ? 2 : 1.75;
  const apply = () => { gl.setPixelRatio(Math.max(.6, Math.min(devicePixelRatio || 1, cap) * LEVELS[level][0])); resize(); };
  apply();
  return {
    get level() { return level; },
    shadows: true,
    /** Ustala jakość na sztywno, np. do zrzutów ekranu. */
    lock(n) { locked = true; level = n; apply(); },
    pause() { last = 0; skip = Math.max(skip, 12); },
    tick(now) {
      const every = LEVELS[level][1]; this.shadows = frame++ % every === 0;
      const dt = last ? now - last : 0; last = now; if (!dt || dt > 250) return; if (skip-- > 0) return;
      seen.push(dt); if (seen.length < 50) return;
      const mid = seen.sort((a, b) => a - b)[25]; seen = [];
      if (locked) return;
      // tryb oszczędzania energii trzyma 30 kl./s bez względu na jakość: wtedy cofamy obniżkę
      if (before && mid > before * .93) { level--; locked = true; before = 0; skip = 30; apply(); return; }
      if (mid > 21 && level < LEVELS.length - 1) { before = mid; level++; skip = 30; apply(); } else before = 0;
    },
  };
}
