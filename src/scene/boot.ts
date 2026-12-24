// Lekki starter: najpierw treść, potem 3D. Bez WebGL zostaje zwykła strona z obrazami.
const html = document.documentElement;
const root = document.querySelector<HTMLElement>('[data-root]');

function canRender() {
  if ((navigator as any).connection?.saveData) return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch { return false; }
}

const idle = (fn: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 1200 }) : setTimeout(fn, 200));

if (root) {
  if (canRender()) {
    const start = () => idle(() => import('./main.js').then((m) => m.mount(root)).catch((error) => { console.error(error); html.classList.add('flat'); }));
    if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
  } else html.classList.add('flat');
  // menu na telefonie zamyka się po wyborze
  const menu = root.querySelector<HTMLDetailsElement>('.menu');
  menu?.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) menu.open = false; });
}
