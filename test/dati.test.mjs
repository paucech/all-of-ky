import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

// Astro tiene solo l'ultima voce quando un ID si ripete: qui lo si scopre prima.
const cartella = new URL('../src/data/', import.meta.url);
for (const nome of readdirSync(cartella))
  test(`nessun ID ripetuto in ${nome}`, () => {
    const ids = JSON.parse(readFileSync(new URL(nome, cartella), 'utf8')).map((v) => v.id);
    assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), []);
  });
