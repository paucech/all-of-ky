# All of KY, piano 2: tutti i testi e la struttura

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Il sito completo nei contenuti e navigabile, ancora senza stile: 8 capitoli, 69 schede brano, 10 feat e tutte le pagine della sezione 2 dello spec.

**Architecture:** Si estende quello che c'è. I contenuti restano file Markdown e JSON, letti solo da `caricaContenuti()`, che ferma la build se `controlla()` trova errori. Ogni sezione nuova è una pagina che legge da lì.

**Tech Stack:** Astro 7, Node 26, `node:test`. Nessuna dipendenza nuova.

**Spec:** [2026-12-30-all-of-ky-design.md](../specs/2026-12-30-all-of-ky-design.md)

**Materiale di partenza** (in `materiali/`, fuori dalla repo): `reports/Kid Yugi storia e album.md` ("il rapporto"), le cinque note in `research_notes/Kid Yugi storia e album/`, `trascrizioni/`, `appunti/`. In repo: `docs/ricerca/catalogo.md` e `cronologia.md`.

## Una modifica allo spec da approvare

Lo spec mette tutta la storia su una pagina. Con capitoli da circa 2.000 parole diventerebbe una pagina da 16.000, cioè il muro di testo che non vogliamo. **Proposta:** `/storia/` diventa l'indice con la timeline completa, e ogni capitolo ha la sua pagina (`/storia/massafra/`) con precedente e successivo. Risolve anche gli ancoraggi delle note, che su una pagina sola si ripetono.

## Global Constraints

- Valgono tutti i vincoli del piano 1: solo italiano, base `/all-of-ky`, nessun testo di canzone nemmeno per un verso, `materiali/` mai nella repo, nessuno stile, nessun push, nessuna installazione senza un sì.
- Capitoli: 1500-2200 parole. "Raccontata, non riassunta": ogni sezione parte da un episodio documentato; nessuna scena, battuta o pensiero inventato.
- Schede brano: circa 120-180 parole, più corte se il materiale è poco. Senza una fonte che spieghi il brano: `interpretazione: true`.
- Frasi tra virgolette: meno di 15 parole, al massimo una per fonte **in tutto il sito**. Da un video si cita solo una frase riascoltata; altrimenti si parafrasa.
- Un'accusa resta un'accusa, con la sua replica se esiste. Se non esiste, si scrive che non risulta.
- Restano fuori: salute sua e dei familiari, relazioni sentimentali, ipotesi sul ricovero di Roma.
- Nei conflitti tra fonti vale la colonna "Da usare" del rapporto.
- Una fonte entra in `fonti.json` solo se la pagina è stata aperta in questo lavoro.
- Ogni testo passa da `humanizer:humanizer`, poi si ricontrollano i fatti sulle fonti.

## Review Focus

1. Un brano che non sta su Spotify (*Yung 3P 2*): il pulsante porta ad Apple Music e lo dice. (Task 1, 6)
2. Un produttore non confermato: la riga "Produzione" sparisce, non resta vuota. (Task 6)
3. Album con deluxe: due player nella stessa pagina, ognuno carica il suo disco. (Task 6)
4. Due brani dello stesso album con la stessa ancora: la build si ferma. (Task 1)
5. Un nome di file con le maiuscole sbagliate: funziona su Windows e si rompe su GitHub; il controllo lo trova. (Task 1)

## File

```text
src/content/capitoli/02..08-*.md      sette capitoli
src/content/brani/<album>/NN-*.md     57 schede nuove
src/content/album/*.md                quarto-di-bue, i-nomi-del-diavolo, anche-gli-eroi-muoiono, singoli
src/content/pagine/*.md               massafra-e-taranto, premi-e-tour (testi con note)
src/data/feat.json, certificazioni.json, concerti.json
src/pages/storia/index.astro, storia/[capitolo].astro    sostituiscono storia.astro
src/pages/musica/index.astro, musica/appare-anche-in.astro
src/pages/riferimenti.astro, massafra-e-taranto.astro, parole-sue.astro, premi-e-tour.astro
```

---

### Task 1: Controlli e schemi

**Files:** Modify: `src/content.config.ts`, `src/lib/controlli.mjs`, `src/lib/contenuti.ts`, `scripts/link.mjs`. Create: `src/data/feat.json`, `certificazioni.json`, `concerti.json` (`[]`). Test: `test/controlli.test.mjs`, `test/link.test.mjs`, `test/dati.test.mjs`

**Interfaces — Produces:** `caricaContenuti()` restituisce anche `pagine`, `feat`, `certificazioni`, `concerti`. `controlla()` li riceve con gli stessi nomi, tutti facoltativi (default `[]`).

