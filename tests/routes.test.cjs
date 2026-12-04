const { test } = require('node:test');
const assert = require('node:assert/strict');
const { authorizeRoute, backDestination, parseRoute, routePath } = require('../src/renderer/app/routes.ts');

test('all pages round-trip through hash URLs', () => {
  const routes = [
    { page: 'store' }, { page: 'login' }, { page: 'search' }, { page: 'manager' }, { page: 'analytics' }, { page: 'history' }, { page: 'management' },
    { page: 'account', customerId: 1 },
    { page: 'trade-in', customerId: 2 },
    { page: 'trade-out', customerId: 3 },
  ];
  for (const route of routes) assert.deepEqual(parseRoute(`#${routePath(route)}`), route);
});

test('employees cannot enter any manager page through a direct URL', () => {
  for (const hash of ['#/manager', '#/manager/history', '#/manager/analytics', '#/manager/settings']) {
    const route = parseRoute(hash);
    assert.deepEqual(authorizeRoute(route, 'employee'), { page: 'search' });
    assert.deepEqual(authorizeRoute(route, undefined), { page: 'search' });
    assert.deepEqual(authorizeRoute(route, 'manager'), route);
  }
  assert.deepEqual(backDestination({ page: 'management' }).route, { page: 'manager' });
  assert.deepEqual(authorizeRoute({ page: 'trade-in', customerId: 42 }, 'employee'), { page: 'trade-in', customerId: 42 });
});

test('trade back navigation preserves the customer, including direct links', () => {
  for (const page of ['trade-in', 'trade-out']) {
    const current = parseRoute(`#/customers/42/${page}`);
    assert.deepEqual(backDestination(current).route, { page: 'account', customerId: 42 });
  }
});

test('shared back navigation has safe destinations and stops at the session root', () => {
  assert.deepEqual(backDestination({ page: 'account', customerId: 42 }).route, { page: 'search' });
  assert.deepEqual(backDestination({ page: 'manager' }).route, { page: 'search' });
  assert.deepEqual(backDestination({ page: 'login' }).route, { page: 'store' });
  assert.equal(backDestination({ page: 'search' }), null);
  assert.equal(backDestination({ page: 'store' }), null);
});

test('an empty URL opens login', () => {
  assert.deepEqual(parseRoute(''), { page: 'login' });
  assert.deepEqual(parseRoute('#'), { page: 'login' });
});

test('invalid routes cannot select a customer or trade page', () => {
  for (const hash of ['#/missing', '#/customers/abc', '#/customers/-1', '#/customers/1/delete', '#/customers/1/trade-in/extra', '#/customers/9007199254740992']) {
    assert.equal(parseRoute(hash), null);
  }
});

test('analytics returns to the manager overview', () => {
  assert.deepEqual(backDestination({ page: 'analytics' }), { route: { page: 'manager' }, label: 'Back to manager' });
});

test('transaction history returns to the manager', () => {
  assert.deepEqual(parseRoute('#/manager/history'), { page: 'history' });
  assert.deepEqual(backDestination({ page: 'history' }).route, { page: 'manager' });
});
