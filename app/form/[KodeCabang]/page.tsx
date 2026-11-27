import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import PublicBranchForm from '@/components/PublicBranchForm';

export default async function PublicFormPage({
  params,
}: {
  params: Promise<{ KodeCabang: string }>;
}) {
  const { KodeCabang } = await params;

  if (!KodeCabang) {
    notFound();
  }

  const cabang = await prisma.cabang.findUnique({
    where: { kodeCabang: KodeCabang.toUpperCase() },
  });

  if (!cabang) {
    notFound();
  }

  return <PublicBranchForm cabang={cabang} />;
}