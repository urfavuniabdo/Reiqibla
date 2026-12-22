import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addOrIncrementCartItem,
  updateCartItemQuantity,
  calculateCartCount,
  calculateOrderTotals,
  calculateBundleSavings,
  isValidEgyptianPhone,
  normalizeEgyptianPhone,
  validateCheckoutForm,
  generateOrderNumber,
  filterAndSortProducts,
  findOrderByNumber,
  makeCartKey,
  isValidEmail,
} from './commerce';
import { PRODUCTS } from '../data/products';
import { EGYPT_GOVERNORATES } from '../config/shipping';
import { SAMPLE_TRACKING_ORDER } from '../config/integration';

test('cart add, increment, update, and remove work cleanly', () => {
  const key = makeCartKey('zikr-ring-jood-lite', 'camel', 20);
  const initial = addOrIncrementCartItem([], {
    key,
    productId: 'zikr-ring-jood-lite',
    variantId: 'camel',
    quantity: 1,
    ringSize: 20,
    unitPriceEgp: 1200,
  });
  assert.equal(calculateCartCount(initial), 1);

  const incremented = addOrIncrementCartItem(initial, {
    key,
    productId: 'zikr-ring-jood-lite',
    variantId: 'camel',
    quantity: 2,
    ringSize: 20,
    unitPriceEgp: 1200,
  });
  assert.equal(incremented.length, 1);
  assert.equal(incremented[0].quantity, 3);
  assert.equal(calculateCartCount(incremented), 3);

  const removed = updateCartItemQuantity(incremented, key, 0);
  assert.equal(removed.length, 0);
});

test('order totals apply governorate shipping rate and free threshold', () => {
  const cairo = EGYPT_GOVERNORATES.find((g) => g.id === 'cairo')!;
  const singleRing = [
    {
      key: 'ring-1',
      productId: 'zikr-ring-jood-lite',
      variantId: 'camel',
      quantity: 1,
      unitPriceEgp: 1200,
    },
  ];
  const totalsBelow = calculateOrderTotals(singleRing, cairo, 3000);
  assert.equal(totalsBelow.subtotalEgp, 1200);
  assert.equal(totalsBelow.shippingEgp, 60);
  assert.equal(totalsBelow.totalEgp, 1260);

  const duoAbove = [
    {
      key: 'duo-1',
      productId: 'complete-faith-duo',
      variantId: 'camel-obsidian',
      quantity: 1,
      unitPriceEgp: 3099,
    },
  ];
  const totalsAbove = calculateOrderTotals(duoAbove, cairo, 3000);
  assert.equal(totalsAbove.shippingEgp, 0);
  assert.equal(totalsAbove.totalEgp, 3099);
});

test('bundle savings match individual prices minus bundle price', () => {
  const result = calculateBundleSavings([1200, 1899], 2899);
  assert.equal(result.combinedStandalone, 3099);
  assert.equal(result.savingsEgp, 200);
});

test('Egyptian phone validation accepts valid prefixes and rejects invalid numbers', () => {
  assert.equal(isValidEgyptianPhone('01012345678'), true);
  assert.equal(isValidEgyptianPhone('+20 11 2345 6789'), true);
  assert.equal(isValidEgyptianPhone('01298765432'), true);
  assert.equal(isValidEgyptianPhone('01555555555'), true);
  assert.equal(isValidEgyptianPhone('01312345678'), false);
  assert.equal(isValidEgyptianPhone('010123'), false);
  assert.equal(normalizeEgyptianPhone('+20 10-1234-5678'), '01012345678');
});

test('checkout validation catches missing or invalid fields', () => {
  const invalid = validateCheckoutForm({
    fullName: 'A',
    phone: '123',
    governorateId: '',
    address: 'short',
  });
  assert.equal(invalid.fullName, 'nameRequired');
  assert.equal(invalid.phone, 'phoneInvalid');
  assert.equal(invalid.governorateId, 'govRequired');
  assert.equal(invalid.address, 'addressRequired');

  const valid = validateCheckoutForm({
    fullName: 'Omar Hassan',
    phone: '01012345678',
    governorateId: 'cairo',
    address: '12 El Tahrir Street, Downtown, Apt 4',
  });
  assert.equal(Object.keys(valid).length, 0);
});

test('order number generation is deterministic when seeded', () => {
  const date = new Date('2026-12-21T12:00:00Z');
  assert.equal(generateOrderNumber(date, 4821), 'IQB-261221-4821');
});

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
