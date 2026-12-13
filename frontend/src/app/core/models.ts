export type Role = 'Employee' | 'Administrator' | 'Superadministrator';

export const roleLabels: Record<Role, string> = {
  Employee: 'Colaborador',
  Administrator: 'Administrador',
  Superadministrator: 'Chefe de equipa',
};

export interface Session {
  token: string;
  expiresAt: string;
  name: string;
  role: Role;
}

export interface Software {
  softwareId: number;
  name: string;
  version: string | null;
  category: string;
  company: string;
}

export type Urgency = 'Low' | 'Medium' | 'High';

export interface NewRequest {
  softwareId: number;
  urgency: Urgency;
  justification: string | null;
}

export interface RequestItem {
  requestId: number;
  employeeId: number;
  employeeName: string;
  softwareId: number;
  softwareName: string;
  urgency: Urgency;
  status: string;
  creationDateTime: string;
  conclusionDate: string | null;
  userJustification: string | null;
  adminJustification: string | null;
  adminId: number | null;
}

export interface MyLicense {
  employeeLicenseId: number;
  softwareName: string;
  productKey: string | null;
  email: string | null;
  startDate: string | null;
  expirationDate: string | null;
}

export interface AssignedLicense {
  employeeLicenseId: number;
  requestId: number;
  employeeId: number;
  employeeName: string;
  softwareName: string;
  productKey: string | null;
  email: string | null;
  isActive: boolean;
  startDate: string | null;
  expirationDate: string | null;
  revokeDate: string | null;
}

export interface Employee {
  employeeId: number;
  name: string;
  email: string;
  role: Role;
  department: string;
  isActive: boolean;
}

export interface Activity {
  registryId: number;
  employeeName: string;
  employeeRole: Role;
  action: string;
  entity: string;
  registryDate: string;
  details: string;
}

export interface LicenseStock {
  licenseId: number;
  softwareId: number;
  softwareName: string;
  quantity: number;
  stock: number;
  startDate: string | null;
  expirationDate: string | null;
}

export interface NewLicenseBatch {
  softwareId: number;
  quantity: number;
  startDate: string;
  expirationDate: string | null;
}

export interface NewSoftware {
  name: string;
  version: string | null;
  category: string;
  company: string;
}

export interface AdminMetrics {
  totalRequests: number;
  pendingRequests: number;
  awaitingLicenseRequests: number;
  averageResolutionHours: number;
  totalActiveLicenses: number;
  requestsByStatus: { status: string; count: number }[];
  requestsByUrgency: { urgency: string; total: number; pending: number; averageResolutionHours: number }[];
  stockBySoftware: { softwareName: string; totalQuantity: number; availableStock: number; activeUsers: number }[];
}
