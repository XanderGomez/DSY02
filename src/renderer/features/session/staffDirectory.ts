/**
 * @file staffDirectory.ts
 * @brief Source module for session functionality.
 */

import type { Employee } from '../../../shared/contracts/staff';

/**
 * @brief Public data contract: LoginEmployee.
 */
export type LoginEmployee = Employee & { email: string };
type Directory = { projectId: string; employees: LoginEmployee[] };

// Optional for fresh checkouts: email sign-in can bootstrap a workstation.
const files = import.meta.glob<Directory>('./staff-directory.local.json', { eager: true, import: 'default' });
/**
 * @brief staffDirectory performs a documented application operation.
 * @param projectId Input value used or supplied to staffDirectory.
 * @return The operation-specific result, UI output, or no value as defined by the signature.
 */
export function staffDirectory(projectId?: string): LoginEmployee[] {
  const file = files['./staff-directory.local.json'];
  return file && file.projectId === projectId ? file.employees : [];
}
