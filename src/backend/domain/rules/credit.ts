/**
 * @file credit.ts
 * @brief Pure business rules for store-credit balances.
 */

/**
 * Calculates a customer's balance after an approved trade.
 * @param balanceCents Existing balance, expressed in cents.
 * @param kind Direction of the trade.
 * @param amountCents Trade amount, expressed in cents.
 * @return Updated balance in cents.
 * @throws std::invalid_argument if the trade would create a negative balance.
 */
export function balanceAfterTrade(balanceCents: number, kind: 'Trade in' | 'Trade out', amountCents: number) {
  const next = kind === 'Trade in' ? balanceCents + amountCents : balanceCents - amountCents;
  if (next < 0) {
    throw new Error(`Available credit is $${(balanceCents / 100).toFixed(2)}. Enter a smaller amount.`);
  }
  if (!Number.isSafeInteger(next)) throw new Error('That amount exceeds the supported balance.');
  return next;
}
