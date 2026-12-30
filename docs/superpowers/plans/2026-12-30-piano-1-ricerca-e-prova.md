# All of KY, piano 1: ricerca e prova

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Avere le fonti raccolte, il catalogo verificato e una prova leggibile nel browser: il capitolo "Massafra" e l'album *The Globe* con 12 schede.

**Architecture:** Sito statico Astro. Brani, album e capitoli sono file Markdown; fonti e riferimenti sono due file JSON. Tutte le pagine leggono i contenuti da una sola funzione, che li controlla e blocca la build se qualcosa non torna.

**Tech Stack:** Astro 7, Node 26, `node:test`. Nessun'altra dipendenza nel sito.

**Spec:** [2026-12-30-all-of-ky-design.md](../specs/2026-12-30-all-of-ky-design.md)

## I quattro piani

| Piano | Fasi del progetto | Si scrive |
|---|---|---|
| **1. Ricerca e prova** (questo) | 1, 2 | ora |
| 2. Tutti i testi e la struttura | 3, 4 | dopo il sì sul tono |
| 3. Aspetto e telefono | 5, 6 | dopo il sì sulla struttura |
| 4. Pubblicazione | 7 | alla fine |

I piani 2-4 dipendono da scelte ancora da fare, quindi non si scrivono adesso.

## Global Constraints

- Lingua: solo italiano.
- Indirizzo: `site: 'https://paucech.github.io'`, `base: '/all-of-ky'`.
- Nessun testo di canzone, nemmeno un verso: né nel sito, né nella repo, né negli appunti.
- Frasi da interviste: meno di 15 parole, al massimo una per fonte, con link.
- Scheda brano: circa 120-180 parole, più corta se il materiale è poco.
- Senza una fonte che spieghi il brano: etichetta "interpretazione nostra".
- Vita privata: solo ciò che ha raccontato lui in pubblico.
- Ogni testo passa da `humanizer:humanizer`, poi si ricontrollano i fatti.
- Footer: "Sito non ufficiale, fatto da fan".
- `materiali/` non entra mai nella repo.
- In questo piano nessuno stile oltre a quello del browser.
- Nessun download o installazione fuori da `npm install` di Astro senza un sì. Nessun push.

## Review Focus

1. Un brano cita una fonte o un riferimento scritto male: la build si ferma e dice quale file. (Task 1)
2. Due brani con lo stesso numero di traccia nello stesso disco: la build si ferma. (Task 1)
3. Una scheda senza fonti e senza etichetta "interpretazione nostra": la build si ferma. (Task 1)
4. JavaScript spento o Spotify bloccato: il pulsante del player resta un link a Spotify. (Task 4)
5. Un link interno senza `/all-of-ky/`: funziona sul PC e si rompe online; il controllo dei link lo trova. (Task 4)

## File

```text
astro.config.mjs, package.json, .gitignore
src/content.config.ts          schemi dei contenuti
src/lib/controlli.mjs          controlla(): errori nei contenuti
src/lib/contenuti.ts           caricaContenuti(): unico accesso ai dati
src/data/fonti.json            archivio fonti
src/data/riferimenti.json      libri, film, teatro, miti, storia
src/content/album/*.md
src/content/brani/<album>/NN-titolo.md
src/content/capitoli/NN-titolo.md
src/layouts/Base.astro         titolo, menu, footer
src/components/SchedaBrano.astro, PlayerSpotify.astro
src/pages/index.astro, storia.astro, musica/[album].astro
scripts/link.mjs               controllo link nella build
test/controlli.test.mjs, test/link.test.mjs
materiali/                     trascrizioni e appunti, fuori dalla repo
```

---

### Task 1: Progetto e controlli sui contenuti

**Files:** Create: `package.json`, `astro.config.mjs`, `.gitignore`, `src/content.config.ts`, `src/lib/controlli.mjs`, `src/lib/contenuti.ts`, `src/data/fonti.json` (`[]`), `src/data/riferimenti.json` (`[]`), `src/pages/index.astro`. Test: `test/controlli.test.mjs`

**Interfaces — Produces:**

- `controlla({ brani, capitoli, fonti, riferimenti }): string[]`, un messaggio per errore, array vuoto se tutto torna. Ogni elemento ha la forma Astro `{ id, data, body }`.
- `caricaContenuti(): Promise<{ album, brani, capitoli, fonti, riferimenti }>`, che lancia un `Error` con tutti i messaggi.
- Schemi (campi con `?` facoltativi):

