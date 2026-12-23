import test from 'node:test';
import assert from 'node:assert/strict';
import type { CmsState } from '../types/cms';
import { prepareCmsForRemoteImport } from './cmsImport';

const image = 'data:image/png;base64,AAECAw==';

test('preview import uploads each inline image once and replaces nested references', async () => {
  const state = {
    sections: [{ image }],
    products: [{ variants: [{ image }] }],
    media: [{ id: 'preview', title: 'Hero', url: image, category: 'hero', createdAtIso: 'old' }],
  } as unknown as CmsState;
  let calls = 0;
  const result = await prepareCmsForRemoteImport(state, async (file, title, category) => {
    calls++;
    assert.equal(file.type, 'image/png');
    assert.equal(file.size, 4);
    return { id: 'server', title, category, url: '/uploads/image.png', createdAtIso: 'new' };
  });
  assert.equal(calls, 1);
  assert.equal(result.sections[0].image, '/uploads/image.png');
  assert.equal(result.products[0].variants[0].image, '/uploads/image.png');
  assert.equal(result.media[0].id, 'server');
  assert.equal(state.sections[0].image, image);
});

test('unsupported inline media is reported before any upload starts', async () => {
  const state = { sections: [{ image }, { image: 'data:video/mp4;base64,AAAA' }], media: [] } as unknown as CmsState;
  let calls = 0;
  await assert.rejects(prepareCmsForRemoteImport(state, async () => {
    calls++;
    throw new Error('Unexpected upload');
  }), /Unsupported inline media/);
  assert.equal(calls, 0);
});
