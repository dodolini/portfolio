// Wypisuje wszystko, co trzeba jeszcze uzupełnić przed publikacją. Nie blokuje budowania.
import { readFileSync, existsSync } from 'node:fs';
const env = existsSync('.env') ? readFileSync('.env', 'utf8') : '';
const value = (key) => process.env[key] || (env.match(new RegExp(`^${key}=(.+)$`, 'm')) || [])[1] || '';
const todo = [];
for (const lang of ['pl', 'en']) {
  const data = JSON.parse(readFileSync(`src/content/${lang}.json`, 'utf8'));
  const walk = (node, path) => {
    if (typeof node === 'string') { if (/\[[^\]]+\]/.test(node)) todo.push(`${lang}.json  ${path}: ${node}`); }
    else if (node && typeof node === 'object') for (const key in node) walk(node[key], path ? `${path}.${key}` : key);
  };
  walk(data, '');
  if (!data.layers.stack) todo.push(`${lang}.json  layers.stack: technologie, w których pracujesz (puste, więc ukryte)`);
  if (!data.about.personal) todo.push(`${lang}.json  about.personal: dwa zdania o Tobie (puste, więc ukryte)`);
  if (!data.reviews.items.length) todo.push(`${lang}.json  reviews.items: prawdziwe opinie (brak, więc sekcja jest ukryta)`);
}
if (!process.env.NETLIFY && (!value('SITE_URL') || value('SITE_URL').includes('twoja-domena'))) todo.push('.env  SITE_URL: adres strony');
if (!value('PUBLIC_CONTACT_EMAIL')) todo.push('.env  PUBLIC_CONTACT_EMAIL: adres widoczny na stronie (opcjonalny)');
if (todo.length) console.log(`\nDo uzupełnienia przed publikacją (${todo.length}):\n  - ${todo.join('\n  - ')}\n`);
