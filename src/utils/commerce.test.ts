import test from 'node:test';
import assert from 'node:assert/strict';
import { filterAndSortProducts, findOrderByNumber, isValidEmail } from './commerce';
import { PRODUCTS } from '../data/products';
import { SAMPLE_TRACKING_ORDER } from '../config/integration';

test('product filtering and sorting work across Arabic and English', () => {
  const rings = filterAndSortProducts(PRODUCTS, { category: 'zikr-ring' });
  assert.equal(rings.length, 1);
  assert.equal(rings[0].id, 'zikr-ring-jood-lite');

  const arabicMatch = filterAndSortProducts(PRODUCTS, { query: 'كيو وتش' });
  assert.ok(arabicMatch.some((p) => p.id === 'qwatch-s6-lite'));

  const sortedAsc = filterAndSortProducts(
    PRODUCTS.filter((p) => p.category === 'zikr-ring' || p.category === 'qwatch'),
    { sort: 'price-asc' }
  );
  assert.equal(sortedAsc[0].id, 'zikr-ring-jood-lite');
  assert.equal(sortedAsc[1].id, 'qwatch-s6-lite');
});

test('tracking lookup finds local orders and sample demo order case-insensitively', () => {
  const foundSample = findOrderByNumber([], SAMPLE_TRACKING_ORDER, 'iqb-demo-1042');
  assert.equal(foundSample?.orderNumber, 'IQB-DEMO-1042');

  const missing = findOrderByNumber([], SAMPLE_TRACKING_ORDER, 'IQB-NOPE-0000');
  assert.equal(missing, null);
});

test('email validation works for newsletter and contact forms', () => {
  assert.equal(isValidEmail('hello@iqibla.eg'), true);
  assert.equal(isValidEmail('invalid-email'), false);
});