| Raccolta | Campi |
|---|---|
| `fonti` | `id`, `titolo`, `autore?`, `testata`, `data?`, `url`, `consultata`, `tipo`: `documentario\|intervista\|podcast\|articolo\|dati\|social` |
| `riferimenti` | `id`, `nome`, `tipo`: `libro\|film\|teatro\|mito\|storia\|arte\|musica\|altro`, `autore?`, `anno?`, `nota` |
| `album` | `titolo`, `tipo`: `album\|ep`, `data`, `spotify`, `fonti[]` |
| `brani` | `titolo`, `album`, `edizione`: `originale\|deluxe`, `traccia`, `data`, `feat[]`, `produttori[]`, `durata` (`m:ss`), `spotify`, `testo`, `riferimenti[]`, `fonti[]`, `interpretazione` (booleano) |
| `capitoli` | `titolo`, `ordine`, `periodo`, `eventi[]` di `{ data, testo }` |

`spotify` è l'ID: `/^[A-Za-z0-9]{22}$/`. `testo` è un URL su `genius.com` o `musixmatch.com`. `riferimenti` e `fonti` sono stringhe semplici: `reference()` di Astro non segnala da solo gli ID inesistenti, quindi li verifica `controlla`.

Le note dei capitoli sono note Markdown native. Le etichette iniziano con l'id del capitolo (`[^01-massafra-1]`), perché più capitoli stanno nella stessa pagina e gli ancoraggi non devono coincidere.

- [ ] **Step 1:** `git init -b main`, `git remote add origin https://github.com/paucech/all-of-ky.git`. In `.gitignore`: `node_modules/`, `dist/`, `.astro/`, `materiali/`. Verifica: `git status --short` non mostra `materiali/`.
- [ ] **Step 2:** `package.json` con `"type": "module"`, script `dev`, `build`, `preview` (Astro) e `"test": "node --test"`. Poi `npm install astro@7`.
- [ ] **Step 3: test che fallisce**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { controlla } from '../src/lib/controlli.mjs';

const fonte = { id: 'doc-1', data: { url: 'https://youtu.be/YHLgpc1mESM' } };
const brano = (id, extra = {}) => ({ id, body: '', data: {
  album: 'the-globe', edizione: 'originale', traccia: 1,
  riferimenti: [], fonti: ['doc-1'], interpretazione: false, ...extra } });
const capitolo = (body) => ({ id: '01-massafra', body, data: {} });
const prova = (x) => controlla({ brani: [], capitoli: [], fonti: [fonte], riferimenti: [], ...x });
const unErrore = (errori, ...parti) => {
  assert.equal(errori.length, 1, errori.join('\n'));
  for (const p of parti) assert.ok(errori[0].includes(p), errori[0]);
};

test('contenuti corretti', () => assert.deepEqual(prova({ brani: [brano('a')] }), []));
test('fonte inesistente', () => unErrore(prova({ brani: [brano('a', { fonti: ['dco-1'] })] }), 'a', 'dco-1'));
test('riferimento inesistente', () => unErrore(prova({ brani: [brano('a', { riferimenti: ['amleto'] })] }), 'a', 'amleto'));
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
```

- [ ] **Step 4:** `npm test`. Atteso: FAIL, modulo `controlli.mjs` non trovato.
- [ ] **Step 5:** Implementare `controlla`. Confronto URL: si toglie solo il parametro `t`.
- [ ] **Step 6:** `npm test`. Atteso: 10 test superati.
- [ ] **Step 7:** Scrivere `src/content.config.ts`, `caricaContenuti` e una `index.astro` che la chiama e mostra "All of KY". Atteso: `npm run build` riesce. Aggiungere un brano di prova con una fonte inventata: la build fallisce citando il file. Toglierlo.
- [ ] **Step 8:** Commit: `imposta Astro e i controlli sui contenuti`

---

### Task 2: Documentari e archivio delle fonti

**Files:** Modify: `src/data/fonti.json`. Create: `materiali/trascrizioni/doc-1.md`, `doc-2.md`, `materiali/appunti/<id-fonte>.md`

**Interfaces — Produces:** ID stabili delle fonti. I due documentari sono `doc-1` e `doc-2`.

- [ ] **Step 1:** Aprire i due video nel browser e cercare "Mostra trascrizione". Se c'è, usarla e saltare allo Step 3.
- [ ] **Step 2: serve un sì del committente.** Chiedere il permesso di installare `yt-dlp` e `faster-whisper` in un ambiente Python separato e di scaricare il solo audio dei due video (circa 88 minuti), indicando le dimensioni reali. La scheda video ha 4 GB: modello `small` o `medium` in `int8`. Prima di chiedere, verificare che `ctranslate2` abbia una versione per Python 3.14; se manca, dirlo e proporre un'alternativa.
- [ ] **Step 3:** Trascrizioni con il minuto a ogni blocco. Riascoltare o ricontrollare nomi propri, date e ogni frase che finirà nel sito.
- [ ] **Step 4:** Cercare interviste, podcast, articoli e post con ricerche distinte: infanzia e famiglia; Saints Mob; *The Globe*; Real Talk; Night Skinny; *I nomi del diavolo*; Ilva e Taranto; Le Iene; critiche e polemiche; *Anche gli eroi muoiono*; fumetto *Logos*; palasport; *Post mortem*. Partire da Il Foglio, Rivista Studio, Telebari, ViviWebTv, La Voce del Galli, Il Messaggero, Rolling Stone, Rapteratura.
- [ ] **Step 5:** Per ogni fonte letta davvero: una voce in `fonti.json` e un file di appunti con fatti parafrasati, minuto o paragrafo, ed eventuale frase breve. Una pagina non aperta non entra in archivio.
- [ ] **Step 6:** Verifica: i 13 temi hanno almeno una fonte ciascuno, oppure la mancanza è scritta in `materiali/appunti/buchi.md`. `npm run build` riesce.
- [ ] **Step 7:** Commit: `aggiunge l'archivio delle fonti`

