export type Route =
  | { page: 'store' | 'login' | 'search' | 'manager' | 'analytics' | 'history' | 'management' }
  | { page: 'account' | 'trade-in' | 'trade-out'; customerId: number };

export function parseRoute(hash: string): Route | null {
  const path = hash.replace(/^#/, '') || '/login';
  if (path === '/store') return { page: 'store' };
  if (path === '/login') return { page: 'login' };
  if (path === '/search') return { page: 'search' };
  if (path === '/manager/history') return { page: 'history' };
  if (path === '/manager/settings') return { page: 'management' };
  if (path === '/manager/analytics') return { page: 'analytics' };
  if (path === '/manager') return { page: 'manager' };
  const match = /^\/customers\/(\d+)(?:\/(trade-in|trade-out))?$/.exec(path);
  if (!match || !Number.isSafeInteger(Number(match[1]))) return null;
  return { page: (match[2] as 'trade-in' | 'trade-out') || 'account', customerId: Number(match[1]) };
}

// Explicit destinations keep Back inside the current session, including deep links.
export function backDestination(route: Route): { route: Route; label: string } | null {
  if (route.page === 'analytics' || route.page === 'history' || route.page === 'management') return { route: { page: 'manager' }, label: 'Back to manager' };
  if (route.page === 'login') return { route: { page: 'store' }, label: 'Back to store selection' };
  if (route.page === 'trade-in' || route.page === 'trade-out') {
    return { route: { page: 'account', customerId: route.customerId }, label: 'Back to customer account' };
  }
  if (route.page === 'account' || route.page === 'manager') {
    return { route: { page: 'search' }, label: 'Back to customer search' };
  }
  return null;
}

export function routePath(route: Route): string {
  if (route.page === 'management') return '/manager/settings';
  if (route.page === 'history') return '/manager/history';
  if (route.page === 'analytics') return '/manager/analytics';
  if ('customerId' in route) {
    return `/customers/${route.customerId}${route.page === 'account' ? '' : `/${route.page}`}`;
  }
  return `/${route.page}`;
}

export function isManagerRoute(route: Route): boolean {
  return ['manager', 'analytics', 'history', 'management'].includes(route.page);
}

export function authorizeRoute(route: Route, role: 'employee' | 'manager'): Route {
  return isManagerRoute(route) && role !== 'manager' ? { page: 'search' } : route;
}
