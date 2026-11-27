import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { runAutoEscalation } from '@/lib/escalation';
import AdminCabangDashboard from '@/components/AdminCabangDashboard';

export default async function AdminCabangPage() {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN_CABANG' || !session.cabangId) {
    redirect('/login');
  }

  await runAutoEscalation();

  const [cabang, komplainList, surveiList] = await Promise.all([
    prisma.cabang.findUnique({ where: { id: session.cabangId } }),
    prisma.komplain.findMany({
      where: { cabangId: session.cabangId },
      include: {
        pelanggan: { select: { nama: true } },
        petugas: { select: { nama: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.surveiKepuasan.findMany({
      where: { cabangId: session.cabangId },
    }),
  ]);

  const avgSkor =
    surveiList.length > 0
      ? (
          surveiList.reduce((acc, s) => acc + s.skorKeseluruhan, 0) / surveiList.length
        ).toFixed(2)
      : '0.00';

  const serialized = komplainList.map((k) => ({
    ...k,
    createdAt: k.createdAt.toISOString(),
  }));

  return (
    <AdminCabangDashboard
      userNama={session.nama}
      namaCabang={cabang?.namaCabang || 'Cabang'}
      komplainList={serialized}
      totalSurvei={surveiList.length}
      avgSkor={avgSkor}
    />
  );
}