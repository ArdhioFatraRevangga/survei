import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== 'PELANGGAN') {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 403 });
  }

  try {
    const {
      cabangId,
      komplainId,
      skorPelayanan,
      skorKecepatan,
      skorSolusi,
      skorKeseluruhan,
      ulasan,
    } = await req.json();

    const survei = await prisma.surveiKepuasan.create({
      data: {
        cabangId,
        pelangganId: session.userId,
        komplainId: komplainId || null,
        skorPelayanan: Number(skorPelayanan),
        skorKecepatan: Number(skorKecepatan),
        skorSolusi: Number(skorSolusi),
        skorKeseluruhan: Number(skorKeseluruhan),
        ulasan,
      },
    });

    return NextResponse.json(survei, { status: 201 });
  } catch (error) {
    console.error('Create survei error:', error);
    return NextResponse.json({ message: 'Gagal menyimpan survei' }, { status: 500 });
  }
}