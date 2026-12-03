import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut, type Auth } from 'firebase/auth';
import { doc, getDocFromServer, type Firestore } from 'firebase/firestore';
import { createFirestoreCreditStore } from './backend/storage/firestore/creditStore';
import { createCreditSession } from './backend/services/credit';

import type { CreditSnapshot } from './shared/contracts/credit';
import type { Employee, StoreLocation } from './shared/contracts/staff';
import Login from './renderer/features/session/Login';
import AppHeader from './renderer/components/AppHeader';
import StoreSelection from './renderer/features/session/StoreSelection';
import { storeLocations } from './shared/storeLocations';
import { initializeCloud } from './backend/storage/firestore/client';
import AppRouter from './renderer/app/AppRouter';

type CloudProps = { auth: Auth; db: Firestore };

function StaffSession({ db, auth, uid, store, onLogout }: CloudProps & { uid: string; store: StoreLocation; onLogout: () => void }) {
  const backend = useMemo(() => createFirestoreCreditStore(db, uid), [db, uid]);
  const credit = useMemo(() => createCreditSession(backend.store), [backend]);
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [snapshot, setSnapshot] = useState<CreditSnapshot | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    let stop: (() => void) | undefined;
    async function load() {
      const profile = (await getDocFromServer(doc(db, 'staff', uid))).data();
      if (!active) return;
      if (!profile || typeof profile.id !== 'string' || typeof profile.name !== 'string') {
        throw new Error('This account needs an employee profile. Contact the project administrator.');
      }
      const staff = { id: profile.id, name: profile.name };
      setEmployee(staff);
      stop = backend.listen(setSnapshot, () => setError('Could not read store data. Check staff access and the deployed Firestore rules.'));
    }
    void load().catch((cause: Error) => { if (active) setError(cause.message); });
    return () => { active = false; stop?.(); };
  }, [db, uid, backend]);
  const logout = () => { void signOut(auth).then(onLogout).catch(() => setError('Could not sign out. Please retry.')); };
  if (error || !employee || !snapshot) return <main className="mx-auto mt-12 max-w-md p-6">
    <p role={error ? 'alert' : 'status'}>{error || 'Loading shared store records…'}</p>
    <button className="mt-4 underline" onClick={logout}>Sign out</button>
  </main>;
  return <AppRouter store={store} credit={credit} employee={employee} snapshot={snapshot} logout={logout} />;
}

export default function CloudApp() {
  const [store, setStore] = useState<StoreLocation | null>(null);
  const [cloud, setCloud] = useState<CloudProps | null>(null);
  const [uid, setUid] = useState<string | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    if (cloud) return onAuthStateChanged(cloud.auth, (user) => setUid(user?.uid ?? null));
  }, [cloud]);

  function chooseStore(next: StoreLocation) {
    setStore(next);
    setError('');
    try {
      if (!cloud) setCloud(initializeCloud());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not initialize Firebase.');
    }
  }

  useEffect(() => {
    if (store && uid) return;
    const page = store ? 'login' : 'store';
    const sync = () => {
      if (store && window.location.hash === '#/store') { setStore(null); return; }
      window.history.replaceState(null, '', '#/' + page);
    };
    window.history.replaceState(null, '', '#/' + page);
    document.title = (store ? 'Staff login' : 'Choose your store') + " | Dragon's Lair";
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, [store, uid]);

  if (store && uid && cloud) return <StaffSession {...cloud} uid={uid} key={uid} store={store} onLogout={() => setStore(null)} />;
  return <div className="min-h-screen bg-[#e6f0e5] text-stone-900">
    <AppHeader store={store} employee={null} backLabel={store ? 'Back to store selection' : undefined}
      onBack={store ? () => setStore(null) : undefined} />
    {!store ? <StoreSelection stores={storeLocations} onSelect={chooseStore} />
      : cloud ? <Login auth={cloud.auth} />
      : <main className="mx-auto mt-12 max-w-md p-6" role="alert">{error}</main>}
  </div>;
}
