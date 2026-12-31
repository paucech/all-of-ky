import posti from './posti.json' with { type: 'json' };

// Le poltrone del render (x, y, larghezza, altezza in % dell'immagine), fila per fila dal fondo e da sinistra a destra
const file = [...new Set((posti as number[][]).map((p) => p[1]))]
  .sort((a, b) => a - b)
  .map((y, i, tutte) => {
    const fila = (posti as number[][]).filter((p) => p[1] === y).sort((a, b) => a[0] - b[0]);
    const passo = fila[1][0] - fila[0][0];
    // L'area da puntare arriva a metà strada dalla poltrona accanto e fino alla fila davanti: niente buchi in mezzo
    return fila.map(([x, , w, h]) => ({
      x, y, w, h,
      area: { x: x + w / 2 - passo / 2, y: y - 1, w: passo, h: (tutte[i + 1] ?? 101) - y },
    }));
  });

// Quante poltrone per fila, dal fondo: i dischi corti stanno davanti, vicini tra loro
const DISPOSIZIONI = [[0, 7, 0], [0, 6, 6], [8, 8, 6]];

export function sedute(n: number) {
  const righe = DISPOSIZIONI.find((d) => d.reduce((a, b) => a + b) >= n);
  if (!righe) throw new Error(`${n} canzoni, ma le poltrone sono ${posti.length}: rifare il render della sala`);
  return righe
    .flatMap((quante, i) => {
      const via = file[i].length - quante;
      return file[i].slice(Math.floor(via / 2), file[i].length - Math.ceil(via / 2));
    })
    .slice(0, n);
}
export type Seduta = ReturnType<typeof sedute>[number];
