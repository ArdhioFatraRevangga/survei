import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { analyzeSentimentNaiveBayes } from '@/lib/sentiment';
import { calculateSlaDeadline } from '@/lib/escalation';
import { PrioritasKomplain } from '@prisma/client';

export async function POST(req: Request) {
  try {
    const { cabangId, namaPelanggan, noHp, judul, kategori, deskripsi } = await req.json();

    if (!cabangId || !namaPelanggan || !noHp || !judul || !deskripsi) {
      return NextResponse.json({ message: 'Semua kolom wajib diisi.' }, { status: 400 });
    }

    const hasilSentimen = analyzeSentimentNaiveBayes(`${judul} ${deskripsi}`);

    let prioritasAwal: PrioritasKomplain = 'SEDANG';
    if (hasilSentimen.label === 'NEGATIF' && hasilSentimen.skor >= 0.65) {
      prioritasAwal = 'TINGGI';
    } else if (hasilSentimen.label === 'POSITIF') {
      prioritasAwal = 'RENDAH';
    }

    const batasWaktuRespon = calculateSlaDeadline(prioritasAwal);
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const nomorTiket = `TKT-${dateStr}-${randomNum}`;

    const komplain = await prisma.komplain.create({
      data: {
        nomorTiket,
        namaPelanggan,
        noHp,
        judul,
        deskripsi,
        kategori: kategori || 'Umum',
        cabangId,
        prioritas: prioritasAwal,
        batasWaktuRespon,
        sentimen: hasilSentimen.label,
        skorSentimen: hasilSentimen.skor,
      },
    });

    return NextResponse.json(komplain, { status: 201 });
  } catch (error) {
    console.error('Create komplain error:', error);
    return NextResponse.json({ message: 'Gagal menyimpan komplain.' }, { status: 500 });
  }
}