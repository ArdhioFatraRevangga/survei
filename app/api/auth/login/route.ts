import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { createSession } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return NextResponse.json(
        { message: 'Email tidak terdaftar.' },
        { status: 401 }
      );
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return NextResponse.json(
        { message: 'Password salah.' },
        { status: 401 }
      );
    }

    await createSession({
      userId: user.id,
      nama: user.nama,
      email: user.email,
      role: user.role,
      cabangId: user.cabangId,
    });

    // Tentukan rute redirect berdasarkan role RBAC
    const roleRedirectMap: Record<string, string> = {
      SUPER_ADMIN: '/superadmin',
      ADMIN_CABANG: '/admin-cabang',
      STAF_CS: '/cs',
      PELANGGAN: '/pelanggan',
    };

    return NextResponse.json({
      message: 'Login berhasil',
      redirectUrl: roleRedirectMap[user.role] || '/',
      role: user.role,
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { message: 'Terjadi kesalahan pada server.' },
      { status: 500 }
    );
  }
}