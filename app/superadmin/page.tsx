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
    prisma.cabang.findMany({ orderBy: { namaCabang: 'asc' } }),
    prisma.komplain.findMany({
      include: {
        cabang: true,
        pelanggan: { select: { nama: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.surveiKepuasan.findMany(),
  ]);

  // Agregasi analitik per cabang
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
      totalTiket: tickets.length,
      eskalasi: tickets.filter((k) => k.status === 'ESKALASI').length,
      selesai: tickets.filter((k) => k.status === 'SELESAI').length,
      negatif: tickets.filter((k) => k.sentimen === 'NEGATIF').length,
      positif: tickets.filter((k) => k.sentimen === 'POSITIF').length,
      avgCsat,
      totalSurvei: surveys.length,
    };
  });

  const serializedKomplain = allKomplain.map((k) => ({
    ...k,
    createdAt: k.createdAt.toISOString(),
  }));

  return (
    <SuperAdminDashboard
      userNama={session.nama}
      cabangAnalytics={cabangAnalytics}
      komplainList={serializedKomplain}
    />
  );
}