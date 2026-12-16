/**
 * @file staff.ts
 * @brief Source module for contracts functionality.
 */

export type StoreLocation = { id: string; name: string; address: string; phone: string; active?: boolean };
/**
 * @brief Public data contract: Employee.
 */
export type Employee = { id: string; name: string };
/**
 * @brief Public data contract: StaffProfile.
 */
export type StaffProfile = Employee & { uid: string; email: string; role: 'employee' | 'manager'; active: boolean };
/**
 * @brief Public data contract: TradeCategory.
 */
export type TradeCategory = { id: string; name: string; active: boolean; order: number };
/**
 * @brief Public data contract: StoreDirectory.
 */
export type StoreDirectory = { stores: StoreLocation[]; employees: Employee[] };
