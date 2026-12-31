import { ancora } from './testo.ts';

const oggetti: Record<string, string> = {
  kabuki: 'Sulla sedia, una maschera kabuki bianca e rossa, scheggiata',
  grammelot: 'Sulla sedia, una maschera di cuoio dal naso lungo',
  'king-lear': 'Sulla sedia, una corona ammaccata a cui manca una pietra',
  'il-ferro-di-cechov': 'Luce rossa. Sulla sedia, un vecchio revolver',
  'quarto-di-bue': 'Luce rossa. Sulla sedia, una mannaia da macellaio',
  eva: 'Sulla sedia, una mela morsa',
  paganini: 'Sulla sedia, un violino. L\'archetto è appoggiato di fianco',
  jolly: 'Sulla sedia, la carta di un jolly con la faccia nera e due carte coperte',
  'davide-e-golia': 'Sulla sedia, una fionda di cuoio e un sasso',
  '64-barre-di-terrore': 'Luce rossa. Sulla sedia, un microfono col cavo che scende a terra',
};
const calde = ['hybris', 'no-gimmick', 'paradise-now', 'il-filmografo', 'back-n-forth'];
const rosse = ['yung-3p-3', 'sturm-und-drang', 'dem'];
const violenti = new Set([
  ...rosse, 'yung-3p-2', 'minaccia', 'massafghanistan', 'porto-il-commerciale',
  'lanticristo', 'capra-a-tre-teste', 'servizio', 'il-signore-delle-mosche', 'nemico', 'yung-3p-4', 'terr1',
  'ilva-fume-scure-rmx', '6sei6', 'modalita-demonio', 'loki', '64-barre-da-censura',
  'la-violenza-necessaria', 'berserker', 'chuck-norris', 'muammar-gheddafi', 'bullet-ballet', 'stratos', 'puglia-crime',
]);

/** La scena sul palco: un oggetto per una decina di brani, per gli altri la sedia vuota e una luce. */
export function scenaDi({ id, data }: { id: string; data: { traccia: number } }) {
  const nome = ancora(id);
  if (oggetti[nome]) return { img: `palco-${nome}`, alt: oggetti[nome] };
  const rossa = violenti.has(nome);
  const luci = rossa ? rosse : calde;
  const img = luci.includes(nome) ? nome : luci[data.traccia % luci.length];
  const alt = img === 'dem' ? 'Luce rossa. La sedia è a terra' : `Una sedia vuota sotto una luce ${rossa ? 'rossa' : 'calda'}`;
  return { img: `palco-${img}`, alt };
}
