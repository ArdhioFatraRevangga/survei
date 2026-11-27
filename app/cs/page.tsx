import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { runAutoEscalation } from '@/lib/escalation';
import StaffCsDashboard from '@/components/StaffCsDashboard';

export default async function StaffCsPage() {
  const session = await getSession();
  if (!session || session.role !== 'STAF_CS' || !session.cabangId) {
    redirect('/login');
  }

  await runAutoEscalation();

  const [cabang, komplainList] = await Promise.all([
    prisma.cabang.findUnique({ where: { id: session.cabangId } }),
    prisma.komplain.findMany({
      where: { cabangId: session.cabangId },
      include: {
        pelanggan: { select: { nama: true, noTelepon: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const serialized = komplainList.map((k) => ({
    ...k,
    createdAt: k.createdAt.toISOString(),
    batasWaktuRespon: k.batasWaktuRespon.toISOString(),
  }));

  return (
    <StaffCsDashboard
      userNama={session.nama}
      namaCabang={cabang?.namaCabang || 'Cabang'}
      komplainList={serialized}
    />
  );
}