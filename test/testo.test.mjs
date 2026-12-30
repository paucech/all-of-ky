import test from 'node:test';
import assert from 'node:assert/strict';
import { amici, corsivo } from '../src/lib/testo.ts';

test('corsivo: gli asterischi diventano <em>, il resto resta testo', () => {
  assert.equal(corsivo('Da *Orestea* a *Persiani*, R&B <3'), 'Da <em>Orestea</em> a <em>Persiani</em>, R&amp;B &lt;3');
});

test('amici: il primo nome di ogni amico diventa un link al suo Instagram', () => {
  assert.equal(
    amici('Ginko e R&B, poi Ginko'),
    '<a href="https://www.instagram.com/ginkoy3p/">Ginko</a> e R&amp;B, poi Ginko',
  );
  assert.equal(amici('Mothz, KSUB'), 'Mothz, KSUB');
});
