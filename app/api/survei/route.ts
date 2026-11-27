import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const {
      cabangId,
      namaPelanggan,
      noHp,
      skorPelayanan,
      skorKecepatan,
      skorSolusi,
      skorKeseluruhan,
      ulasan,
    } = await req.json();

    if (!cabangId || !namaPelanggan || !noHp) {
      return NextResponse.json({ message: 'Nama dan Nomor HP wajib diisi.' }, { status: 400 });
    }

    const survei = await prisma.surveiKepuasan.create({
      data: {
        cabangId,
        namaPelanggan,
        noHp,
        skorPelayanan: Number(skorPelayanan),
        skorKecepatan: Number(skorKecepatan),
        skorSolusi: Number(skorSolusi),
        skorKeseluruhan: Number(skorKeseluruhan),
        ulasan: ulasan || null,
      },
    });

    return NextResponse.json(survei, { status: 201 });
  } catch (error) {
    console.error('Create survei error:', error);
    return NextResponse.json({ message: 'Gagal menyimpan survei.' }, { status: 500 });
  }
}