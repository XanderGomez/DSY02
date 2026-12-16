/**
 * @file tradeCategories.ts
 * @brief Source module for trades functionality.
 */

import type { RecordedTrade } from '../../../shared/contracts/credit';
import type { TradeCategory } from '../../../shared/contracts/staff';

/**
 * @brief Public data contract: TradeDirection.
 */
export type TradeDirection = 'in' | 'out';
/**
 * @brief Public data contract: CategoryTradeCounts.
 */
export type CategoryTradeCounts = Partial<Record<string, number>>;

/** Counts completed trades separately for each direction, using stable category IDs. */
export function countCategoryTrades(transactions: RecordedTrade[], categories: TradeCategory[]): Record<TradeDirection, CategoryTradeCounts> {
  const counts: Record<TradeDirection, CategoryTradeCounts> = { in: Object.create(null), out: Object.create(null) };
  const categoryIdsByName = new Map(categories.map((category) => [category.name, category.id]));
  for (const trade of transactions) {
    // Older receipts predate category IDs; match their recorded name when possible.
    const id = trade.categoryId || categoryIdsByName.get(trade.category);
    if (!id) continue;
    const direction = trade.kind === 'Trade in' ? 'in' : 'out';
    counts[direction][id] = (counts[direction][id] ?? 0) + 1;
  }
  return counts;
}

/**
 * @brief rankTradeCategories performs a documented application operation.
 * @param categories Available categories from the managed catalog.
 * @param counts Input value used or supplied to rankTradeCategories.
 * @return The operation-specific result, UI output, or no value as defined by the signature.
 */
export function rankTradeCategories(categories: TradeCategory[], counts: CategoryTradeCounts = {}) {
  return [...categories].sort((a, b) => (counts[b.id] ?? 0) - (counts[a.id] ?? 0) || a.order - b.order);
}
