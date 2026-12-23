import test from 'node:test';
import assert from 'node:assert/strict';
import { isAdminPathname, legacyRouteRedirect, parseRoutePath, parseLocationToRoute, routeToPath } from './router';
import { isSafeMediaUrl, isValidHexColor, slugify } from '../services/cmsApi';

test('routing supports /Admin via both pathname and hash case-insensitively', () => {
  assert.equal(isAdminPathname('/Admin'), true);
  assert.equal(isAdminPathname('/admin/'), true);
  assert.equal(isAdminPathname('/admin/products'), true);
  assert.equal(isAdminPathname('/shop'), false);

  assert.deepEqual(parseLocationToRoute('/Admin', ''), { name: 'admin' });
  assert.deepEqual(parseLocationToRoute('/admin', '#/shop'), { name: 'admin' });
  assert.deepEqual(parseRoutePath('#/Admin'), { name: 'admin' });
  assert.deepEqual(parseRoutePath('/admin'), { name: 'admin' });
  assert.equal(routeToPath({ name: 'admin' }), '/Admin');
  assert.equal(legacyRouteRedirect('/', '#/Admin'), '/Admin');
});

test('CMS media URL validator blocks unsafe schemes and accepts safe images', () => {
  assert.equal(isSafeMediaUrl('/src/assets/images/hero.jpg'), true);
  assert.equal(isSafeMediaUrl('https://cdn.iqibla.eg/watch.png'), true);
  assert.equal(isSafeMediaUrl('data:image/png;base64,iVBORw0KGgo='), true);
  assert.equal(isSafeMediaUrl('javascript:alert(1)'), false);
  assert.equal(isSafeMediaUrl('//evil.example/x.png'), false);
  assert.equal(isSafeMediaUrl(''), false);
});

test('CMS color validator and slugify work reliably', () => {
  assert.equal(isValidHexColor('#0C141C'), true);
  assert.equal(isValidHexColor('#fff'), true);
  assert.equal(isValidHexColor('red'), false);
  assert.equal(isValidHexColor('#12345'), false);

  assert.equal(slugify('Qwatch S6 Lite Pro!'), 'qwatch-s6-lite-pro');
  assert.equal(slugify('  خاتم الذكر الجديد  '), 'خاتم-الذكر-الجديد');
});
