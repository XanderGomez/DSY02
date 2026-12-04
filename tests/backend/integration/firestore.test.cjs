const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createFirestoreCreditStore } = require('../../../src/backend/storage/firestore/creditStore.ts');
const { createCreditSession } = require('../../../src/backend/services/credit.ts');

const host = process.env.FIRESTORE_EMULATOR_HOST;
const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST;
test('two staff clients share receipts and cannot overspend the same balance', {
  skip: !host || !authHost, timeout: 30000,
}, async (t) => {
  const { initializeApp, deleteApp } = await import('firebase/app');
  const { getAuth, connectAuthEmulator, createUserWithEmailAndPassword } = await import('firebase/auth');
  const { getFirestore, connectFirestoreEmulator, doc, updateDoc, getDocFromServer, terminate } = await import('firebase/firestore');
  const projectId = 'demo-dsy02';
  const identity = { id: '1042', name: 'Jordan Davis' };
  const sessions = [];
  for (const store of ['North Location', 'Millard Location']) {
    const app = initializeApp({ projectId, apiKey: 'emulator-only' }, crypto.randomUUID());
    const auth = getAuth(app);
    connectAuthEmulator(auth, 'http://' + authHost, { disableWarnings: true });
    const db = getFirestore(app);
    const [hostname, port] = host.split(':');
    connectFirestoreEmulator(db, hostname, Number(port));
    t.after(async () => { await terminate(db); await deleteApp(app); });
    const { user } = await createUserWithEmailAndPassword(auth, crypto.randomUUID() + '@example.test', 'emulator-test-123');
    await assert.rejects(getDocFromServer(doc(db, 'customers/1')), { code: 'permission-denied' });
    const res = await fetch(`http://${host}/v1/projects/${projectId}/databases/(default)/documents/staff/${user.uid}`, {
      method: 'PATCH', headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: { id: { stringValue: identity.id }, name: { stringValue: identity.name }, role: { stringValue: 'employee' }, active: { booleanValue: true } } }),
    });
    assert.ok(res.ok, await res.text());
    const backend = createFirestoreCreditStore(db, user.uid);
    sessions.push({ credit: createCreditSession(backend.store), backend, store, db, storeId: store === 'North Location' ? 'north' : 'millard' });
  }
  const [north, millard] = sessions;
  for (const [path, fields] of [
    ['stores/north', { name: { stringValue: 'North Location' }, active: { booleanValue: true } }],
    ['stores/millard', { name: { stringValue: 'Millard Location' }, active: { booleanValue: true } }],
    ['categories/test-dice', { name: { stringValue: 'Dice' }, active: { booleanValue: true }, order: { integerValue: '0' } }],
  ]) {
    const response = await fetch(`http://${host}/v1/projects/${projectId}/databases/(default)/documents/${path}`, {
      method: 'PATCH', headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' }, body: JSON.stringify({ fields }),
    });
    assert.ok(response.ok, await response.text());
  }
  const id = Date.now();
  await north.credit.addCustomer({ id, name: 'Demo', email: '', phone: '555-0100' });
  const trade = { customerId: id, kind: 'Trade in', amount: '25', posTransactionId: '001', category: 'Dice', categoryId: 'test-dice', item: 'Dice', description: '', employeeId: identity.id, employee: identity.name, store: north.store, storeId: north.storeId };
  await north.credit.recordTrade(trade);
  const outcomes = await Promise.allSettled(sessions.map(({ credit, store, storeId }) =>
    credit.recordTrade({ ...trade, kind: 'Trade out', amount: '20', posTransactionId: '002', store, storeId })));
  assert.equal(outcomes.filter((r) => r.status === 'fulfilled').length, 1);
  assert.match(outcomes.find((r) => r.status === 'rejected').reason.message, /Available credit/);
  assert.equal((await getDocFromServer(doc(millard.db, 'customers', String(id)))).data().balanceCents, 500);
  await assert.rejects(updateDoc(doc(north.db, 'customers', String(id)), { balanceCents: 9999 }), { code: 'permission-denied' });
  await assert.rejects(north.credit.recordTrade({ ...trade, employee: 'Another employee' }), { code: 'permission-denied' });
  // Keep the second store open while the first writes again.
  let observe;
  let ready;
  const opened = new Promise((resolve) => { ready = resolve; });
  const changed = new Promise((resolve) => { observe = resolve; });
  const stop = millard.backend.listen((snapshot) => {
    ready();
    if (snapshot.customers.find((c) => c.id === id)?.balanceCents === 600 &&
        snapshot.transactions.filter((r) => r.customerId === id).length === 3) observe();
  }, assert.fail);
  try {
    await opened;
    await north.credit.recordTrade({ ...trade, amount: '1', posTransactionId: '003' });
    await changed;
  } finally { stop(); }
});
