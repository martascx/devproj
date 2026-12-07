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