| Raccolta | Campi nuovi o modificati |
|---|---|
| `album` | `tipo`: `album\|ep\|raccolta`; `data?`, `spotify?` (mancano solo nella raccolta); `deluxe?`: `{ titolo, data, spotify }` |
| `brani` | `spotify?`; `ascolta?` (URL, usato se manca Spotify) |
| `fonti` | `sintesi?` (una frase); `frase?`: `{ testo, minuto? }` |
| `pagine` | `titolo`; corpo Markdown con note |
| `feat` | `id`, `titolo`, `di[]`, `data`, `spotify`, `nota`, `fonti[]` |
| `certificazioni` | `id`, `titolo`, `artista?`, `tipo`: `album\|singolo`, `livello`: `oro\|platino`, `quanti` (intero), `settimana` (`2026-45`) |
| `concerti` | `id`, `data`, `nome`, `luogo?`, `citta`, `tipo`: `tour\|festival\|ospite`, `nota?`, `fonti[]` |

- [ ] **Step 1: test che falliscono**

```js
// controlli.test.mjs
test('richiamo seguito da due punti', () => assert.deepEqual(prova({ capitoli: [capitolo(
  'Ecco[^01-massafra-1]: testo.\n\n[^01-massafra-1]: [Doc](https://youtu.be/YHLgpc1mESM)')] }), []));
test('stessa ancora nello stesso album', () => unErrore(prova({ brani: [
  brano('the-globe/01-hybris'), brano('the-globe/02-hybris', { traccia: 2 })] }), '01-hybris', '02-hybris'));
test('brano senza alcun link di ascolto', () => unErrore(
  prova({ brani: [brano('a', { spotify: undefined })] }), 'a', 'ascolta'));
test('frase di 15 parole', () => unErrore(prova({ fonti: [{ ...fonte, data: { ...fonte.data,
  frase: { testo: 'a '.repeat(15).trim() } } }] }), 'doc-1', '15 parole'));
test('le pagine hanno gli stessi controlli dei capitoli', () => unErrore(prova({ pagine: [{ id: 'premi-e-tour', data: {},
  body: 'Testo.[^premi-e-tour-1]' }] }), 'premi-e-tour'));
test('fonte inesistente in un feat', () => unErrore(
  prova({ feat: [{ id: 'cvlt', data: { fonti: ['x'] } }] }), 'cvlt', 'x'));
test('fonte inesistente in un concerto', () => unErrore(
  prova({ concerti: [{ id: 'roma', data: { fonti: ['x'] } }] }), 'roma', 'x'));
// link.test.mjs: la funzione sito() crea anche un file a.jpg
test('maiuscole sbagliate', async () => assert.equal((await sito('<img src="/all-of-ky/A.jpg">')).length, 1));
// dati.test.mjs: per ogni .json in src/data
assert.equal(new Set(ids).size, ids.length, nomeFile);
```

Al `brano()` di prova aggiungere `spotify: 'x'`. Il test "immagine inesistente" passa a `/all-of-ky/b.jpg`.

- [ ] **Step 2:** `npm test`. Atteso: falliscono i test nuovi, tranne quello su `dati`.
- [ ] **Step 3:** Implementare. Definizioni di nota: solo a inizio riga. Ancore: con `ancora()` di `testo.ts`. In `linkRotti` i file si cercano nell'elenco di `readdir`, che conserva le maiuscole, invece che con `stat`.
- [ ] **Step 4:** `npm run verifica`. Atteso: exit 0, "Nessun link rotto".
- [ ] **Step 5:** Commit: `estende schemi e controlli`

---

### Task 2: Storia, una pagina per capitolo

**Files:** Delete: `src/pages/storia.astro`. Create: `src/pages/storia/index.astro`, `src/pages/storia/[capitolo].astro`. Modify: spec, sezioni 2 e 3.

**Interfaces — Produces:** indirizzo del capitolo `/storia/<ancora(id)>/`.

- [ ] **Step 1:** Indice: capitoli per `ordine` con titolo, periodo e i loro `eventi`; ogni gruppo porta alla pagina del capitolo.
- [ ] **Step 2:** Pagina capitolo: `<h1>`, periodo, `<details>` "Le date del capitolo", testo, poi "Capitolo precedente" e "Capitolo successivo" solo se esistono.
- [ ] **Step 3:** Le sezioni dei capitoli sono `###`: nella nuova pagina diventano `##`. Correggere `01-massafra.md`.
- [ ] **Step 4:** `npm run verifica`: exit 0. Nel browser, una nota di Massafra va e torna.
- [ ] **Step 5:** Commit: `divide la storia in pagine`

