// Robi zrzuty projektów z pl.json do public/img. Za pierwszym razem pobiera przeglądarkę testową.
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
const run = (cmd) => execSync(cmd, { stdio: 'inherit' });
const { projects } = JSON.parse(readFileSync('src/content/pl.json', 'utf8')).work;
run('npx -y playwright install chromium');
for (const p of projects) {
  if (!p.url || !p.image) continue;
  try { run(`npx -y playwright screenshot --viewport-size=1600,1000 --wait-for-timeout=6000 "${p.url}" "public${p.image}"`); }
  catch { console.error(`Nie udało się zrobić zrzutu: ${p.url}. Zrób go ręcznie i zapisz jako public${p.image}`); }
}
