/**
 * @file tradeCategories.ts
 * @brief Source module for trades functionality.
 */

import { tradeCategories } from '../../../shared/tradeCategories';
export { tradeCategories };

/**
 * @brief Public data contract: TradeDirection.
 */
export type TradeDirection = 'in' | 'out';
/**
 * @brief Public data contract: CategoryTradeCounts.
 */
export type CategoryTradeCounts = Partial<Record<string, number>>;

// Separate placeholders until completed-trade counts are supplied by the backend.
export const defaultTopCategories: Record<TradeDirection, string[]> = {
  in: ['Magic: The Gathering', 'Pokémon', 'Yu-Gi-Oh!'],
  out: ['Board games', 'Miniatures', 'Accessories'],
};

/**
 * @brief rankTradeCategories performs a documented application operation.
 * @param direction Input value used or supplied to rankTradeCategories.
 * @param counts Input value used or supplied to rankTradeCategories.
 * @return The operation-specific result, UI output, or no value as defined by the signature.
 */
export function rankTradeCategories(direction: TradeDirection, counts: CategoryTradeCounts = {}) {
  const defaults = defaultTopCategories[direction];
  const ordered = [...defaults, ...tradeCategories.filter((category) => !defaults.includes(category))];
  return ordered.sort((a, b) => (counts[b] ?? 0) - (counts[a] ?? 0));
}
