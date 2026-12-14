/**
 * @file CloudApp.tsx
 * @brief Top-level application shell for authentication and store state.
 */

import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut, type Auth } from 'firebase/auth';
import { collection, doc, onSnapshot, type Firestore } from 'firebase/firestore';
import { createFirestoreCreditStore } from './backend/storage/firestore/creditStore';
import { createManagement } from './backend/storage/firestore/management';
import { createCreditSession } from './backend/services/credit';
import type { CreditSnapshot } from './shared/contracts/credit';
import type { StaffProfile, StoreLocation, TradeCategory } from './shared/contracts/staff';
import Login from './renderer/features/session/Login';
import AppHeader from './renderer/components/AppHeader';
import StoreSelection from './renderer/features/session/StoreSelection';
import { initializeCloud } from './backend/storage/firestore/client';
import AppRouter from './renderer/app/AppRouter';
import ManagementPage from './renderer/features/manager/ManagementPage';

type CloudProps = { auth: Auth; db: Firestore };

/**
 * Renders the authenticated staff session and shared Firestore-backed features.
 * @param props Firebase authentication/database clients and selected-store callbacks.
 * @return Staff session UI, store selection, or setup UI.
 */
function StaffSession({ db, auth, uid, store, stores, onSelect }: CloudProps & {
  uid: string; store: StoreLocation | null; stores: StoreLocation[]; onSelect: (store: StoreLocation) => void;
}) {
  const backend = useMemo(() => createFirestoreCreditStore(db, uid), [db, uid]);
  const credit = useMemo(() => createCreditSession(backend.store), [backend]);
  const management = useMemo(() => createManagement(db, auth), [db, auth]);
  const [employee, setEmployee] = useState<StaffProfile | null>(null);
  const [snapshot, setSnapshot] = useState<CreditSnapshot | null>(null);
  const [categories, setCategories] = useState<TradeCategory[] | null>(null);
  const [error, setError] = useState('');
  const [setup, setSetup] = useState(false);

  useEffect(() => onSnapshot(doc(db, 'staff', uid), (row) => {
    const profile = row.data();
    if (!profile || profile.active !== true || !['employee', 'manager'].includes(profile.role) || typeof profile.id !== 'string' || typeof profile.name !== 'string') {
      setEmployee(null);
      setError('Your account does not have active staff access. Contact your manager.');
      return;
    }
    setEmployee({ ...profile, uid } as StaffProfile);
    setError('');
  }, () => { setEmployee(null); setError('Could not verify staff access. Check your connection and ask your manager for help.'); }), [db, uid]);

  useEffect(() => {
    if (!employee?.active) return;
    const stopCredit = backend.listen(setSnapshot, () => setError('Could not read store data. Check your connection and staff access.'));
    const stopCategories = onSnapshot(collection(db, 'categories'), (rows) => {
      setCategories(rows.docs.map((row) => ({ ...row.data(), id: row.id }) as TradeCategory).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name)));
    }, () => setError('Could not read trade categories. Check your connection and staff access.'));
    return () => { stopCredit(); stopCategories(); };
  }, [db, backend, employee?.active]);

  const logout = () => { void signOut(auth).catch(() => setError('Could not sign out. Please retry.')); };
  if (error || !employee || !snapshot || !categories) return <main className="mx-auto mt-12 max-w-md p-6">
    <p role={error ? 'alert' : 'status'}>{error || 'Loading shared store records…'}</p>
    <button className="mt-4 underline" onClick={logout}>Sign out</button>
  </main>;

  if (!store || store.active !== true) {
    const activeStores = stores.filter((location) => location.active === true);
    return <div className="min-h-screen bg-[#e6f0e5]">
      <AppHeader store={null} employee={employee} onLogout={logout} onManager={employee.role === 'manager' ? () => setSetup(!setup) : undefined} isManagerPage={setup} />
      {employee.role === 'manager' && (setup || !activeStores.length)
        ? <><ManagementPage db={db} management={management} employee={employee} stores={stores} categories={categories} />{activeStores.length > 0 && <div className="px-5 pb-6 text-center"><button className="text-emerald-800 underline" onClick={() => setSetup(false)}>Choose a store to start working</button></div>}</>
        : activeStores.length ? <StoreSelection stores={activeStores} onSelect={onSelect} />
          : <p className="p-8 text-center">No stores are active. Ask your manager to finish store setup.</p>}
    </div>;
  }
  return <AppRouter store={store} credit={credit} employee={employee} snapshot={snapshot} logout={logout}
    management={management} db={db} stores={stores} categories={categories} />;
}

/**
 * Initializes Firebase-backed application state and renders the active route.
 * @return Root application React element.
 */
/**
 * CloudApp provides a React UI component.
 * @param props Input values and callbacks; see the function signature.
 * @return The rendered React element.
 */
export default function CloudApp() {
  const [storeId, setStoreId] = useState<string | null>(null);
  const [cloud, setCloud] = useState<CloudProps | null>(null);
  const [stores, setStores] = useState<StoreLocation[] | null>(null);
  const [uid, setUid] = useState<string | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    try { setCloud(initializeCloud()); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not initialize Firebase.'); }
  }, []);
  useEffect(() => {
    if (!cloud) return;
    const stopAuth = onAuthStateChanged(cloud.auth, (user) => setUid(user?.uid ?? null));
    const stopStores = onSnapshot(collection(cloud.db, 'stores'), (rows) => {
      setStores(rows.docs.map((row) => ({ ...row.data(), id: row.id }) as StoreLocation).sort((a, b) => a.name.localeCompare(b.name)));
      setError('');
    }, () => setError('Could not load store locations. Check your connection and publish the current Firestore rules.'));
    return () => { stopAuth(); stopStores(); };
  }, [cloud]);
  const store = stores?.find((location) => location.id === storeId && location.active === true) ?? null;
  const activeStores = stores?.filter((location) => location.active === true) ?? [];

  useEffect(() => {
    if (uid) return;
    const page = store || !activeStores.length ? 'login' : 'store';
    const sync = () => {
      if (store && window.location.hash === '#/store') { setStoreId(null); return; }
      window.history.replaceState(null, '', '#/' + page);
    };
    window.history.replaceState(null, '', '#/' + page);
    document.title = (page === 'login' ? 'Staff login' : 'Choose your store') + " | Dragon's Lair";
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, [store, uid, activeStores.length]);

  if (error || !cloud || !stores) return <main className="mx-auto mt-12 max-w-lg p-6" role={error ? 'alert' : 'status'}>{error || 'Loading store locations…'}</main>;
  if (uid) return <StaffSession {...cloud} uid={uid} key={uid} store={store} stores={stores} onSelect={(next) => setStoreId(next.id)} />;
  return <div className="min-h-screen bg-[#e6f0e5] text-stone-900">
    <AppHeader store={store} employee={null} backLabel={store ? 'Back to store selection' : undefined} onBack={store ? () => setStoreId(null) : undefined} />
    {!store && activeStores.length ? <StoreSelection stores={activeStores} onSelect={(next) => setStoreId(next.id)} /> : <Login auth={cloud.auth} />}
  </div>;
}
