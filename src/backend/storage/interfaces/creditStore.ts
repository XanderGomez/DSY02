/**
 * @file creditStore.ts
 * @brief Source module for interfaces functionality.
 */

import type { CreditSnapshot, Customer, RecordedTrade } from '../../../shared/contracts/credit';

/**
 * @brief Public data contract: CreditStore.
 */
export interface CreditStore {
  /** @return Current customer and transaction snapshot. */
  snapshot(): CreditSnapshot;
  /**
   * Creates a new customer record.
   * @param customer Customer fields to persist.
   * @return Nothing, or a promise that resolves after persistence.
   */
  addCustomer(customer: Customer): void | Promise<void>;
  /**
   * Stores a receipt and changes the customer's balance as one operation.
   * @param trade Completed trade details without receipt account or ID fields.
   * @return Nothing, or a promise that resolves after persistence.
   */
  post(trade: Omit<RecordedTrade, 'account' | 'id'>): void | Promise<void>;
}
