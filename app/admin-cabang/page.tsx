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
        penangan: { select: { nama: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.surveiKepuasan.findMany({
      where: { cabangId: session.cabangId },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const avgSkor =
    surveiList.length > 0
      ? (
          surveiList.reduce((acc, s) => acc + s.skorKeseluruhan, 0) / surveiList.length
        ).toFixed(2)
      : '0.00';

  const serializedKomplain = komplainList.map((k) => ({
    ...k,
    createdAt: k.createdAt.toISOString(),
    batasWaktuRespon: k.batasWaktuRespon.toISOString(),
  }));

  const serializedSurvei = surveiList.map((s) => ({
    ...s,
    createdAt: s.createdAt.toISOString(),
  }));

  return (
    <AdminCabangDashboard
      userNama={session.nama}
      namaCabang={cabang?.namaCabang || 'Cabang'}
      kodeCabang={cabang?.kodeCabang || ''}
      komplainList={serializedKomplain}
      surveiList={serializedSurvei}
      avgSkor={avgSkor}
    />
  );
}