---

### Task 3: Capitoli 2 e 3

**Files:** Create: `src/content/capitoli/02-saints-mob.md`, `03-the-globe.md`. Modify: `fonti.json`, `cronologia.md`

Per **ogni** capitolo di questo task e dei due successivi, nell'ordine:

1. Rileggere la sezione del rapporto e la nota di ricerca indicate; controllare sulla trascrizione o sull'articolo ogni passaggio che si userà.
2. Scrivere, con una nota per ogni fatto e l'elenco `eventi`.
3. Passare da humanizer, poi rileggere frase per frase con le fonti davanti.
4. Controllare che gli episodi già usati in altri capitoli non tornino.
5. `npm run verifica`: exit 0. Commit: `scrive il capitolo <titolo>`

- [ ] **Capitolo 2, Saints Mob (2018-2021).** Rapporto 1 e 2, note 1 e 2. Apre con la birra calda: suonare gratis, venti persone da portare, quaranta euro di benzina. Poi: dalla Delta Crew ai Saints Mob, facendosi tutto da soli; *Piccolo Otaku* e i nomi (Lil Killua, poi Kid Yugi scelto a caso); *Punk Cake*, 14 aprile 2020, e "se va male smetto"; Bari e Lettere; la crew che rallenta senza liti. Chiude con *Hal 9000*, marzo 2021. Le date dei brani ritirati vengono da archivi di fan: si dice.
- [ ] **Capitolo 3, Grammelot e The Globe (fine 2021 - novembre 2022).** Rapporto 2 e 3, note 2 e 3. Apre con il fondatore di Underdog che preme play credendo di trovare una band indie. Poi: i cento euro per *Grammelot*; i trenta secondi di Buccolieri; la notte in ospedale e la spinta sul palco di Bologna; il messaggio delle cinque di mattina; *DEM* in due versioni; il teatro nato scrivendo. Chiude con il Cromie e "aspetta", a cui risponde di no.

---

### Task 4: Capitoli 4, 5 e 6

**Files:** Create: `04-il-2023.md`, `05-i-nomi-del-diavolo.md`, `06-l-anti-idolo.md`. Stessi passi del Task 3.

- [ ] **Capitolo 4, Il 2023.** Rapporto 3, nota 3. Apre con *Paradiso artificiale*: vuole togliere la strofa e agli amici non la fa sentire. Poi: Real Talk; *Quarto di bue* in tre giorni e *Sintetico* nato dal divano; i cammelli di *Massafghanistan* e chi si offese; il Marrageddon nel fango; il giorno dopo, il memorial per Simone Mellone.
- [ ] **Capitolo 5, I nomi del diavolo (2024).** Rapporto 4, nota 4. Apre con *Ex Angelo* e Golding. Poi: la villa a Firenze e i provini a cui si affeziona; Ernia che non vuole fare solo il ritornello; Sfera cinque giorni prima; l'autotune che aveva voluto lui; il numero uno che nessuno prevedeva; i quaranta secondi del cambio d'abito al Fabrique; la deluxe.
- [ ] **Capitolo 6, L'anti-idolo.** Rapporto 3, 4 e 5 (accuse e risposte, Fi Fest). Apre con la frase da tatuare chiesta al firmacopie. Poi: che cosa intende per anti-idolo; le accuse (industria, flow, violenza, misoginia nelle recensioni) e le sue risposte; Tony Effe; Le Iene e il gadget della cintura; il Fi Fest, con le cifre e chi le dichiara; perché resta a Massafra. È il capitolo delle contraddizioni: niente difesa d'ufficio.

---

### Task 5: Capitoli 7 e 8

**Files:** Create: `07-anche-gli-eroi-muoiono.md`, `08-post-mortem.md`. Stessi passi del Task 3.

- [ ] **Capitolo 7, Anche gli eroi muoiono (2025 - primavera 2026).** Rapporto 5, nota 5. Apre con titolo e copertina già pronti e nessuna canzone. Poi: New York e *Amelie*; il lago di Como e i fan al citofono; l'ottantesimo squillo; la sedicesima traccia; i master cambiati fino a sei giorni prima; la bara e il trailer; 67.000 copie; le critiche, comprese quelle fredde.
- [ ] **Capitolo 8, Palasport e Post mortem (estate - dicembre 2026).** Rapporto 5, nota 5. Apre con la chiesa gotica sul palco del Forum. Poi: Roma in due atti; Tony Boy, con l'accusa riportata come tale; il post sulla Puglia bloccata, con la data giusta; l'autopsia dell'annuncio; *Post mortem* e *Logos*, che torna al *Dylan Dog* del capitolo 1; quarto platino. Chiude con la data di Rho del 19 giugno 2027.

