import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { scenaDi } from '../src/lib/scena.ts';

const brani = readdirSync('src/content/brani', { recursive: true })
  .filter((f) => f.endsWith('.md'))
  .map((f, i) => ({ id: f.replaceAll('\\', '/').slice(0, -3), data: { traccia: i } }));

test('un brano con un oggetto ha la sua scena', () => {
  const s = scenaDi({ id: 'i-nomi-del-diavolo/12-paganini', data: { traccia: 12 } });
  assert.equal(s.img, 'palco-paganini');
  assert.match(s.alt, /violino/);
});
test('i brani violenti hanno la luce rossa, gli altri calda', () => {
  assert.match(scenaDi({ id: 'anche-gli-eroi-muoiono/06-berserker', data: { traccia: 6 } }).alt, /rossa/);
  assert.match(scenaDi({ id: 'anche-gli-eroi-muoiono/05-mostro', data: { traccia: 5 } }).alt, /calda/);
});
test('ogni brano ha una scena che esiste', () => {
  assert.equal(brani.length, 70);
  for (const b of brani) assert.ok(existsSync(`public/scene/${scenaDi(b).img}.webp`), `${b.id}: ${scenaDi(b).img}`);
});
