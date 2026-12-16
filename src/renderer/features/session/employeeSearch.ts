/**
 * @file employeeSearch.ts
 * @brief Source module for session functionality.
 */

import type { Employee } from '../../../shared/contracts/staff';

/**
 * @brief searchEmployees performs a documented application operation.
 * @param employees Input value used or supplied to searchEmployees.
 * @param query Input value used or supplied to searchEmployees.
 * @return The operation-specific result, UI output, or no value as defined by the signature.
 */
export function searchEmployees(employees: Employee[], query: string): Employee[] {
  const terms = query.trim().replace(/^#\s*/, '').toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return employees.filter(({ name, id }) => {
    const searchable = `${name} ${id}`.toLocaleLowerCase();
    return terms.every((term) => searchable.includes(term));
  });
}
