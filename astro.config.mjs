import { satteri } from '@astrojs/markdown-satteri';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://paucech.github.io',
  base: '/all-of-ky',
  trailingSlash: 'always',
  markdown: {
    processor: satteri({
      features: { gfm: { footnotes: { label: 'Note', backLabel: 'Torna al testo, nota {reference}' } } },
    }),
  },
});
