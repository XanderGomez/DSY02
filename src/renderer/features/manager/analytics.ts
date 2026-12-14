/**
 * @file analytics.ts
 * @brief Filtering and aggregate calculations for manager analytics.
 */

import type { Trade } from '../transactions/transactions';

/** Filter values used by the manager analytics view. */
/**
 * @brief Public data contract: Filters.
 */
export type Filters = { start: string; end: string; store: string; employee: string; kind: string; category: string };

/**
 * Builds a stable dimension identifier for a trade.
 * @param trade Trade record to inspect.
 * @param key Dimension to extract.
 * @return Identifier appropriate for filtering and grouping.
 */
export function dimensionKey(trade: Trade, key: 'store' | 'category' | 'employee' | 'kind'): string {
  if (key === 'store') return trade.storeId ? `id:${trade.storeId}` : trade.store;
  if (key === 'category') return trade.categoryId ? `id:${trade.categoryId}` : trade.category;
  if (key === 'employee') return trade.employeeId;
  return trade.kind;
}

/**
 * Applies date, store, employee, type, and category filters to trades.
 * @param trades Source transaction records.
 * @param filters Active filter values.
 * @return Trades matching every selected filter.
 */
export function filterTrades(trades: Trade[], filters: Filters): Trade[] {
  return trades.filter((trade) => trade.date >= filters.start && trade.date <= filters.end
    && (!filters.store || dimensionKey(trade, 'store') === filters.store)
    && (!filters.employee || trade.employeeId === filters.employee)
    && (!filters.kind || trade.kind === filters.kind)
    && (!filters.category || dimensionKey(trade, 'category') === filters.category));
}

/**
 * Summarizes transaction movement and customer activity.
 * @param trades Trades included in the summary.
 * @return Issued, redeemed, net, count, average, and unique-customer metrics.
 */
export function summarize(trades: Trade[]) {
  // Work in cents so ledger totals do not accumulate floating-point rounding errors.
  const total = (kind: Trade['kind']) => trades.filter((t) => t.kind === kind).reduce((sum, t) => sum + Math.round(t.amount * 100), 0) / 100;
  const issued = total('Trade in');
  const redeemed = total('Trade out');
  const count = trades.length;
  return { issued, redeemed, net: issued - redeemed, count,
    average: count ? (issued + redeemed) / count : 0,
    customers: new Set(trades.map((t) => t.customerId)).size };
}
