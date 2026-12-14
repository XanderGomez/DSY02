/**
 * @file management.ts
 * @brief Source module for firestore functionality.
 */

import { deleteApp, initializeApp } from 'firebase/app';
import { connectAuthEmulator, createUserWithEmailAndPassword, deleteUser, initializeAuth, inMemoryPersistence, sendPasswordResetEmail, signOut, type Auth } from 'firebase/auth';
import { collection, doc, getDocFromServer, runTransaction, serverTimestamp, writeBatch, type Firestore } from 'firebase/firestore';
import type { StaffProfile, StoreLocation, TradeCategory } from '../../../shared/contracts/staff';
import { storeLocations } from '../../../shared/storeLocations.ts';
import { tradeCategories } from '../../../shared/tradeCategories.ts';

/**
 * @brief Public data contract: NewEmployee.
 */
export type NewEmployee = { id: string; name: string; email: string; password: string; role: StaffProfile['role'] };

/**
 * @brief createManagement performs a documented application operation.
 * @param db Input value used or supplied to createManagement.
 * @param auth Input value used or supplied to createManagement.
 * @return The operation-specific result, UI output, or no value as defined by the signature.
 */
export function createManagement(db: Firestore, auth: Auth) {
/**
 * @brief audit performs a documented application operation.
 * @param action Input value used or supplied to audit.
 * @param target Input value used or supplied to audit.
 * @return The operation-specific result, UI output, or no value as defined by the signature.
 */
  function audit(action: string, target: string) {
    return { actorUid: auth.currentUser?.uid ?? '', action, target, recordedAt: serverTimestamp() };
  }

/**
 * @brief addEmployee performs a documented application operation.
 * @param input Input value used or supplied to addEmployee.
 * @return The operation-specific result, UI output, or no value as defined by the signature.
 */
  async function addEmployee(input: NewEmployee) {
    const id = input.id.trim();
    const name = input.name.trim();
    const email = input.email.trim().toLowerCase();
    if (!/^[0-9]{1,20}$/.test(id) || !name || name.length > 100) throw new Error('Enter a name and an employee ID containing 1–20 digits.');
    const caller = auth.currentUser;
    if (!caller) throw new Error('Sign in again.');
    const profile = (await getDocFromServer(doc(db, 'staff', caller.uid))).data();
    if (!profile?.active || profile.role !== 'manager') throw new Error('Manager access is required.');
    if ((await getDocFromServer(doc(db, 'employeeIds', id))).exists()) throw new Error('That employee ID is already assigned.');

    // A separate in-memory Auth instance keeps the manager signed in. No Admin credentials are used.
    const app = initializeApp(auth.app.options, `employee-${crypto.randomUUID()}`);
    const secondary = initializeAuth(app, { persistence: inMemoryPersistence });
    if (auth.emulatorConfig) connectAuthEmulator(secondary, `http://${auth.emulatorConfig.host}:${auth.emulatorConfig.port}`, { disableWarnings: true });
    let created: Awaited<ReturnType<typeof createUserWithEmailAndPassword>> | undefined;
    let provisioned = false;
    try {
      created = await createUserWithEmailAndPassword(secondary, email, input.password);
      const uid = created.user.uid;
      await runTransaction(db, async (tx) => {
        const index = doc(db, 'employeeIds', id);
        if ((await tx.get(index)).exists()) throw new Error('That employee ID is already assigned.');
        tx.set(index, { uid });
        tx.set(doc(db, 'staff', uid), { id, name, email, role: input.role, active: true });
        tx.set(doc(collection(db, 'managementLog')), audit('employee-created', uid));
      });
      provisioned = true;
    } catch (cause) {
      if (created && !provisioned) {
        try { await deleteUser(created.user); }
        catch { throw new Error(`Employee setup did not finish. Ask the project owner to inspect account ${created.user.uid} before retrying; its sign-in account may still exist. No access is granted without an active staff profile.`); }
      }
      if (cause instanceof Error && 'code' in cause && cause.code === 'auth/email-already-in-use') {
        throw new Error('That email already has a sign-in account. Use its existing employee record, or ask the project owner to link the account during setup.', { cause });
      }
      throw cause;
    } finally {
      await signOut(secondary).catch(() => undefined);
      await deleteApp(app);
    }
  }

/**
 * @brief saveEmployee provides the implementation of this operation.
 * @param profile Input value or dependency used by saveEmployee.
 * @return The operation result or a resolved UI element.
 */
  async function saveEmployee(profile: StaffProfile) {
    const batch = writeBatch(db);
    batch.update(doc(db, 'staff', profile.uid), { name: profile.name.trim(), role: profile.role, active: profile.active });
    batch.set(doc(collection(db, 'managementLog')), audit('employee-updated', profile.uid));
    await batch.commit();
  }

/**
 * @brief saveCategory provides the implementation of this operation.
 * @param category Input value or dependency used by saveCategory.
 * @return The operation result or a resolved UI element.
 */
  async function saveCategory(category: TradeCategory) {
    const batch = writeBatch(db);
    batch.set(doc(db, 'categories', category.id), { name: category.name.trim(), active: category.active, order: category.order });
    batch.set(doc(collection(db, 'managementLog')), audit('category-updated', category.id));
    await batch.commit();
  }

/**
 * @brief saveStore provides the implementation of this operation.
 * @param store Input value or dependency used by saveStore.
 * @return The operation result or a resolved UI element.
 */
  async function saveStore(store: StoreLocation) {
    const batch = writeBatch(db);
    batch.set(doc(db, 'stores', store.id), { name: store.name.trim(), address: store.address.trim(), phone: store.phone.trim(), active: store.active === true });
    batch.set(doc(collection(db, 'managementLog')), audit('store-updated', store.id));
    await batch.commit();
  }

/**
 * @brief initializeCatalog provides the implementation of this operation.
 * @return The operation result or a resolved UI element.
 */
  async function initializeCatalog() {
    await runTransaction(db, async (tx) => {
      const marker = doc(db, 'setup', 'catalog-v1');
      if ((await tx.get(marker)).exists()) throw new Error('Starting stores and categories have already been added.');
      const initial = [
        ...storeLocations.map(({ id, ...store }) => ({ ref: doc(db, 'stores', id), data: { ...store, active: true } })),
        ...tradeCategories.map((name, order) => ({ ref: doc(db, 'categories', `category-${order + 1}`), data: { name, order, active: true } })),
      ];
      const existing = await Promise.all(initial.map(({ ref }) => tx.get(ref)));
      initial.forEach(({ ref, data }, i) => { if (!existing[i].exists()) tx.set(ref, data); });
      tx.set(marker, { initializedAt: serverTimestamp() });
      tx.set(doc(collection(db, 'managementLog')), audit('catalog-initialized', 'catalog-v1'));
    });
  }

  return { addEmployee, saveEmployee, saveCategory, saveStore, initializeCatalog,
    resetPassword: (email: string) => sendPasswordResetEmail(auth, email) };
}

/**
 * @brief Public data contract: Management.
 */
export type Management = ReturnType<typeof createManagement>;
