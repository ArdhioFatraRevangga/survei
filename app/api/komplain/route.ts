import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { analyzeSentimentNaiveBayes } from '@/lib/sentiment';
import { calculateSlaDeadline, runAutoEscalation } from '@/lib/escalation';
import { PrioritasKomplain } from '@prisma/client';

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  // Jalankan pengecekan eskalasi otomatis setiap kali data tiket dimuat
  await runAutoEscalation();

  // Filter data berdasarkan RBAC & isolasi cabang
  let whereClause = {};
  if (session.role === 'PELANGGAN') {
    whereClause = { pelangganId: session.userId };
  } else if (session.role === 'ADMIN_CABANG' || session.role === 'STAF_CS') {
    whereClause = { cabangId: session.cabangId };
  }
  // SUPER_ADMIN melihat seluruh cabang (whereClause kosong)

  const tickets = await prisma.komplain.findMany({
    where: whereClause,
    include: {
      cabang: true,
      pelanggan: { select: { nama: true, email: true } },
      petugas: { select: { nama: true } },
      survei: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json(tickets);
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== 'PELANGGAN') {
    return NextResponse.json({ message: 'Hanya pelanggan yang dapat membuat komplain' }, { status: 403 });
  }

  try {
    const { cabangId, judul, kategori, deskripsi } = await req.json();

    // 1. Analisis sentimen otomatis dengan Naive Bayes
    const hasilSentimen = analyzeSentimentNaiveBayes(`${judul} ${deskripsi}`);

    // 2. Penentuan prioritas awal berbasis sentimen (Rule-Based)
    let prioritasAwal: PrioritasKomplain = 'SEDANG';
    if (hasilSentimen.label === 'NEGATIF' && hasilSentimen.skor >= 0.65) {
      prioritasAwal = 'TINGGI';
    } else if (hasilSentimen.label === 'POSITIF') {
      prioritasAwal = 'RENDAH';
    }

    // 3. Hitung batas waktu SLA
    const batasWaktuRespon = calculateSlaDeadline(prioritasAwal);

    // 4. Generate nomor tiket unik
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const nomorTiket = `TKT-${dateStr}-${randomNum}`;

    const komplain = await prisma.komplain.create({
      data: {
        nomorTiket,
        judul,
        deskripsi,
        kategori,
        cabangId,
        pelangganId: session.userId,
        prioritas: prioritasAwal,
        batasWaktuRespon,
        sentimen: hasilSentimen.label,
        skorSentimen: hasilSentimen.skor,
      },
    });

    return NextResponse.json(komplain, { status: 201 });
  } catch (error) {
    console.error('Create komplain error:', error);
    return NextResponse.json({ message: 'Gagal menyimpan komplain' }, { status: 500 });
  }
}