const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createManagement } = require('../../../src/backend/storage/firestore/management.ts');
const { createFirestoreCreditStore } = require('../../../src/backend/storage/firestore/creditStore.ts');
const { createCreditSession } = require('../../../src/backend/services/credit.ts');

const host = process.env.FIRESTORE_EMULATOR_HOST;
const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST;

test('Spark management enforces roles, preserves manager login, and revokes access across stores', {
  skip: !host || !authHost, timeout: 60000,
}, async (t) => {
  const { initializeApp, deleteApp } = await import('firebase/app');
  const { initializeAuth, inMemoryPersistence, connectAuthEmulator, createUserWithEmailAndPassword, signInWithEmailAndPassword } = await import('firebase/auth');
  const { getFirestore, connectFirestoreEmulator, doc, collection, getDocs, getDocFromServer, setDoc, updateDoc, deleteDoc, terminate } = await import('firebase/firestore');
  const projectId = 'demo-dsy02';
  async function client() {
    const app = initializeApp({ projectId, apiKey: 'emulator-only' }, crypto.randomUUID());
    const auth = initializeAuth(app, { persistence: inMemoryPersistence });
    connectAuthEmulator(auth, 'http://' + authHost, { disableWarnings: true });
    const db = getFirestore(app);
    const [hostname, port] = host.split(':');
    connectFirestoreEmulator(db, hostname, Number(port));
    t.after(async () => { await terminate(db); await deleteApp(app); });
    return { auth, db };
  }
  const manager = await client();
  const employee = await client();
  const stranger = await client();
  const managerUser = (await createUserWithEmailAndPassword(manager.auth, crypto.randomUUID() + '@example.test', 'test-password-123')).user;
  await createUserWithEmailAndPassword(stranger.auth, crypto.randomUUID() + '@example.test', 'test-password-123');
  const seed = await fetch(`http://${host}/v1/projects/${projectId}/databases/(default)/documents/staff/${managerUser.uid}`, {
    method: 'PATCH', headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: { id: { stringValue: '9001' }, name: { stringValue: 'Manager' }, email: { stringValue: managerUser.email }, role: { stringValue: 'manager' }, active: { booleanValue: true } } }),
  });
  assert.ok(seed.ok, await seed.text());
  const management = createManagement(manager.db, manager.auth);
  await management.saveCategory({ id: 'category-1', name: 'Keep existing category', order: 0, active: true });
  await management.initializeCatalog();
  assert.equal((await getDocFromServer(doc(manager.db, 'categories', 'category-1'))).data().name, 'Keep existing category');
  assert.ok((await getDocs(collection(manager.db, 'categories'))).size >= 18);
  await assert.rejects(management.initializeCatalog(), /already been added/);
  const newPerson = { id: '8' + String(Date.now()), name: 'Test Employee', email: crypto.randomUUID() + '@example.test', password: 'temporary-test-123', role: 'employee' };
  await management.addEmployee(newPerson);
  assert.equal(manager.auth.currentUser.uid, managerUser.uid, 'creating an employee must preserve the manager session');
  await signInWithEmailAndPassword(employee.auth, newPerson.email, newPerson.password);
  const uid = employee.auth.currentUser.uid;
  const person = { ...(await getDocFromServer(doc(manager.db, 'staff', uid))).data(), uid };
  assert.equal(person.active, true);
  assert.equal(person.role, 'employee');
  assert.equal('password' in person, false);
  assert.equal((await getDocFromServer(doc(manager.db, 'employeeIds', person.id))).data().uid, uid);
  await assert.rejects(management.addEmployee({ ...newPerson, email: crypto.randomUUID() + '@example.test' }), /already assigned/);
  const failedPerson = { ...newPerson, id: '7' + String(Date.now()), email: crypto.randomUUID() + '@example.test', role: 'invalid-role' };
  await assert.rejects(management.addEmployee(failedPerson), { code: 'permission-denied' });
  await assert.rejects(signInWithEmailAndPassword(stranger.auth, failedPerson.email, failedPerson.password), /auth\//, 'failed profile creation must clean up the new sign-in account');

  const denied = { code: 'permission-denied' };
  await assert.rejects(getDocs(collection(employee.db, 'staff')), denied);
  await assert.rejects(getDocFromServer(doc(employee.db, 'staff', managerUser.uid)), denied);
  await assert.rejects(updateDoc(doc(employee.db, 'staff', uid), { role: 'manager' }), denied);
  await assert.rejects(setDoc(doc(stranger.db, 'staff', stranger.auth.currentUser.uid), { ...newPerson, active: true, role: 'manager' }), denied);
  await assert.rejects(getDocs(collection(stranger.db, 'customers')), denied);
  await assert.rejects(updateDoc(doc(manager.db, 'staff', managerUser.uid), { active: false }), denied);
  await assert.rejects(updateDoc(doc(manager.db, 'staff', managerUser.uid), { role: 'employee' }), denied);
  await assert.rejects(deleteDoc(doc(manager.db, 'staff', uid)), denied);
  await assert.rejects(updateDoc(doc(manager.db, 'staff', uid), { email: 'changed@example.test' }), denied);

  const category = { id: crypto.randomUUID(), name: 'New category', active: true, order: 10 };
  const stores = ['A', 'B'].map((name) => ({ id: crypto.randomUUID(), name, active: true, address: 'Address', phone: '555-0100' }));
  await management.saveCategory(category);
  for (const store of stores) await management.saveStore(store);
  assert.equal((await getDocFromServer(doc(stranger.db, 'stores', stores[0].id))).data().name, 'A');
  await assert.rejects(getDocs(collection(stranger.db, 'categories')), denied);
  await assert.rejects(setDoc(doc(employee.db, 'categories', category.id), { name: 'Unauthorized', active: true, order: 0 }), denied);
  await assert.rejects(updateDoc(doc(employee.db, 'stores', stores[0].id), { name: 'Unauthorized' }), denied);
  await assert.rejects(getDocs(collection(employee.db, 'managementLog')), denied);

  const backend = createFirestoreCreditStore(employee.db, uid);
  const credit = createCreditSession(backend.store);
  const customerId = Date.now() + 1000;
  await credit.addCustomer({ id: customerId, name: 'Shared customer', phone: '555', email: '' });
  const trade = { customerId, kind: 'Trade in', amount: '10', item: 'Item', description: '', posTransactionId: '001', employeeId: person.id, employee: person.name, categoryId: category.id, category: category.name, storeId: stores[0].id, store: stores[0].name };
  await credit.recordTrade(trade);
  await credit.recordTrade({ ...trade, kind: 'Trade out', amount: '2', storeId: stores[1].id, store: stores[1].name });
  assert.equal((await getDocFromServer(doc(employee.db, 'customers', String(customerId)))).data().balanceCents, 800);

  await management.saveCategory({ ...category, name: 'Renamed category' });
  await assert.rejects(credit.recordTrade(trade), denied);
  await credit.recordTrade({ ...trade, category: 'Renamed category' });
  await management.saveCategory({ ...category, active: false });
  await assert.rejects(credit.recordTrade(trade), denied);
  await management.saveCategory(category);
  await management.saveStore({ ...stores[0], active: false });
  await assert.rejects(credit.recordTrade(trade), denied);

  await management.saveEmployee({ ...person, active: false });
  await assert.rejects(getDocs(collection(employee.db, 'customers')), denied);
  await assert.rejects(credit.recordTrade({ ...trade, storeId: stores[1].id, store: stores[1].name }), denied);
  await assert.rejects(updateDoc(doc(employee.db, 'staff', uid), { active: true }), denied);
  await management.saveEmployee({ ...person, role: 'manager' });
  assert.ok((await getDocs(collection(employee.db, 'staff'))).docs.length >= 2, 'role updates work with the same authenticated session');
  await management.saveEmployee(person);
  await assert.rejects(getDocs(collection(employee.db, 'staff')), denied);
  const receipts = (await getDocs(collection(manager.db, 'transactions'))).docs.map((row) => row.data()).filter((row) => row.customerId === customerId);
  assert.equal(receipts.length, 3);
  assert.equal(receipts.filter((row) => row.category === 'New category').length, 2, 'renames and deactivation preserve historical receipts');
});
