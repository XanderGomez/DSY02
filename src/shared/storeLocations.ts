/**
 * @file storeLocations.ts
 * @brief Source module for shared functionality.
 */

import type { StoreLocation } from './contracts/staff';

export const north = { id: 'north', name: 'North Location', address: '2311 N. 90th St., Omaha, NE 68134', phone: '(402) 399-9141' };
export const millard = { id: 'millard', name: 'Millard Location', address: '14616 W. Center Rd., Omaha, NE 68144', phone: '(402) 895-5653' };

export const storeLocations: StoreLocation[] = [north, millard];
