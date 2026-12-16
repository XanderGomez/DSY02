/**
 * @file AppRouter.tsx
 * @brief Hash routing and page composition for signed-in employees.
 */

import { useEffect, useState, type ReactNode } from 'react';
import CustomerSearch from '../features/customers/CustomerSearch';
import AppHeader from '../components/AppHeader';
import CustomerAccount from '../features/customers/CustomerAccount';
import TransactionHistory from '../features/transactions/TransactionHistory';
import ManagerAnalytics from '../features/manager/ManagerAnalytics';
import ManagerPage from '../features/manager/ManagerPage';
import ManagementPage from '../features/manager/ManagementPage';
import type { Management } from '../../backend/storage/firestore/management';
import type { Firestore } from 'firebase/firestore';
import TradeInPage from '../features/trades/TradeInPage';
import TradeOutPage from '../features/trades/TradeOutPage';
import { countCategoryTrades } from '../features/trades/tradeCategories';
import { authorizeRoute, isManagerRoute, backDestination, parseRoute, routePath, type Route } from './routes';
import type { StaffProfile, StoreLocation, TradeCategory } from '../../shared/contracts/staff';

import type { CreditSession, CreditSnapshot, TradeFields, TradeRequest } from '../../shared/contracts/credit';
import { toDisplayTrade } from '../features/transactions/transactions';

type RouterProps = {
  store: StoreLocation;
  credit: CreditSession;
  employee: StaffProfile;
  db: Firestore;
  management: Management;
  stores: StoreLocation[];
  categories: TradeCategory[];
  snapshot: CreditSnapshot;
  logout: () => void;
};

/**
 * Renders the route-selected application page and shared navigation header.
 * @param props Store, employee, snapshot, storage, and navigation dependencies.
 * @return The active route's React UI.
 */
/**
 * AppRouter provides a React UI component.
 * @param props Input values and callbacks; see the function signature.
 * @return The rendered React element.
 */
export default function AppRouter({ store, credit, employee, snapshot, logout, db, management, stores, categories }: RouterProps) {
  const [hash, setHash] = useState(() => window.location.hash);
  const { customers, transactions } = snapshot;
  const trades = transactions.map(toDisplayTrade);
  const [query, setQuery] = useState('');
  const requestedRoute = parseRoute(hash);
  const selectedCustomer = requestedRoute && 'customerId' in requestedRoute
    ? customers.find(({ id }) => id === requestedRoute.customerId)
    : undefined;
  const route: Route = authorizeRoute(!requestedRoute || requestedRoute.page === 'login' || requestedRoute.page === 'store' || ('customerId' in requestedRoute && !selectedCustomer)
    ? { page: 'search' } : requestedRoute, employee.role);
  const path = routePath(route);

/**
 * @brief navigate provides the implementation of this operation.
 * @param next Input value or dependency used by navigate.
 * @return The operation result or a resolved UI element.
 */
  function navigate(next: Route) {
    window.location.hash = routePath(next);
    setHash(window.location.hash);
  }

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash);
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  useEffect(() => {
    if (window.location.hash !== `#${path}`) {
      window.history.replaceState(null, '', `#${path}`);
      setHash(`#${path}`);
    }
    const titles = { store: 'Choose your store', login: 'Staff login', search: 'Find a customer', manager: 'Recent analytics', management: 'Manage your stores', analytics: 'Trade analytics', history: 'Transaction history', account: 'Customer account', 'trade-in': 'Trade in', 'trade-out': 'Trade out' };
    document.title = `${titles[route.page]} | Dragon's Lair`;
    window.scrollTo(0, 0);
    const heading = document.querySelector('h1');
    heading?.setAttribute('tabindex', '-1');
    heading?.focus({ preventScroll: true });
  }, [path, route.page]);

  const back = backDestination(route);
  let content: ReactNode;
  if (route.page === 'management') {
    content = <ManagementPage db={db} management={management} employee={employee} stores={stores} categories={categories} />;
  } else if (route.page === 'history') {
    content = <TransactionHistory trades={trades} />;
  } else if (route.page === 'analytics') {
    content = <ManagerAnalytics trades={trades} stores={stores} categories={categories} />;
  } else if (route.page === 'manager') {
    content = <ManagerPage trades={trades} />;
  } else if (selectedCustomer && 'customerId' in route) {
    const categoryTradeCounts = countCategoryTrades(transactions, categories);
    const submit = async (kind: TradeRequest['kind'], fields: TradeFields) => {
      await credit.recordTrade({ ...fields, kind, customerId: selectedCustomer.id, store: store.name, storeId: store.id, employee: employee.name, employeeId: employee.id });
      navigate({ page: 'account', customerId: selectedCustomer.id });
    };
    if (route.page === 'trade-in') content = <TradeInPage categories={categories.filter((category) => category.active)} categoryTradeCounts={categoryTradeCounts.in} onSubmit={(fields) => submit('Trade in', fields)} key={selectedCustomer.id} customer={selectedCustomer} />;
    else if (route.page === 'trade-out') content = <TradeOutPage categories={categories.filter((category) => category.active)} categoryTradeCounts={categoryTradeCounts.out} onSubmit={(fields) => submit('Trade out', fields)} key={selectedCustomer.id} customer={selectedCustomer} />;
    else content = (
      <CustomerAccount customer={selectedCustomer} trades={trades.filter((trade) => trade.customerId === selectedCustomer.id)}
        onTradeIn={() => navigate({ page: 'trade-in', customerId: selectedCustomer.id })}
        onTradeOut={() => navigate({ page: 'trade-out', customerId: selectedCustomer.id })} />
    );
  } else {
    content = <CustomerSearch customers={customers} query={query} onQueryChange={setQuery}
      onSelectCustomer={(customer) => navigate({ page: 'account', customerId: customer.id })}
      onCreateCustomer={async (customer) => {
        await credit.addCustomer(customer);
        navigate({ page: 'account', customerId: customer.id });
      }} />;
  }
  return (
    <div className="min-h-screen bg-[#e6f0e5] text-stone-900">
      <AppHeader store={store} employee={employee} isManagerPage={isManagerRoute(route)}
        backLabel={back?.label}
        onBack={back ? () => navigate(back.route) : undefined}
        onManager={employee.role === 'manager' ? () => navigate({ page: 'manager' }) : undefined}
        onLogout={logout} />
      {content}
    </div>
  );
}
