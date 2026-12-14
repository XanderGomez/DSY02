/**
 * @file transactions.ts
 * @brief Display formatting and searching for recorded store-credit trades.
 */

import type { RecordedTrade } from '../../../shared/contracts/credit';

/**
 * @brief Public data contract: Trade.
 */
export type Trade = RecordedTrade & { date: string; amount: number; time: string };

/**
 * Formats a Date as a stable ISO-style local date.
 * @param when Date to format.
 * @return Date in YYYY-MM-DD form.
 */
export function localDate(when: Date): string {
  return [when.getFullYear(), String(when.getMonth() + 1).padStart(2, '0'), String(when.getDate()).padStart(2, '0')].join('-');
}

/**
 * Converts a stored trade into the shape used by the renderer.
 * @param record Stored trade record.
 * @return Trade record with display date, time, and dollar amount.
 */
export function toDisplayTrade(record: RecordedTrade): Trade {
  const when = new Date(record.recordedAt);
  return {
    ...record, date: localDate(when), amount: record.amountCents / 100,
    time: when.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
  };
}

// POS references are strings: preserve leading zeros and support partial receipt numbers.
/**
 * Filters displayed trades by partial POS transaction reference.
 * @param records Trades to search.
 * @param query Search text entered by the user.
 * @return Matching trades, or all trades when the query is empty.
 */
export function searchTransactions(records: Trade[], query: string): Trade[] {
  const term = query.trim().toLowerCase();
  return records.filter((trade) => !term || trade.posTransactionId?.toLowerCase().includes(term));
}
