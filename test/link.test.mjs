import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { asterischi, linkRotti } from '../scripts/link.mjs';

const sito = async (html) => {
  const d = await mkdtemp(join(tmpdir(), 'ky-'));
  await mkdir(join(d, 'storia'));
  await writeFile(join(d, 'storia', 'index.html'), '<h2 id="massafra">Massafra</h2>');
  await writeFile(join(d, 'a.jpg'), '');
  await writeFile(join(d, 'index.html'), html);
  return linkRotti(d, '/all-of-ky');
};

test('link validi', async () => assert.deepEqual(await sito(
  '<a href="/all-of-ky/storia/#massafra">x</a><a href="https://example.com">y</a>'), []));
test('manca il prefisso', async () => assert.equal((await sito('<a href="/storia/">x</a>')).length, 1));
test('pagina inesistente', async () => assert.equal((await sito('<a href="/all-of-ky/tour/">x</a>')).length, 1));
test('ancora inesistente', async () => assert.equal((await sito('<a href="/all-of-ky/storia/#bari">x</a>')).length, 1));
test('immagine inesistente', async () => assert.equal((await sito('<img src="/all-of-ky/b.jpg">')).length, 1));
test('immagine esistente', async () => assert.deepEqual(await sito('<img src="/all-of-ky/a.jpg">'), []));
test('maiuscole sbagliate', async () => assert.equal((await sito('<img src="/all-of-ky/A.jpg">')).length, 1));
test('ancora nella stessa pagina', async () => {
  assert.deepEqual(await sito('<p id="qui"></p><a href="#qui">x</a>'), []);
  assert.equal((await sito('<a href="#altrove">x</a>')).length, 1);
});
test('asterischi del corsivo rimasti nel testo', () => {
  assert.deepEqual(asterischi('<li>esce *The Globe*</li><script>a *b* c</script>'), ['*The Globe*']);
  assert.deepEqual(asterischi('<li>esce <em>The Globe</em></li>'), []);
});
