import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { createDefaultCmsState } from '../src/data/cmsDefaults';
import { PRODUCT_STORIES } from '../src/data/productStories';
import { COPY_ENTRIES } from '../src/i18n/copyOverrides';
import type { CmsMediaItem } from '../src/types/cms';

// This file is used only to initialize an empty SQL database.
const state = createDefaultCmsState();
state.products = state.products.map((product) => {
  const story = PRODUCT_STORIES[product.slug];
  return story ? {
    ...product, experienceChapters: story.chapters,
    experienceClosingTitle: story.closingTitle, experienceClosingBody: story.closingBody,
  } : product;
});
state.media = state.media.filter((item) => !/duo[_-]/i.test(item.url));
for (const file of (await readdir('src/assets/images')).sort()) {
  if (!/\.(jpe?g|png|webp|gif)$/i.test(file) || /duo[_-]/i.test(file)) continue;
  const url = `/src/assets/images/${file}`;
  if (state.media.some((item) => item.url === url)) continue;
  const name = file.slice(0, -extname(file).length);
  const category: CmsMediaItem['category'] = /watch/i.test(name) ? 'watch' : /ring|zikr/i.test(name) ? 'ring' : 'editorial';
  state.media.push({ id: `bundled-${name}`, title: name.replace(/_/g, ' '), url, category, createdAtIso: '2026-01-01T00:00:00.000Z' });
}
await mkdir('backend/Seed', { recursive: true });
await writeFile('backend/Seed/cms-initial.json', JSON.stringify(state, null, 2) + '\n');
await writeFile('backend/Seed/copy-defaults.json', JSON.stringify(Object.fromEntries(
  COPY_ENTRIES.map(({ path, text }) => [path, text]),
), null, 2) + '\n');
