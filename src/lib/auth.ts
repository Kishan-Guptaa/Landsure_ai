import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';

const JWT_SECRET = process.env.JWT_SECRET || 'landsure-ai-ultra-secure-secret-key-2026';

export type UserRole = 'ADMIN' | 'VERIFICATION_OFFICER' | 'DATA_ENTRY_OPERATOR';

export interface AuthSession {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  department?: string | null;
  designation?: string | null;
}

export interface InbuiltUser {
  id: string;
  email: string;
  name: string;
  password: string;
  role: UserRole;
  department: string;
  designation: string;
  active: boolean;
}

// Inbuilt users (match seeded MongoDB ObjectIds so DB relations also align when seeded)
export const INBUILT_USERS: InbuiltUser[] = [
  {
    id: '675000000000000000000001',
    email: 'admin@landsure.gov.in',
    name: 'Dr. Rajeshwar Sharma',
    password: 'password123',
    role: 'ADMIN',
    department: 'Revenue & Land Reforms Department',
    designation: 'Chief Revenue Commissioner (Admin)',
    active: true,
  },
  {
    id: '675000000000000000000002',
    email: 'officer@landsure.gov.in',
    name: 'Sunita Meena',
    password: 'password123',
    role: 'VERIFICATION_OFFICER',
    department: 'District Revenue Office',
    designation: 'Sub-Divisional Magistrate (SDM) / Verification Officer',
    active: true,
  },
  {
    id: '675000000000000000000003',
    email: 'operator@landsure.gov.in',
    name: 'Amit Kumar Verma',
    password: 'password123',
    role: 'DATA_ENTRY_OPERATOR',
    department: 'Tehsil Digitization Center',
    designation: 'Senior Data Entry & OCR Operator',
    active: true,
  },
];

// Runtime store for users registered during the server lifetime
const globalForInbuiltUsers = globalThis as unknown as {
  inbuiltUsersRegistry?: InbuiltUser[];
};

function getUserRegistry(): InbuiltUser[] {
  if (!globalForInbuiltUsers.inbuiltUsersRegistry) {
    globalForInbuiltUsers.inbuiltUsersRegistry = [...INBUILT_USERS];
  }
  return globalForInbuiltUsers.inbuiltUsersRegistry;
}

export function findInbuiltUserByEmail(email: string): InbuiltUser | undefined {
  const normalized = email.toLowerCase().trim();
  return getUserRegistry().find((u) => u.email.toLowerCase() === normalized);
}

export function findInbuiltUserById(id: string): InbuiltUser | undefined {
  return getUserRegistry().find((u) => u.id === id);
}

export function registerInbuiltUser(input: {
  email: string;
  name: string;
  password: string;
  role?: UserRole;
  department?: string;
  designation?: string;
}): InbuiltUser {
  const registry = getUserRegistry();
  const hexSuffix = (registry.length + 1).toString(16).padStart(24, '0');
  const newUser: InbuiltUser = {
    id: `675${hexSuffix.slice(3)}`,
    email: input.email.toLowerCase().trim(),
    name: input.name.trim(),
    password: input.password,
    role: input.role || 'DATA_ENTRY_OPERATOR',
    department: input.department || 'Land Records Digitization Center',
    designation: input.designation || 'Officer / Operator',
    active: true,
  };
  registry.push(newUser);
  return newUser;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateToken(payload: AuthSession): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): AuthSession | null {
  try {
    return jwt.verify(token, JWT_SECRET) as AuthSession;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<AuthSession | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('landsure_token')?.value;
    if (!token) return null;
    return verifyToken(token);
  } catch {
    return null;
  }
}

export async function requireAuth(allowedRoles?: UserRole[]): Promise<AuthSession> {
  const session = await getSession();
  if (!session) {
    throw new Error('Unauthorized: Authentication required');
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(session.role)) {
    throw new Error('Forbidden: Insufficient privileges for this role');
  }

  return session;
}
