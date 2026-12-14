/**
 * @file ManagementPage.tsx
 * @brief Source module for manager functionality.
 */

import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { collection, doc, onSnapshot, type Firestore } from 'firebase/firestore';
import type { Management } from '../../../backend/storage/firestore/management';
import type { StaffProfile, StoreLocation, TradeCategory } from '../../../shared/contracts/staff';

const field = 'mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:outline-emerald-700 disabled:cursor-not-allowed disabled:bg-stone-100 disabled:text-stone-500';
const readOnlyField = `${field} read-only:cursor-default read-only:bg-stone-100 read-only:text-stone-500`;
const button = 'inline-flex min-h-11 items-center justify-center rounded-lg border border-emerald-800 bg-emerald-800 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-not-allowed disabled:opacity-50';
const secondaryButton = 'inline-flex min-h-11 shrink-0 items-center justify-center self-start rounded-lg border border-emerald-400 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-950 shadow-sm transition-colors hover:border-emerald-700 hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-not-allowed disabled:opacity-50';
const emptyEmployee = { id: '', name: '', email: '', password: '', role: 'employee' as StaffProfile['role'], active: true };
const emptyCategory = { id: '', name: '', order: 0, active: true };
const emptyStore = { id: '', name: '', address: '', phone: '', active: true };

/**
 * @brief Label provides the implementation of this operation.
 * @param children Input value or dependency used by Label.
 * @return The operation result or a resolved UI element.
 */
function Label({ title, children }: { title: string; children: ReactNode }) {
  return <label className="block text-sm font-medium text-stone-700">{title}{children}</label>;
}

/**
 * ManagementPage provides a React UI component.
 * @param props Input values and callbacks; see the function signature.
 * @return The rendered React element.
 */
