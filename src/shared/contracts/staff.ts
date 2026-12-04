export type StoreLocation = { id: string; name: string; address: string; phone: string; active?: boolean };
export type Employee = { id: string; name: string };
export type StaffProfile = Employee & { uid: string; email: string; role: 'employee' | 'manager'; active: boolean };
export type TradeCategory = { id: string; name: string; active: boolean; order: number };
export type StoreDirectory = { stores: StoreLocation[]; employees: Employee[] };
