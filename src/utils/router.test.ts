import test from 'node:test';
import assert from 'node:assert/strict';
import type { RoutePath } from '../types/store';
import { legacyRouteRedirect, parseLocationToRoute, parseRoutePath, routeToPath } from './router';

test('public routes round-trip through clean paths', () => {
  const routes: RoutePath[] = [
    { name: 'home' },
    { name: 'category', slug: 'watches' },
    { name: 'category', slug: 'tasbih-rings' },
    { name: 'category', slug: 'other-accessories' },
    { name: 'zikr-ring' }, { name: 'qwatch' }, { name: 'ecosystem' },
    { name: 'shop', category: 'all' },
    { name: 'shop', category: 'qwatch' },
    { name: 'shop', category: 'zikr-ring' },
    { name: 'shop', category: 'accessory' },
    { name: 'buy', slug: 'qwatch-s6-lite' },
    { name: 'product', slug: 'خاتم جود' },
    { name: 'compare' },
    { name: 'tracking', orderNumber: 'IQB-123' },
    { name: 'about' }, { name: 'support', section: 'contact' },
    { name: 'search', query: 'خاتم & ساعة' },
    { name: 'policy', type: 'shipping-returns' }, { name: 'admin' },
  ];
  for (const route of routes) {
    const path = routeToPath(route);
    assert.ok(path.startsWith('/'));
    assert.ok(!path.includes('#'));
    assert.deepEqual(parseRoutePath(path), route, path);
  }
});

test('direct visits and old shared links resolve to the same page', () => {
  assert.deepEqual(parseLocationToRoute('/category/watches'), { name: 'category', slug: 'watches' });
  assert.deepEqual(parseLocationToRoute('/search', '', '?q=watch'), { name: 'search', query: 'watch' });
  assert.deepEqual(parseLocationToRoute('/', '#/about'), { name: 'about' });
  assert.equal(legacyRouteRedirect('/', '#/about'), '/about');
  assert.equal(legacyRouteRedirect('/', '#/search?q=watch'), '/search?q=watch');
  assert.equal(legacyRouteRedirect('/about', '#details'), undefined);
  assert.deepEqual(parseRoutePath('#/category/watches'), { name: 'category', slug: 'watches' });
});

test('removed cart and checkout paths fall back to the home page', () => {
  assert.deepEqual(parseRoutePath('/cart'), { name: 'home' });
  assert.deepEqual(parseRoutePath('/checkout'), { name: 'home' });
});

test('malformed encoded segments do not break route parsing', () => {
  assert.deepEqual(parseRoutePath('/product/%ZZ'), { name: 'product', slug: '%ZZ' });
});