---

### Task 6: Struttura della sezione Musica

**Files:** Modify: `src/pages/musica/[album].astro`, `SchedaBrano.astro`, `Base.astro`. Create: `src/pages/musica/index.astro`, `src/content/album/singoli.md`, tre schede di prova in `src/content/brani/singoli/`

- [ ] **Step 1:** `[album].astro`: se c'è `deluxe`, la seconda sezione porta il suo titolo, la sua data e un secondo `PlayerSpotify`. Per `raccolta`: niente player, tracce per data e senza numero.
- [ ] **Step 2:** `SchedaBrano`: "Produzione" solo se l'elenco non è vuoto. Senza `spotify` il pulsante usa `ascolta` e dice "Ascolta su Apple Music".
- [ ] **Step 3:** `/musica/`: tutto il catalogo per data, con le due raccolte in fondo.
- [ ] **Step 4:** Scrivere *Minaccia*, *Hal 9000*, *Yung 3P 2*. Per l'ultimo aprire Apple Music e copiare l'indirizzo reale.
- [ ] **Step 5:** `npm run verifica`: exit 0. Nel browser: nessuna richiesta a Spotify prima del clic.
- [ ] **Step 6:** Commit: `completa la struttura della musica`

---

### Task 7: Quarto di bue ed EP 5/3

**Files:** Create: `src/content/album/quarto-di-bue.md`, 7 schede in `brani/quarto-di-bue/`, 4 in `brani/singoli/` (Dorian Gray, Papavero, Inchiostro, Fall out)

Per **ogni** gruppo di schede di questo task e dei due successivi:

1. Dati da `catalogo.md`. Produttori da Genius, confrontati con Wikipedia o con i crediti del video ufficiale: se non concordano o manca la conferma, `produttori: []`.
2. Leggere il testo su Genius senza copiarlo; annotare in `materiali/appunti/` temi e riferimenti con parole proprie.
3. Partire da ciò che ha detto lui (tabelle del rapporto), poi le letture altrui, attribuite.
4. Nuovi riferimenti in `riferimenti.json`: `nota` spiega l'opera, non il brano.
5. humanizer, controllo dei fatti, rilettura contro i versi citati: zero.
6. Aprire ogni link a Spotify e al testo. `npm run verifica`: exit 0. Commit: `scrive le schede di <album>`

- [ ] **Quarto di bue:** introduzione all'EP e 7 schede. Le due già note: *Sintetico* e *Massafghanistan* hanno una storia raccontata nel documentario.
- [ ] **EP 5/3:** 4 schede brevi, tutte legate alla puntata di Real Talk del 21 febbraio 2023.

---

### Task 8: I nomi del diavolo, 14 + 7 schede

**Files:** Create: `src/content/album/i-nomi-del-diavolo.md`, 21 schede. Stessi passi del Task 7, un commit per edizione.

- [ ] **Edizione standard:** introduzione e tracce 1-14. *Ex Angelo* contiene anche la versione originale, che non ha una scheda sua.
- [ ] **Tutti i nomi del diavolo:** 6SEI6, Donna, S.X.S.I.C., Modalità Demonio, Diablo, Loki, 64 barre da censura. Su Donna, Modalità Demonio e Loki non esistono sue dichiarazioni: `interpretazione: true`.

---

### Task 9: Anche gli eroi muoiono, 16 + 6 schede

**Files:** Create: `src/content/album/anche-gli-eroi-muoiono.md`, 22 schede. Stessi passi del Task 7, un commit per edizione.

- [ ] **Edizione standard:** introduzione e tracce 1-16. *Per te che lotto*: solo la dedica alla sorella, senza il motivo.
- [ ] **Post mortem:** Stratos, Disobbedire!, Sentire la musica, Puglia Crime, Il mio posto nel mondo, 64 barre di terrore. Tutte `interpretazione: true`. Su *Sentire la musica* le testate non concordano: si riportano le due letture.
- [ ] **The Globe, ritocco:** aggiungere alle 12 schede esistenti le dichiarazioni nuove del rapporto, dove servono.

---

### Task 10: Appare anche in

**Files:** Modify: `src/data/feat.json`. Create: `src/pages/musica/appare-anche-in.astro`

