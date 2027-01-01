import { getCollection, type CollectionEntry } from 'astro:content';
import { controlla } from './controlli.mjs';

/** Unico accesso ai contenuti: se qualcosa non torna, la build si ferma. */
export async function caricaContenuti() {
  const [album, brani, capitoli, fonti, riferimenti, pagine, feat, certificazioni, concerti] = await Promise.all([
    getCollection('album'),
    getCollection('brani'),
    getCollection('capitoli'),
    getCollection('fonti'),
    getCollection('riferimenti'),
    getCollection('pagine'),
    getCollection('feat'),
    getCollection('certificazioni'),
    getCollection('concerti'),
  ]);
  const contenuti = { album, brani, capitoli, fonti, riferimenti, pagine, feat, certificazioni, concerti };
  const errori = controlla(contenuti);
  if (errori.length) throw new Error(`Contenuti da correggere:\n- ${errori.join('\n- ')}`);
  return contenuti;
}

/** I dischi per data, i singoli per ultimi: lo stesso ordine dei manifesti sul muro. */
export const inOrdine = (album: CollectionEntry<'album'>[]) =>
  album.toSorted((x, y) => (x.data.data ?? '9').localeCompare(y.data.data ?? '9'));

/** I brani di un disco: prima l'edizione originale, poi la deluxe. Le raccolte vanno per data. */
export const tracceDi = (album: CollectionEntry<'album'>, brani: CollectionEntry<'brani'>[]) =>
  brani
    .filter((b) => b.data.album === album.id)
    .sort((x, y) =>
      album.data.tipo === 'raccolta'
        ? x.data.data.localeCompare(y.data.data)
        : y.data.edizione.localeCompare(x.data.edizione) || x.data.traccia - y.data.traccia,
    );
