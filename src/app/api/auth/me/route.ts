import { NextResponse } from 'next/server';
import { findInbuiltUserById, getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, user: null });
  }

  const inbuiltUser = findInbuiltUserById(session.userId);

  return NextResponse.json({
    authenticated: true,
    user: inbuiltUser
      ? {
          id: inbuiltUser.id,
          email: inbuiltUser.email,
          name: inbuiltUser.name,
          role: inbuiltUser.role,
          department: inbuiltUser.department,
          designation: inbuiltUser.designation,
          active: inbuiltUser.active,
        }
      : {
          id: session.userId,
          email: session.email,
          name: session.name,
          role: session.role,
          department: session.department || null,
          designation: session.designation || null,
          active: true,
        },
  });
}

export async function POST() {
  const response = NextResponse.json({ success: true, message: 'Logged out successfully' });
  response.cookies.delete('landsure_token');
  return response;
}
