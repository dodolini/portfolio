// Przyklejone menu: zmiana wyglądu po przewinięciu, zaznaczenie bieżącej sekcji, zamykanie na telefonie.
const bar = document.querySelector<HTMLElement>('[data-bar]');
if (bar) {
  const menu = bar.querySelector<HTMLDetailsElement>('.menu')!;
  const links = [...bar.querySelectorAll<HTMLAnchorElement>('[data-nav] a')];
  const sections = [...new Set(links.map((a) => a.hash.slice(1)))].map((id) => document.getElementById(id)!).filter(Boolean);
  let queued = false, openedAt = 0, current = '';

  const update = () => {
    queued = false;
    bar.classList.toggle('stuck', scrollY > 24);
    if (menu.open && Math.abs(scrollY - openedAt) > 80) menu.open = false;
    const line = innerHeight * .4;
    const active = sections.filter((s) => { const r = s.getBoundingClientRect(); return r.top <= line && r.bottom > line; }).pop()?.id || '';
    if (active === current) return;
    current = active;
    for (const a of links) a.hash === `#${active}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  update();

  menu.addEventListener('toggle', () => { openedAt = scrollY; });
  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    if (menu.open && (!menu.contains(target) || target.closest('nav a'))) menu.open = false;
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary')!.focus(); } });
}
