export enum Role {
  ADMIN = 'ADMIN',
  LECTURER = 'LECTURER',
  STUDENT = 'STUDENT',
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export interface School {
  id: string;
  name: string;
  domain?: string | null;
  location?: string | null;
  contactEmail?: string | null;
  studentCount: number;
  createdAt?: string;
  updatedAt?: string;
}