---

### Task 3: Catalogo e cronologia verificati

**Files:** Create: `docs/ricerca/catalogo.md`, `docs/ricerca/cronologia.md`

**Interfaces — Produces:** in `catalogo.md` una riga per brano: album, edizione, traccia, titolo, feat, produttori, durata, data, ID Spotify, link al testo. In `cronologia.md` una riga per evento: data, fatto, ID fonte.

- [ ] **Step 1:** Ricavare le tracklist dalle pagine Spotify di The Globe, Quarto di bue, I nomi del diavolo, Tutti i nomi del diavolo, Anche gli eroi muoiono, Post mortem, EP 5/3, e dei singoli Yung 3P 2, Hal 9000, Minaccia.
- [ ] **Step 2:** Confrontarle con i conteggi attesi: 12, 7, 14 + 8, 16 + 6, 3 singoli. Ogni differenza si risolve a favore di Spotify e si annota.
- [ ] **Step 3:** Per ogni ID, aprire `https://open.spotify.com/oembed?url=https://open.spotify.com/track/<ID>` e confrontare il titolo restituito.
- [ ] **Step 4:** Per ogni brano, aprire il link al testo e verificare titolo e artista.
- [ ] **Step 5:** Certificazioni dalla FIMI, con data di consultazione. Risolvere il conflitto 5 o 6 platini per *I nomi del diavolo*.
- [ ] **Step 6:** Scrivere la cronologia dal 2001 al 2026. Nessuna riga senza ID fonte.
- [ ] **Step 7:** Commit: `verifica catalogo e cronologia`

---

### Task 4: Pagina album e controllo dei link

**Files:** Create: `src/layouts/Base.astro`, `src/components/SchedaBrano.astro`, `src/components/PlayerSpotify.astro`, `src/pages/musica/[album].astro`, `scripts/link.mjs`, `src/content/album/the-globe.md`, `src/content/brani/the-globe/01-hybris.md` (dati veri, testo provvisorio). Test: `test/link.test.mjs`

**Interfaces**
- Consumes: `caricaContenuti()`.
- Produces: `linkRotti(cartella: string, base: string): Promise<string[]>`; `Base` con prop `titolo`; `SchedaBrano` con prop `brano`; `PlayerSpotify` con prop `id`, `titolo`.

- [ ] **Step 1: test che fallisce**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { linkRotti } from '../scripts/link.mjs';

const sito = async (html) => {
  const d = await mkdtemp(join(tmpdir(), 'ky-'));
  await mkdir(join(d, 'storia'));
  await writeFile(join(d, 'storia', 'index.html'), '<h2 id="massafra">Massafra</h2>');
  await writeFile(join(d, 'index.html'), html);
  return linkRotti(d, '/all-of-ky');
};

test('link validi', async () => assert.deepEqual(await sito(
  '<a href="/all-of-ky/storia/#massafra">x</a><a href="https://example.com">y</a>'), []));
