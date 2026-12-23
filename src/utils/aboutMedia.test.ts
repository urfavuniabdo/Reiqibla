import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_ABOUT_MEDIA, getAboutMedia } from '../data/aboutMedia';
import { mediaListFrom } from './media';

test('older CMS snapshots retain the default About images', () => {
  assert.deepEqual(getAboutMedia(), DEFAULT_ABOUT_MEDIA);
  assert.equal(getAboutMedia().gallery.length, 2);
});

test('custom and intentionally empty About media are preserved', () => {
  const custom = { hero: ['/new-hero.jpg'], gallery: [] };
  assert.deepEqual(getAboutMedia(custom), custom);
});

test('category showcase media supports both legacy images and ordered lists', () => {
  assert.deepEqual(mediaListFrom('/old.jpg'), ['/old.jpg']);
  assert.deepEqual(mediaListFrom('/old.jpg', ['/first.jpg', '/second.jpg']), ['/first.jpg', '/second.jpg']);
});
