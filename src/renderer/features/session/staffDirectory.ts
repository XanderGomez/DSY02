import type { Employee } from '../../../shared/contracts/staff';

export type LoginEmployee = Employee & { email: string };
type Directory = { projectId: string; employees: LoginEmployee[] };

// Optional for fresh checkouts: email sign-in can bootstrap a workstation.
const files = import.meta.glob<Directory>('./staff-directory.local.json', { eager: true, import: 'default' });
export function staffDirectory(projectId?: string): LoginEmployee[] {
  const file = files['./staff-directory.local.json'];
  return file && file.projectId === projectId ? file.employees : [];
}
