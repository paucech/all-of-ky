import test from 'node:test';
import assert from 'node:assert/strict';
import { corsivo } from '../src/lib/testo.ts';

test('corsivo: gli asterischi diventano <em>, il resto resta testo', () => {
  assert.equal(corsivo('Da *Orestea* a *Persiani*, R&B <3'), 'Da <em>Orestea</em> a <em>Persiani</em>, R&amp;B &lt;3');
});
