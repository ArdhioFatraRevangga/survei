import { prisma } from '@/lib/prisma';
import { PrioritasKomplain } from '@prisma/client';

// Aturan batas waktu respon (dalam jam) berdasarkan prioritas
export function calculateSlaDeadline(prioritas: PrioritasKomplain): Date {
  const now = new Date();
  const hoursMap: Record<PrioritasKomplain, number> = {
    KRITIS: 1,
    TINGGI: 3,
    SEDANG: 12,
    RENDAH: 24,
  };
  now.setHours(now.getHours() + hoursMap[prioritas]);
  return now;
}

// Mengecek seluruh tiket aktif yang melewati SLA dan otomatis mengeskalasi
export async function runAutoEscalation() {
  const now = new Date();

  const overdueTickets = await prisma.komplain.findMany({
    where: {
      status: { in: ['BARU', 'DIPROSES'] },
      isEscalated: false,
      batasWaktuRespon: { lt: now },
    },
  });

  if (overdueTickets.length === 0) return 0;

  for (const ticket of overdueTickets) {
    await prisma.komplain.update({
      where: { id: ticket.id },
      data: {
        status: 'ESKALASI',
        prioritas: 'KRITIS',
        isEscalated: true,
        catatanEskalasi: `[AUTO-ESKALASI ${now.toLocaleString('id-ID')}] Tiket melewati batas SLA respon dan otomatis dinaikkan ke Admin Cabang & Super Admin.`,
      },
    });
  }

  return overdueTickets.length;
}