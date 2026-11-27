import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { runAutoEscalation } from '@/lib/escalation';
import PelangganDashboard from '@/components/PelangganDashboard';

export default async function PelangganPage() {
  const session = await getSession();
  if (!session || session.role !== 'PELANGGAN') {
    redirect('/login');
  }

  await runAutoEscalation();

  const [cabangList, komplainList] = await Promise.all([
    prisma.cabang.findMany({ orderBy: { namaCabang: 'asc' } }),
    prisma.komplain.findMany({
      where: { pelangganId: session.userId },
      include: {
        cabang: true,
        survei: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const serializedKomplain = komplainList.map((item) => ({
    ...item,
    createdAt: item.createdAt.toISOString(),
    batasWaktuRespon: item.batasWaktuRespon.toISOString(),
  }));

  return (
    <PelangganDashboard
      userNama={session.nama}
      cabangList={cabangList}
      komplainList={serializedKomplain}
    />
  );
}