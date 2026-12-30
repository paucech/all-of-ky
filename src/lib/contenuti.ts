import { getCollection } from 'astro:content';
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