export default function ManagementPage({ db, management, employee, stores, categories }: {
  db: Firestore; management: Management; employee: StaffProfile; stores: StoreLocation[]; categories: TradeCategory[];
}) {
  const [tab, setTab] = useState<'Employees' | 'Categories' | 'Stores'>('Employees');
  const [staff, setStaff] = useState<StaffProfile[]>([]);
  const [initialized, setInitialized] = useState<boolean | null>(null);
  const [staffReady, setStaffReady] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [editingUid, setEditingUid] = useState('');
  const [person, setPerson] = useState(emptyEmployee);
  const [category, setCategory] = useState<TradeCategory>(emptyCategory);
  const [store, setStore] = useState<StoreLocation>(emptyStore);

  useEffect(() => {
    const fail = () => setError('Could not load management records. Check your connection and manager access.');
    const stopStaff = onSnapshot(collection(db, 'staff'), (rows) => {
      setStaff(rows.docs.map((row) => ({ ...row.data(), uid: row.id }) as StaffProfile).sort((a, b) => a.name.localeCompare(b.name)));
      setStaffReady(true);
    }, fail);
    const stopSetup = onSnapshot(doc(db, 'setup', 'catalog-v1'), (row) => setInitialized(row.exists()), fail);
    return () => { stopStaff(); stopSetup(); };
  }, [db]);

/**
 * @brief perform provides the implementation of this operation.
 * @param action Input value or dependency used by perform.
 * @return The operation result or a resolved UI element.
 */
  async function perform(action: () => Promise<unknown>, success: string) {
    if (busy) return;
    setBusy(true); setError(''); setMessage('');
    try { await action(); setMessage(success); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to save. Please retry.'); }
    finally { setBusy(false); }
  }

/**
 * @brief savePerson provides the implementation of this operation.
 * @param event Input value or dependency used by savePerson.
 * @return The operation result or a resolved UI element.
 */
  function savePerson(event: FormEvent) {
    event.preventDefault();
    if (editingUid && !person.active && !window.confirm(`Deactivate ${person.name}? They will lose access at every store. Their receipts will remain.`)) return;
    void perform(async () => {
      if (editingUid) await management.saveEmployee({ ...person, uid: editingUid });
      else await management.addEmployee(person);
      setPerson(emptyEmployee); setEditingUid('');
    }, editingUid ? 'Employee updated.' : 'Employee created. Share the temporary password privately, then use Send password reset so they can choose their own.');
  }

  return <main className="mx-auto max-w-6xl px-5 py-8 text-stone-900 sm:px-8">
    <h1 className="text-2xl font-semibold text-emerald-950">Manage your stores</h1>
    <p className="mt-2 text-sm text-stone-600">Employees and customer credit are shared across all locations.</p>
    {initialized === false && <section className="mt-5 rounded-xl border border-emerald-200 bg-white p-5">
      <h2 className="font-semibold">Set up your starting lists</h2>
      <p className="my-2 text-sm text-stone-600">Add North and Millard and the starting trade categories, then edit them below. Existing records are kept.</p>
      <button className={button} disabled={busy} onClick={() => void perform(management.initializeCatalog, 'Starting stores and categories added.')}>Add starting stores and categories</button>
    </section>}
    <nav aria-label="Management sections" className="my-5 flex flex-wrap gap-2">
      {(['Employees', 'Categories', 'Stores'] as const).map((name) => <button key={name} type="button" disabled={busy} aria-pressed={tab === name} className={tab === name ? button : secondaryButton} onClick={() => { setTab(name); setError(''); setMessage(''); }}>{name}</button>)}
    </nav>
    {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    {message && <p role="status" className="mb-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">{message}</p>}
    {busy && <p role="status" className="mb-3 text-sm">Saving…</p>}

    {tab === 'Employees' && <div className="grid gap-6 lg:grid-cols-[1fr_24rem]">
      <section className="rounded-xl border border-emerald-200 bg-white p-5">
        <h2 className="font-semibold">Employees</h2>
        <p className="mt-1 text-sm text-stone-500">Deactivation removes app access at every location and keeps past transactions.</p>
        {!staffReady && <p role="status" className="mt-4">Loading employees…</p>}
        <ul className="mt-4 divide-y divide-stone-100">{staff.map((row) => <li key={row.uid} className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div><p className="font-medium">{row.name} <span className="text-xs text-stone-500">#{row.id}</span></p><p className="break-all text-xs text-stone-500">{row.email}</p><p className="mt-1 text-xs">{row.role === 'manager' ? 'Manager' : 'Employee'} · {row.active ? 'Active' : 'Inactive'}</p></div>
          <div className="flex flex-wrap gap-2 text-sm"><button disabled={busy} className={secondaryButton} onClick={() => { setEditingUid(row.uid); setPerson({ ...row, password: '' }); setMessage(''); }}>Edit</button>
            {row.email && row.active && <button disabled={busy} className={secondaryButton} onClick={() => void perform(() => management.resetPassword(row.email), 'Password-reset email requested. Ask the employee to check their inbox and spam folder.')}>Send password reset</button>}
          </div>
        </li>)}</ul>
      </section>
      <form onSubmit={savePerson} className="self-start rounded-xl border border-emerald-200 bg-white p-5">
        <h2 className="mb-4 font-semibold">{editingUid ? 'Edit employee' : 'Add employee'}</h2>
        <fieldset disabled={busy} className="space-y-4">
          <Label title="Full name"><input className={field} required maxLength={100} value={person.name} onChange={(e) => setPerson({ ...person, name: e.target.value })} /></Label>
          <Label title={editingUid ? 'Employee ID (read-only)' : 'Employee ID'}><input className={readOnlyField} required pattern="[0-9]{1,20}" inputMode="numeric" maxLength={20} readOnly={!!editingUid} aria-describedby={editingUid ? 'employee-id-readonly-help' : undefined} value={person.id} onChange={(e) => setPerson({ ...person, id: e.target.value })} />{editingUid && <span id="employee-id-readonly-help" className="mt-1 block text-xs font-normal text-stone-500">This ID stays fixed to keep employee records consistent.</span>}</Label>
          <Label title={editingUid ? 'Login email (read-only)' : 'Login email'}><input className={readOnlyField} type="email" required maxLength={254} readOnly={!!editingUid} aria-describedby={editingUid ? 'employee-email-readonly-help' : undefined} autoComplete="off" value={person.email} onChange={(e) => setPerson({ ...person, email: e.target.value })} />{editingUid && <span id="employee-email-readonly-help" className="mt-1 block text-xs font-normal text-stone-500">Contact the project owner to change this sign-in email.</span>}</Label>
          {!editingUid && <Label title="Temporary password"><input className={field} type="password" required minLength={12} autoComplete="new-password" value={person.password} onChange={(e) => setPerson({ ...person, password: e.target.value })} /><span className="mt-1 block text-xs text-stone-500">At least 12 characters. Share privately with the employee.</span></Label>}
          <Label title="Access level"><select className={field} disabled={editingUid === employee.uid} value={person.role} onChange={(e) => setPerson({ ...person, role: e.target.value as StaffProfile['role'] })}><option value="employee">Employee</option><option value="manager">Manager</option></select></Label>
          {editingUid && <label className="flex items-center gap-2 text-sm"><input type="checkbox" disabled={editingUid === employee.uid} checked={person.active} onChange={(e) => setPerson({ ...person, active: e.target.checked })} />Active employee</label>}
          {editingUid === employee.uid && <p className="text-xs text-stone-500">You cannot deactivate or remove your own manager access.</p>}
          <button className={button} type="submit">{editingUid ? 'Save employee' : 'Create employee'}</button>
          {editingUid && <button type="button" className={`${secondaryButton} ml-3`} onClick={() => { setEditingUid(''); setPerson(emptyEmployee); }}>Cancel</button>}
        </fieldset>
      </form>
    </div>}

    {tab === 'Categories' && <div className="grid gap-6 lg:grid-cols-[1fr_24rem]">
      <section className="rounded-xl border border-emerald-200 bg-white p-5"><h2 className="font-semibold">Trade categories</h2><p className="mt-1 text-sm text-stone-500">Archived categories disappear from new trades. Past receipts keep their original labels.</p>
        {!categories.length && <p className="mt-4 text-sm">No categories yet. Add the starting lists above or create a category.</p>}
        <ul className="mt-4 divide-y divide-stone-100">{categories.map((row) => <li key={row.id} className="flex justify-between gap-3 py-3"><div>{row.name}<p className="text-xs text-stone-500">{row.active ? 'Active' : 'Archived'} · Order {row.order}</p></div><button disabled={busy} className={secondaryButton} aria-label={`Edit category ${row.name}`} onClick={() => setCategory(row)}>Edit</button></li>)}</ul>
      </section>
      <form className="self-start rounded-xl border border-emerald-200 bg-white p-5" onSubmit={(e) => { e.preventDefault(); void perform(async () => { await management.saveCategory({ ...category, id: category.id || crypto.randomUUID() }); setCategory(emptyCategory); }, 'Category saved.'); }}>
        <h2 className="mb-4 font-semibold">{category.id ? 'Edit category' : 'Add category'}</h2><fieldset disabled={busy} className="space-y-4">
          <Label title="Category name"><input className={field} required maxLength={100} value={category.name} onChange={(e) => setCategory({ ...category, name: e.target.value })} /></Label>
          <Label title="Display order"><input className={field} type="number" required min={0} max={10000} step={1} value={category.order} onChange={(e) => setCategory({ ...category, order: Number(e.target.value) })} /></Label>
          <label className="flex gap-2 text-sm"><input type="checkbox" checked={category.active} onChange={(e) => setCategory({ ...category, active: e.target.checked })} />Available for new trades</label>
          <button className={button}>Save category</button><button type="button" className={`${secondaryButton} ml-3`} onClick={() => setCategory(emptyCategory)}>Clear</button>
        </fieldset>
      </form>
    </div>}

    {tab === 'Stores' && <div className="grid gap-6 lg:grid-cols-[1fr_24rem]">
      <section className="rounded-xl border border-emerald-200 bg-white p-5"><h2 className="font-semibold">Store locations</h2><p className="mt-1 text-sm text-stone-500">All active employees can work at any active store. Balances remain shared.</p>
        {!stores.length && <p className="mt-4 text-sm">No stores yet. Add the starting lists above or create a store.</p>}
        <ul className="mt-4 divide-y divide-stone-100">{stores.map((row) => <li key={row.id} className="flex justify-between gap-3 py-4"><div><p className="font-medium">{row.name}</p><p className="text-sm text-stone-500">{row.address}</p><p className="text-sm text-stone-500">{row.phone}</p><p className="text-xs">{row.active ? 'Active' : 'Inactive'}</p></div><button disabled={busy} className={secondaryButton} aria-label={`Edit store ${row.name}`} onClick={() => setStore(row)}>Edit</button></li>)}</ul>
      </section>
      <form className="self-start rounded-xl border border-emerald-200 bg-white p-5" onSubmit={(e) => { e.preventDefault(); if (store.id && !store.active && !window.confirm('Deactivate this store? New trades at this location will stop. Existing receipts and shared balances remain.')) return; void perform(async () => { await management.saveStore({ ...store, id: store.id || crypto.randomUUID() }); setStore(emptyStore); }, 'Store saved.'); }}>
        <h2 className="mb-4 font-semibold">{store.id ? 'Edit store' : 'Add store'}</h2><fieldset disabled={busy} className="space-y-4">
          <Label title="Store name"><input className={field} required maxLength={100} value={store.name} onChange={(e) => setStore({ ...store, name: e.target.value })} /></Label>
          <Label title="Address"><input className={field} maxLength={300} value={store.address} onChange={(e) => setStore({ ...store, address: e.target.value })} /></Label>
          <Label title="Phone"><input className={field} type="tel" maxLength={40} value={store.phone} onChange={(e) => setStore({ ...store, phone: e.target.value })} /></Label>
          <label className="flex gap-2 text-sm"><input type="checkbox" checked={store.active === true} onChange={(e) => setStore({ ...store, active: e.target.checked })} />Active store</label>
          <button className={button}>Save store</button><button type="button" className={`${secondaryButton} ml-3`} onClick={() => setStore(emptyStore)}>Clear</button>
        </fieldset>
      </form>
    </div>}
  </main>;
}
