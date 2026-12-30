import { readdir, readFile, stat } from 'node:fs/promises';
import { join, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

/** Link e immagini interni che non portano a un file o a un'ancora esistente. */
export async function linkRotti(cartella, base) {
  const file = (await readdir(cartella, { recursive: true })).filter((f) => f.endsWith('.html'));
  const pagine = new Map();
  for (const f of file) {
    const url = `${base}/${f.split(sep).join('/')}`.replace(/index\.html$/, '');
    pagine.set(url, await readFile(join(cartella, f), 'utf8'));
  }
  const haAncora = (html, id) => html.includes(`id="${id}"`);
  const rotti = [];
  for (const [url, html] of pagine) {
    for (const [, link] of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
      if (/^(?:[a-z][a-z+.-]*:|\/\/)/i.test(link)) continue;
      const u = new URL(link.replaceAll('&amp;', '&'), `http://x${url}`);
      const percorso = decodeURIComponent(u.pathname);
      const ancora = decodeURIComponent(u.hash.slice(1));
      const ok = pagine.has(percorso)
        ? !ancora || haAncora(pagine.get(percorso), ancora)
        : percorso.startsWith(`${base}/`) && (await eFile(join(cartella, percorso.slice(base.length))));
      if (!ok) rotti.push(`${url} → ${link}`);
    }
  }
  return rotti;
}

async function eFile(percorso) {
  try {
    return (await stat(percorso)).isFile();
  } catch {
    return false;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const rotti = await linkRotti('dist', '/all-of-ky');
  console.log(rotti.length ? `Link rotti:\n${rotti.join('\n')}` : 'Nessun link rotto');
  process.exitCode = rotti.length ? 1 : 0;
}
