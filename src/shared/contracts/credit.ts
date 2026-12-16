/**
 * @file credit.ts
 * @brief Source module for contracts functionality.
 */

export type Customer = {
  id: number;
  name: string;
  email: string;
  phone: string;
  balanceCents: number;
};

/**
 * @brief Public data contract: TradeFields.
 */
export type TradeFields = {
  category: string;
  categoryId?: string;
  item: string;
  description: string;
  posTransactionId: string;
  amount: string;
};

/**
 * @brief Public data contract: TradeRequest.
 */
export type TradeRequest = TradeFields & {
  kind: 'Trade in' | 'Trade out';
  customerId: number;
  employeeId: string;
  employee: string;
  store: string;
  storeId?: string;
};

/**
 * @brief Public data contract: RecordedTrade.
 */
export type RecordedTrade = Omit<TradeRequest, 'amount'> & {
  id: string;
  account: string;
  amountCents: number;
  recordedAt: string;
};

/**
 * @brief Public data contract: CreditSnapshot.
 */
export type CreditSnapshot = { customers: Customer[]; transactions: RecordedTrade[] };

/**
 * @brief Public data contract: CreditSession.
 */
export interface CreditSession {
  /** @return Current in-memory customer and transaction snapshot. */
  snapshot(): CreditSnapshot;
  /**
   * Creates a customer with an initial zero balance.
   * @param customer Customer fields excluding the initial balance.
   * @return Nothing, or a promise that resolves after creation.
   */
  addCustomer(customer: Omit<Customer, 'balanceCents'>): void | Promise<void>;
  /**
   * Validates and records a trade.
   * @param input Trade details and signed-in employee/store context.
   * @return Nothing, or a promise that resolves after recording.
   */
  recordTrade(input: TradeRequest): void | Promise<void>;
}
