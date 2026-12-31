import { test } from 'node:test';
import assert from 'node:assert/strict';
import posti from '../src/lib/posti.json' with { type: 'json' };
import { sedute } from '../src/lib/platea.ts';

test('sedute: a ogni disco tante poltrone quante canzoni, tutte diverse', () => {
  for (const n of [7, 12, 21, 22]) {
    const s = sedute(n);
    assert.equal(s.length, n);
    assert.equal(new Set(s.map((p) => `${p.x} ${p.y}`)).size, n);
  }
});

test('sedute: sette canzoni stanno in una fila sola', () => {
  assert.equal(new Set(sedute(7).map((p) => p.y)).size, 1);
});

test('sedute: più canzoni che poltrone è un errore', () => {
  assert.throws(() => sedute(posti.length + 1), /poltrone/);
});

test('sedute: si legge da sinistra a destra, dalla fila in fondo', () => {
  const s = sedute(22);
  assert.deepEqual(s, s.toSorted((a, b) => a.y - b.y || a.x - b.x));
});

test('sedute: le aree da puntare non si coprono e stanno lontane dai bordi', () => {
  const s = sedute(22);
  for (const a of s) {
    assert.ok(a.area.x >= 4 && a.area.x + a.area.w <= 96, `troppo al bordo: ${a.area.x}`);
    for (const b of s)
      if (a !== b)
        assert.ok(
          a.area.x + a.area.w <= b.area.x + 0.01 || b.area.x + b.area.w <= a.area.x + 0.01 ||
          a.area.y + a.area.h <= b.area.y + 0.01 || b.area.y + b.area.h <= a.area.y + 0.01,
        );
  }
});
