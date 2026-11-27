import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();

  if (body.action === 'SIMULATE_ESCALATION') {
    const updated = await prisma.komplain.update({
      where: { id },
      data: {
        status: 'ESKALASI',
        prioritas: 'KRITIS',
        isEscalated: true,
        catatanEskalasi: `[ESKALASI OTOMATIS] Tiket melewati batas SLA respon pada ${new Date().toLocaleString('id-ID')}.`,
      },
    });
    return NextResponse.json(updated);
  }

  const updated = await prisma.komplain.update({
    where: { id },
    data: {
      status: body.status,
      penanganId: session.userId,
      catatanPenyelesaian: body.catatanPenyelesaian ?? undefined,
    },
  });

  return NextResponse.json(updated);
}