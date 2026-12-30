/** Restituisce un messaggio per ogni incoerenza tra i contenuti. */
export function controlla({ album, brani, capitoli, fonti, riferimenti }) {
  const errori = [];
  const ids = (voci) => new Set(voci.map((v) => v.id));
  const idAlbum = ids(album);
  const idFonti = ids(fonti);
  const idRiferimenti = ids(riferimenti);
  const mancanti = (voce, tipo, usati, noti) => {
    for (const id of usati) if (!noti.has(id)) errori.push(`${voce.id}: ${tipo} inesistente "${id}"`);
  };

  for (const a of album) mancanti(a, 'fonte', a.data.fonti, idFonti);

  const tracce = new Map();
  for (const b of brani) {
    const d = b.data;
    mancanti(b, 'album', [d.album], idAlbum);
    mancanti(b, 'fonte', d.fonti, idFonti);
    mancanti(b, 'riferimento', d.riferimenti, idRiferimenti);
    if (!d.fonti.length && !d.interpretazione)
      errori.push(`${b.id}: senza fonti serve "interpretazione: true"`);
    const posto = `${d.album}, ${d.edizione}, traccia ${d.traccia}`;
    if (tracce.has(posto)) errori.push(`${b.id}: stesso posto di ${tracce.get(posto)} (${posto})`);
    else tracce.set(posto, b.id);
  }

  const urlFonti = new Set(fonti.map((f) => senzaMinuto(f.data.url)));
  for (const c of capitoli) {
    const note = new Map([...c.body.matchAll(/^\[\^([^\]]+)\]:(.*)$/gm)].map((m) => [m[1], m[2]]));
    const richiami = new Set([...c.body.matchAll(/\[\^([^\]]+)\](?!:)/g)].map((m) => m[1]));
    for (const e of new Set([...note.keys(), ...richiami])) {
      // Più capitoli stanno nella stessa pagina: senza prefisso gli ancoraggi coincidono.
      if (!e.startsWith(`${c.id}-`)) errori.push(`${c.id}: la nota [^${e}] deve iniziare con "${c.id}-"`);
      if (!note.has(e)) errori.push(`${c.id}: nota [^${e}] richiamata ma non scritta`);
      if (!richiami.has(e)) errori.push(`${c.id}: nota [^${e}] scritta ma mai richiamata`);
    }
    for (const [e, testo] of note) {
      const link = [...testo.matchAll(/\]\((https?:[^)\s]+)\)/g)].map((m) => m[1]);
      if (!link.length) errori.push(`${c.id}: nota [^${e}] senza link`);
      for (const url of link)
        if (!urlFonti.has(senzaMinuto(url))) errori.push(`${c.id}: nota [^${e}] verso una fonte non in archivio: ${url}`);
    }
  }
  return errori;
}

function senzaMinuto(url) {
  const u = new URL(url);
  u.searchParams.delete('t');
  return u.href;
}
