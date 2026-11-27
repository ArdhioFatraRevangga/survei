import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { runAutoEscalation } from '@/lib/escalation';
import SuperAdminDashboard from '@/components/SuperAdminDashboard';

export default async function SuperAdminPage() {
  const session = await getSession();
  if (!session || session.role !== 'SUPER_ADMIN') {
    redirect('/login');
  }

  await runAutoEscalation();

  const [cabangList, allKomplain, allSurvei] = await Promise.all([
    prisma.cabang.findMany({ orderBy: { kodeCabang: 'asc' } }),
    prisma.komplain.findMany({
      include: {
        cabang: true,
        penangan: { select: { nama: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.surveiKepuasan.findMany({
      include: { cabang: true },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const cabangAnalytics = cabangList.map((cab) => {
    const tickets = allKomplain.filter((k) => k.cabangId === cab.id);
    const surveys = allSurvei.filter((s) => s.cabangId === cab.id);
    const avgCsat =
      surveys.length > 0
        ? (surveys.reduce((acc, s) => acc + s.skorKeseluruhan, 0) / surveys.length).toFixed(2)
        : '0.00';

    return {
      id: cab.id,
      kodeCabang: cab.kodeCabang,
      namaCabang: cab.namaCabang,
      alamat: cab.alamat || '',
      totalTiket: tickets.length,
      eskalasi: tickets.filter((k) => k.status === 'ESKALASI').length,
      selesai: tickets.filter((k) => k.status === 'SELESAI').length,
      negatif: tickets.filter((k) => k.sentimen === 'NEGATIF').length,
      netral: tickets.filter((k) => k.sentimen === 'NETRAL').length,
      positif: tickets.filter((k) => k.sentimen === 'POSITIF').length,
      avgCsat,
      totalSurvei: surveys.length,
    };
  });

  const serializedKomplain = allKomplain.map((k) => ({
    ...k,
    createdAt: k.createdAt.toISOString(),
    batasWaktuRespon: k.batasWaktuRespon.toISOString(),
  }));

  const serializedSurvei = allSurvei.map((s) => ({
    ...s,
    createdAt: s.createdAt.toISOString(),
  }));

  return (
    <SuperAdminDashboard
      userNama={session.nama}
      cabangAnalytics={cabangAnalytics}
      komplainList={serializedKomplain}
      surveiList={serializedSurvei}
    />
  );
}