import { getCollection } from 'astro:content';
import { controlla } from './controlli.mjs';

/** Unico accesso ai contenuti: se qualcosa non torna, la build si ferma. */
export async function caricaContenuti() {
  const [album, brani, capitoli, fonti, riferimenti] = await Promise.all([
    getCollection('album'),
    getCollection('brani'),
    getCollection('capitoli'),
    getCollection('fonti'),
    getCollection('riferimenti'),
  ]);
  const contenuti = { album, brani, capitoli, fonti, riferimenti };
  const errori = controlla(contenuti);
  if (errori.length) throw new Error(`Contenuti da correggere:\n- ${errori.join('\n- ')}`);
  return contenuti;
}
