import test from 'node:test';
import assert from 'node:assert/strict';
import { controlla } from '../src/lib/controlli.mjs';

const fonte = { id: 'doc-1', data: { url: 'https://youtu.be/YHLgpc1mESM' } };
const brano = (id, extra = {}) => ({ id, body: '', data: {
  album: 'the-globe', edizione: 'originale', traccia: 1, spotify: 'x',
  riferimenti: [], fonti: ['doc-1'], interpretazione: false, ...extra } });
const capitolo = (body) => ({ id: '01-massafra', body, data: {} });
const prova = (x) => controlla({ album: [{ id: 'the-globe', data: { fonti: [] } }], brani: [], capitoli: [], fonti: [fonte], riferimenti: [], ...x });
const unErrore = (errori, ...parti) => {
  assert.equal(errori.length, 1, errori.join('\n'));
  for (const p of parti) assert.ok(errori[0].includes(p), errori[0]);
};

test('contenuti corretti', () => assert.deepEqual(prova({ brani: [brano('a')] }), []));
test('fonte inesistente', () => unErrore(prova({ brani: [brano('a', { fonti: ['dco-1'] })] }), 'a', 'dco-1'));
test('riferimento inesistente', () => unErrore(prova({ brani: [brano('a', { riferimenti: ['amleto'] })] }), 'a', 'amleto'));
test('album inesistente', () => unErrore(prova({ brani: [brano('a', { album: 'the-glob' })] }), 'a', 'the-glob'));
test('fonte inesistente in un album', () => unErrore(
  prova({ album: [{ id: 'the-globe', data: { fonti: ['dco-1'] } }] }), 'the-globe', 'dco-1'));
test('traccia doppia', () => unErrore(prova({ brani: [brano('a'), brano('b')] }), 'a', 'b'));
test('stessa traccia in edizioni diverse', () =>
  assert.deepEqual(prova({ brani: [brano('a'), brano('b', { edizione: 'deluxe' })] }), []));
test('senza fonti serve l\'etichetta', () => {
  unErrore(prova({ brani: [brano('a', { fonti: [] })] }), 'a', 'interpretazione');
  assert.deepEqual(prova({ brani: [brano('a', { fonti: [], interpretazione: true })] }), []);
});
test('nota al minuto di una fonte in archivio', () => assert.deepEqual(prova({ capitoli: [capitolo(
  'Testo.[^01-massafra-1]\n\n[^01-massafra-1]: [Documentario, 12:34](https://youtu.be/YHLgpc1mESM?t=754)')] }), []));
test('nota verso una fonte non in archivio', () => unErrore(prova({ capitoli: [capitolo(
  'Testo.[^01-massafra-1]\n\n[^01-massafra-1]: [Altro](https://example.com/x)')] }), '01-massafra', 'example.com'));
test('etichetta senza il nome del capitolo', () => unErrore(prova({ capitoli: [capitolo(
  'Testo.[^1]\n\n[^1]: [Documentario](https://youtu.be/YHLgpc1mESM)')] }), '01-massafra', '[^1]'));
test('nota richiamata ma non scritta', () => unErrore(prova({ capitoli: [capitolo(
  'Testo.[^01-massafra-1]')] }), '01-massafra', '[^01-massafra-1]'));
test('richiamo seguito da due punti', () => assert.deepEqual(prova({ capitoli: [capitolo(
  'Ecco[^01-massafra-1]: testo.\n\n[^01-massafra-1]: [Doc](https://youtu.be/YHLgpc1mESM)')] }), []));
test('stessa ancora nello stesso album', () => unErrore(prova({ brani: [
  brano('the-globe/01-hybris'), brano('the-globe/02-hybris', { traccia: 2 })] }), '01-hybris', '02-hybris'));
test('brano senza alcun link di ascolto', () => {
  unErrore(prova({ brani: [brano('a', { spotify: undefined })] }), 'a', 'ascolta');
  assert.deepEqual(prova({ brani: [brano('a', { spotify: undefined, ascolta: 'https://music.apple.com/x' })] }), []);
});
test('frase di 15 parole', () => {
  const con = (n) => prova({ fonti: [{ ...fonte, data: { ...fonte.data, frase: { testo: 'a '.repeat(n).trim() } } }] });
  unErrore(con(15), 'doc-1', '15 parole');
  assert.deepEqual(con(14), []);
});
test('le pagine hanno gli stessi controlli dei capitoli', () => unErrore(prova({ pagine: [{ id: 'premi-e-tour', data: {},
  body: 'Testo.[^premi-e-tour-1]' }] }), 'premi-e-tour'));
test('fonte inesistente in un feat', () => unErrore(
  prova({ feat: [{ id: 'cvlt', data: { fonti: ['x'] } }] }), 'cvlt', '"x"'));
test('fonte inesistente in un concerto', () => unErrore(
  prova({ concerti: [{ id: 'roma', data: { fonti: ['x'] } }] }), 'roma', '"x"'));
test('disco inesistente in un capitolo', () => {
  const con = (disco) => prova({ capitoli: [{ ...capitolo('Testo.'), data: { disco } }] });
  unErrore(con('the-glob'), '01-massafra', 'the-glob');
  assert.deepEqual(con('the-globe'), []);
  assert.deepEqual(con(undefined), []);
});
