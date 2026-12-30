const giorno = new Intl.DateTimeFormat('it-IT', { dateStyle: 'long', timeZone: 'UTC' });

/** "2022-11-03" → "3 novembre 2022" */
export const dataEstesa = (iso: string) => giorno.format(new Date(iso));

/** "the-globe/01-hybris" → "hybris" */
export const ancora = (id: string) => id.split('/').pop()!.replace(/^\d+-/, '');

/** Nelle note dei file JSON l'unico segno ammesso è il corsivo: "*Orestea*" → "<em>Orestea</em>" */
export const corsivo = (t: string) =>
  t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\*(.+?)\*/g, '<em>$1</em>');
