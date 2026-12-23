import type { CategorySlug, ProductCategory, RoutePath } from '../types/store';

export function routeToPath(route: RoutePath): string {
  switch (route.name) {
    case 'home':
      return '/';
    case 'category':
      return `/category/${route.slug}`;
    case 'zikr-ring':
      return '/zikr-ring';
    case 'qwatch':
      return '/qwatch';
    case 'ecosystem':
      return '/ecosystem';
    case 'shop':
      return route.category && route.category !== 'all' ? `/shop?category=${route.category}` : '/shop';
    case 'buy':
      return `/buy/${encodeURIComponent(route.slug)}`;
    case 'product':
      return `/product/${encodeURIComponent(route.slug)}`;
    case 'compare':
      return '/compare';
    case 'cart':
      return '/cart';
    case 'checkout':
      return '/checkout';
    case 'confirmation':
      return `/confirmation/${encodeURIComponent(route.orderNumber)}`;
    case 'tracking':
      return route.orderNumber ? `/tracking/${encodeURIComponent(route.orderNumber)}` : '/tracking';
    case 'about':
      return '/about';
    case 'support':
      return route.section ? `/support/${route.section}` : '/support';
    case 'search':
      return route.query ? `/search?q=${encodeURIComponent(route.query)}` : '/search';
    case 'policy':
      return `/policy/${route.type}`;
    case 'admin':
      return '/Admin';
  }
}

export function isAdminPathname(pathname: string): boolean {
  const cleaned = pathname.replace(/\/+$/, '').toLowerCase();
  return cleaned === '/admin' || cleaned.startsWith('/admin/');
}

/** Convert old shared hash URLs to their clean equivalent on first load. */
export function legacyRouteRedirect(pathname: string, hash: string): string | undefined {
  if (!hash.startsWith('#/')) return undefined;
  if (isAdminPathname(pathname)) return '/Admin';
  if (pathname !== '/') return undefined;
  return routeToPath(parseRoutePath(hash));
}

export function parseLocationToRoute(pathname: string, hash = '', search = ''): RoutePath {
  if (isAdminPathname(pathname)) {
    return { name: 'admin' };
  }
  // Existing shared hash links still open the intended page.
  if (pathname === '/' && hash.startsWith('#/')) return parseRoutePath(hash);
  return parseRoutePath(`${pathname}${search}`);
}

/** Accepts both current paths and legacy CMS targets beginning with #/. */
export function parseRoutePath(path: string): RoutePath {
  const cleaned = path.trim().replace(/^#/, '') || '/';
  const [pathPart, queryPart] = cleaned.split('?');
  const segments = pathPart.split('/').filter(Boolean);

  if (segments.length === 0) return { name: 'home' };

  const [first, second] = segments;

  if (first.toLowerCase() === 'admin') {
    return { name: 'admin' };
  }

  if (first === 'category' && second) {
    const validSlugs: CategorySlug[] = ['watches', 'tasbih-rings', 'other-accessories'];
    if (validSlugs.includes(second as CategorySlug)) {
      return { name: 'category', slug: second as CategorySlug };
    }
    return { name: 'shop', category: 'all' };
  }

  if (first === 'zikr-ring') return { name: 'zikr-ring' };
  if (first === 'qwatch') return { name: 'qwatch' };
  if (first === 'ecosystem') return { name: 'ecosystem' };

  if (first === 'shop') {
    const validCategories: ProductCategory[] = ['zikr-ring', 'qwatch', 'accessory'];
    const category = new URLSearchParams(queryPart || '').get('category');
    if (category && validCategories.includes(category as ProductCategory)) {
      return { name: 'shop', category: category as ProductCategory };
    }
    if (second === 'qwatch' || second === 'watches') {
      return { name: 'category', slug: 'watches' };
    }
    if (second === 'zikr-ring' || second === 'tasbih-rings') {
      return { name: 'category', slug: 'tasbih-rings' };
    }
    if (second === 'accessory' || second === 'other-accessories') {
      return { name: 'category', slug: 'other-accessories' };
    }
    if (second && validCategories.includes(second as ProductCategory)) {
      return { name: 'shop', category: second as ProductCategory };
    }
    return { name: 'shop', category: 'all' };
  }
  if (first === 'buy' && second) {
    return { name: 'buy', slug: decodeSegment(second) };
  }
  if (first === 'product' && second) {
    return { name: 'product', slug: decodeSegment(second) };
  }
  if (first === 'compare') return { name: 'compare' };
  if (first === 'cart') return { name: 'cart' };
  if (first === 'checkout') return { name: 'checkout' };
  if (first === 'confirmation' && second) {
    return { name: 'confirmation', orderNumber: decodeSegment(second) };
  }
  if (first === 'tracking') {
    return { name: 'tracking', orderNumber: second ? decodeSegment(second) : undefined };
  }
  if (first === 'about') return { name: 'about' };
  if (first === 'support') {
    if (second === 'faq' || second === 'contact' || second === 'shipping') {
      return { name: 'support', section: second };
    }
    return { name: 'support', section: 'faq' };
  }
  if (first === 'search') {
    const params = new URLSearchParams(queryPart || '');
    return { name: 'search', query: params.get('q') || '' };
  }
  if (first === 'policy') {
    if (second === 'privacy' || second === 'terms' || second === 'shipping-returns') {
      return { name: 'policy', type: second };
    }
    return { name: 'policy', type: 'privacy' };
  }

  return { name: 'home' };
}

function decodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}
