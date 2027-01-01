import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const data = z.iso.date();
const spotify = z.string().regex(/^[A-Za-z0-9]{22}$/);
const md = (cartella: string) => glob({ pattern: '**/*.md', base: `./src/content/${cartella}` });

export const collections = {
  fonti: defineCollection({
    loader: file('src/data/fonti.json'),
    schema: z.object({
      titolo: z.string(),
      autore: z.string().optional(),
      testata: z.string(),
      data: data.optional(),
      url: z.url(),
      consultata: data,
      tipo: z.enum(['documentario', 'intervista', 'podcast', 'articolo', 'dati', 'social']),
      sintesi: z.string().optional(),
      frase: z.object({ testo: z.string(), minuto: z.string().optional() }).optional(),
    }),
  }),
  riferimenti: defineCollection({
    loader: file('src/data/riferimenti.json'),
    schema: z.object({
      nome: z.string(),
      tipo: z.enum(['libro', 'film', 'teatro', 'mito', 'storia', 'arte', 'musica', 'altro']),
      autore: z.string().optional(),
      anno: z.string().optional(),
      nota: z.string(),
    }),
  }),
  album: defineCollection({
    loader: md('album'),
    schema: z.object({
      titolo: z.string(),
      tipo: z.enum(['album', 'ep', 'raccolta']),
      data: data.optional(),
      spotify: spotify.optional(),
      deluxe: z.object({ titolo: z.string(), data, spotify }).optional(),
      fonti: z.array(z.string()),
    }),
  }),
  brani: defineCollection({
    loader: md('brani'),
    schema: z.object({
      titolo: z.string(),
      album: z.string(),
      edizione: z.enum(['originale', 'deluxe']),
      traccia: z.number().int().positive(),
      data,
      feat: z.array(z.string()),
      produttori: z.array(z.string()),
      durata: z.string().regex(/^\d+:\d\d$/),
      spotify: spotify.optional(),
      ascolta: z.url().optional(),
      testo: z.url({ hostname: /(^|\.)(genius|musixmatch)\.com$/ }),
      riferimenti: z.array(z.string()),
      fonti: z.array(z.string()),
      interpretazione: z.boolean(),
    }),
  }),
  capitoli: defineCollection({
    loader: md('capitoli'),
    schema: z.object({
      titolo: z.string(),
      ordine: z.number().int(),
      periodo: z.string(),
      disco: z.string().optional(),
      eventi: z.array(z.object({ data: z.string(), testo: z.string() })),
    }),
  }),
  pagine: defineCollection({ loader: md('pagine'), schema: z.object({ titolo: z.string() }) }),
  feat: defineCollection({
    loader: file('src/data/feat.json'),
    schema: z.object({
      titolo: z.string(),
      di: z.array(z.string()),
      data,
      spotify,
      nota: z.string(),
      fonti: z.array(z.string()),
    }),
  }),
  certificazioni: defineCollection({
    loader: file('src/data/certificazioni.json'),
    schema: z.object({
      titolo: z.string(),
      artista: z.string().optional(),
      tipo: z.enum(['album', 'singolo']),
      livello: z.enum(['oro', 'platino']),
      quanti: z.number().int().positive(),
      settimana: z.string().regex(/^\d{4}-\d\d$/),
    }),
  }),
  concerti: defineCollection({
    loader: file('src/data/concerti.json'),
    schema: z.object({
      data,
      nome: z.string(),
      luogo: z.string().optional(),
      citta: z.string(),
      tipo: z.enum(['tour', 'festival', 'ospite']),
      nota: z.string().optional(),
      fonti: z.array(z.string()),
    }),
  }),
};
