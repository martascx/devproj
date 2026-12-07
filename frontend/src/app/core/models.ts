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
  justification: string;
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
  userJustification: string;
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
