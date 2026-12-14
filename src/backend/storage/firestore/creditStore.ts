/**
 * @file creditStore.ts
 * @brief Source module for firestore functionality.
 */

import { FirebaseError } from 'firebase/app';
import {
  collection, doc, getDocFromServer, onSnapshot, query, orderBy, runTransaction, serverTimestamp,
  type Firestore, type Timestamp,
} from 'firebase/firestore';
import type { CreditSnapshot, Customer, RecordedTrade } from '../../../shared/contracts/credit';
import type { CreditStore } from '../interfaces/creditStore';
import { balanceAfterTrade } from '../../domain/rules/credit.ts';

/**
 * @brief createFirestoreCreditStore performs a documented application operation.
 * @param db Input value used or supplied to createFirestoreCreditStore.
 * @param uid Input value used or supplied to createFirestoreCreditStore.
 * @return The operation-specific result, UI output, or no value as defined by the signature.
 */
export function createFirestoreCreditStore(db: Firestore, uid: string) {
  const customers = collection(db, 'customers');
  const receipts = collection(db, 'transactions');
  let state: CreditSnapshot = { customers: [], transactions: [] };
  let notify: (() => void) | undefined;

  const store: CreditStore = {
    snapshot: () => state,
    async addCustomer(customer) {
      const ref = doc(customers, String(customer.id));
      await runTransaction(db, async (tx) => {
        if ((await tx.get(ref)).exists()) throw new Error('Account ID already exists. Please retry.');
        tx.set(ref, customer);
      });
      // Navigation can happen before the collection listener delivers its first update.
      if (!state.customers.some((row) => row.id === customer.id)) {
        state = { ...state, customers: [customer, ...state.customers] };
        notify?.();
      }
    },
    async post(trade) {
      const account = doc(customers, String(trade.customerId));
      const receipt = doc(receipts);
      let previousBalance: number | undefined;
      const commit = () => runTransaction(db, async (tx) => {
        const row = await tx.get(account);
        if (!row.exists()) throw new Error('Customer account could not be found.');
        const customer = row.data() as Customer;
        previousBalance = customer.balanceCents;
        const balanceCents = balanceAfterTrade(customer.balanceCents, trade.kind, trade.amountCents);
        tx.set(receipt, {
          ...trade, id: receipt.id, account: customer.name || customer.phone, staffUid: uid,
          recordedAt: serverTimestamp(),
        });
        tx.update(account, { balanceCents, lastReceiptId: receipt.id });
      });
      try {
        await commit();
      } catch (err) {
        // Rules can reject a stale balance before the SDK gets a conflict to retry.
        if (!(err instanceof FirebaseError) || err.code !== 'permission-denied' || previousBalance === undefined) throw err;
        const latest = await getDocFromServer(account);
        if (!latest.exists() || latest.data().balanceCents === previousBalance) throw err;
        await commit();
      }
    },
  };

/**
 * @brief listen provides the implementation of this operation.
 * @param onChange Input value or dependency used by listen.
 * @return The operation result or a resolved UI element.
 */
  function listen(onChange: (snapshot: CreditSnapshot) => void, onError: (err: Error) => void) {
    let haveCustomers = false;
    let haveReceipts = false;
    notify = () => { if (haveCustomers && haveReceipts) onChange(state); };
    const options = { includeMetadataChanges: true };
    const stopAccounts = onSnapshot(customers, options, (rows) => {
      if (rows.metadata.fromCache || rows.metadata.hasPendingWrites) return;
      state = { ...state, customers: rows.docs.map((row) => row.data() as Customer) };
      haveCustomers = true;
      notify?.();
    }, onError);
    const stopReceipts = onSnapshot(query(receipts, orderBy('recordedAt', 'desc')), options, (rows) => {
      if (rows.metadata.fromCache || rows.metadata.hasPendingWrites) return;
      state = { ...state, transactions: rows.docs.map((row) => {
        const data = row.data();
        return { ...data, id: row.id, recordedAt: (data.recordedAt as Timestamp).toDate().toISOString() } as RecordedTrade;
      }) };
      haveReceipts = true;
      notify?.();
    }, onError);
    return () => { notify = undefined; stopAccounts(); stopReceipts(); };
  }

  return { store, listen };
}