- [ ] **Step 1:** I dieci brani dello spec: *Paradiso artificiale*, *Gotham*, *Cvlt*, *Tutto fuori controllo*, *Mezze verità*, *Bianca*, *Pietà*, *Fellini*, *Olè*, *Kopi Luwak*. Data e ID presi e aperti su Spotify.
- [ ] **Step 2:** `nota` di 50-90 parole: che brano è, che cosa ci porta lui, come è andato.
- [ ] **Step 3:** Pagina per data, titolo nella forma "Appare anche in *X*, di Y".
- [ ] **Step 4:** `npm run verifica`: exit 0. Commit: `aggiunge i feat`

---

### Task 11: Riferimenti

**Files:** Create: `src/pages/riferimenti.astro`. Modify: `SchedaBrano.astro`

- [ ] **Step 1:** Riferimenti raggruppati per `tipo`, ognuno con ancora `id`, `nota` e i brani che lo citano, collegati alla scheda.
- [ ] **Step 2:** Nella scheda ogni riferimento porta a `/riferimenti/#<id>`.
- [ ] **Step 3:** Unire i doppioni nati dagli album diversi e rileggere le note tutte insieme.
- [ ] **Step 4:** `npm run verifica`: exit 0. Commit: `aggiunge la mappa dei riferimenti`

---

### Task 12: Massafra e Taranto, Parole sue

**Files:** Create: `src/content/pagine/massafra-e-taranto.md`, `src/pages/massafra-e-taranto.astro`, `src/pages/parole-sue.astro`. Modify: `fonti.json`

- [ ] **Step 1:** Massafra e Taranto, 700-1000 parole con note: gravine e centro storico, la piazzetta, l'Ilva con le date e la sentenza, il dialetto e Fido Guido, i luoghi del video di *Massafghanistan*, il Fi Fest. Per ogni luogo, i brani che lo citano. Non ripete il capitolo 1: qui il soggetto sono i posti.
- [ ] **Step 2:** `sintesi` per ogni fonte di tipo `documentario`, `intervista`, `podcast`; `frase` solo dove è permessa dai vincoli. Le frasi già usate nei capitoli contano.
- [ ] **Step 3:** Parole sue: quelle fonti dalla più recente, con titolo, testata, data, sintesi, eventuale frase e link.
- [ ] **Step 4:** `npm run verifica`: exit 0. Commit: `aggiunge Massafra e Parole sue`

---

### Task 13: Premi e tour

**Files:** Modify: `certificazioni.json`, `concerti.json`. Create: `src/content/pagine/premi-e-tour.md`, `src/pages/premi-e-tour.astro`

- [ ] **Step 1:** Certificazioni dalla tabella di `catalogo.md`, ricontrollate sul sito FIMI con la data di consultazione.
- [ ] **Step 2:** Concerti: date del 2022-2023, Marrageddon, Fabrique, San Siro con Lazza, i Fi Fest, i nove palasport, Rho 2027. Le date note solo dall'annuncio lo dicono in `nota`.
- [ ] **Step 3:** Testo di 200-300 parole sui primati (debutto da record, fisico più venduto del 2024), con note.
- [ ] **Step 4:** Pagina: testo, tabella delle certificazioni, elenco dei concerti dal più recente.
- [ ] **Step 5:** `npm run verifica`: exit 0. Commit: `aggiunge premi e tour`

---

### Task 14: Home, menu e lettura completa

**Files:** Modify: `src/pages/index.astro`, `src/layouts/Base.astro`

- [ ] **Step 1:** Menu: Home, Storia, Musica, Riferimenti, Massafra e Taranto, Parole sue, Premi e tour. La pagina attuale ha `aria-current="page"`.
- [ ] **Step 2:** Home: chi è, in circa 120 parole, e un ingresso per sezione con una riga concreta ciascuno. Dice subito che è un sito di fan.
- [ ] **Step 3:** Leggere tutto il sito di seguito: episodi doppi, fatti in contraddizione tra pagine, frasi ripetute, più di una citazione per fonte.
- [ ] **Step 4:** Contare: 8 capitoli, 69 schede, 10 feat. `npm run verifica`: exit 0. Navigazione da tastiera su ogni tipo di pagina.
- [ ] **Step 5:** Controllare tutti i link esterni. I siti che rifiutano le richieste automatiche si aprono nel browser.
- [ ] **Step 6:** Commit: `completa home e menu`

---

### Task 15: Lettura con il committente

- [ ] **Step 1:** Aprire l'anteprima. Chiedere un parere su capitoli, schede e struttura. Correggere finché arriva il sì.
- [ ] **Step 2:** Consegnare l'elenco delle frasi da riascoltare, con link al minuto. C'è già quella del BSMT, 56:01, usata nel capitolo 1. Una frase non confermata diventa parafrasi.
- [ ] **Step 3:** Scrivere il piano 3 (aspetto e telefono).
