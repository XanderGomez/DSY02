/**
 * @file session.ts
 * @brief Source module for session functionality.
 */

import type { StoreLocation } from '../../../shared/contracts/staff';

/**
 * @brief storeBanner performs a documented application operation.
 * @param store Input value used or supplied to storeBanner.
 * @return The operation-specific result, UI output, or no value as defined by the signature.
 */
export function storeBanner(store: StoreLocation | null) {
  if (store?.id === 'north') return 'bg-blue-800 text-white';
  if (store?.id === 'millard') return 'bg-purple-800 text-white';
  return 'bg-stone-200 text-stone-800';
}