test('manca il prefisso', async () => assert.equal((await sito('<a href="/storia/">x</a>')).length, 1));
test('pagina inesistente', async () => assert.equal((await sito('<a href="/all-of-ky/tour/">x</a>')).length, 1));
test('ancora inesistente', async () => assert.equal((await sito('<a href="/all-of-ky/storia/#bari">x</a>')).length, 1));
test('immagine inesistente', async () => assert.equal((await sito('<img src="/all-of-ky/a.jpg">')).length, 1));
```

- [ ] **Step 2:** `npm test`. Atteso: FAIL, `link.mjs` non trovato.
- [ ] **Step 3:** Implementare `linkRotti` con i soli moduli di Node. Avviato da riga di comando legge `dist`, stampa i link rotti ed esce con codice 1. Aggiungere lo script `"verifica": "npm test && astro build && node scripts/link.mjs"`.
- [ ] **Step 4:** `Base.astro`: `lang="it"`, `<title>`, link "Vai al contenuto", menu con le sole pagine esistenti, footer "Sito non ufficiale, fatto da fan".
- [ ] **Step 5:** `SchedaBrano.astro`: un `<article>` con l'id del titolo e tutti i campi. Testi fissi: "Ascolta su Spotify", "Leggi il testo su Genius" (o "Musixmatch"), "Interpretazione nostra".
- [ ] **Step 6:** `PlayerSpotify.astro`: un link "Ascolta l'album su Spotify" a `https://open.spotify.com/album/<id>` e, solo se JavaScript è attivo, un pulsante "Carica il player" che inserisce l'iframe `https://open.spotify.com/embed/album/<id>` con `title`. Una riga avvisa che il player contatta Spotify.
- [ ] **Step 7:** `[album].astro`: introduzione, player, tracce ordinate per edizione e numero.
- [ ] **Step 8:** `npm run verifica`. Atteso: test superati, build riuscita, nessun link rotto. Nel browser: nessuna richiesta a Spotify prima del clic; player visibile dopo; con JavaScript spento resta il link.
- [ ] **Step 9:** Commit: `aggiunge la pagina album e il controllo dei link`

---

### Task 5: The Globe, 12 schede

**Files:** Modify: `src/content/album/the-globe.md`, `src/data/riferimenti.json`. Create: i 12 file in `src/content/brani/the-globe/`

Tracce attese: 1 Hybris · 2 Kabuki · 3 No Gimmick · 4 Grammelot · 5 Yung 3p 3 · 6 Sturm und drang · 7 Back n' Forth (Kira) · 8 King Lear (Sosa Priority) · 9 DEM (Artie 5ive, Tony Boy) · 10 Paradise Now · 11 Il filmografo · 12 Il ferro di Čechov

- [ ] **Step 1:** Compilare i dati dei 12 file dal catalogo.
- [ ] **Step 2:** Per ogni brano, leggere il testo su Genius o Musixmatch senza copiarlo e raccogliere negli appunti temi e riferimenti, con parole proprie.
- [ ] **Step 3:** Aggiungere i riferimenti a `riferimenti.json`. `nota` spiega in una o due frasi l'opera, non il brano. Un riferimento incerto si presenta come tale.
- [ ] **Step 4:** Scrivere le 12 schede e l'introduzione all'album (circa 200 parole).
- [ ] **Step 5:** Passare i testi da humanizer. Poi confrontare con gli appunti ogni nome, data e attribuzione.
- [ ] **Step 6:** Rileggere cercando versi citati: devono essere zero.
- [ ] **Step 7:** `npm run verifica` riesce; la pagina mostra 12 schede. Aprire i 24 link a Spotify e ai testi.
- [ ] **Step 8:** Commit: `scrive le schede di The Globe`

---

### Task 6: Pagina Storia e capitolo Massafra

**Files:** Create: `src/pages/storia.astro`, `src/content/capitoli/01-massafra.md`

**Interfaces — Consumes:** `caricaContenuti()`, `Base`, `cronologia.md`.

- [ ] **Step 1:** `storia.astro`: capitoli per `ordine`, ciascuno con ancora; la timeline è un `<nav>` con gli `eventi`, collegati al loro capitolo. Titolo delle note: "Note". Controllare nella documentazione di Astro 7 l'opzione che lo cambia.
- [ ] **Step 2:** Scrivere il capitolo: 900-1300 parole, con sottotitoli. Copre Massafra, famiglia per come l'ha raccontata lui, scuola, letture, noia di provincia, l'ombra dell'acciaieria, primi ascolti. Finisce prima dei Saints Mob.
- [ ] **Step 3:** Ogni fatto ha una nota. Nessuna scena, pensiero o dialogo inventato: il tono narrativo viene dai dettagli documentati.
- [ ] **Step 4:** Passare il testo da humanizer e ricontrollare i fatti sugli appunti.
- [ ] **Step 5:** `npm run verifica` riesce. Nel browser ogni nota porta alla fonte giusta e, per i video, al minuto giusto.
- [ ] **Step 6:** Commit: `scrive il capitolo Massafra`

---

### Task 7: Lettura con il committente

- [ ] **Step 1:** Aprire l'anteprima su Storia e The Globe. Ricordare che lo stile manca apposta.
- [ ] **Step 2:** Chiedere un parere su: tono del capitolo; lunghezza e livello delle schede; quanto pesano le note; cosa manca.
- [ ] **Step 3:** Correggere finché arriva il sì, poi annotare nello spec le regole di scrittura emerse. Commit: `fissa tono e livello dei testi`
- [ ] **Step 4:** Scrivere il piano 2.
