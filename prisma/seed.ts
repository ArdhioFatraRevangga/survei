import { PrismaClient, RoleName } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import bcrypt from 'bcryptjs';
import 'dotenv/config';

const adapter = new PrismaMariaDb(process.env.DATABASE_URL!);
const prisma = new PrismaClient({ adapter });

async function main() {
  const hashedPassword = await bcrypt.hash('password123', 10);

  // 1. Seed 3 Cabang Lapis Kukus Industries
  const cabangLKB = await prisma.cabang.upsert({
    where: { kodeCabang: 'LKB-01' },
    update: {},
    create: {
      kodeCabang: 'LKB-01',
      namaCabang: 'Lapis Kukus Balitar',
      alamat: 'Blitar, Jawa Timur',
    },
  });

  const cabangLKP = await prisma.cabang.upsert({
    where: { kodeCabang: 'LKP-01' },
    update: {},
    create: {
      kodeCabang: 'LKP-01',
      namaCabang: 'LKI Production',
      alamat: 'Blitar, Jawa Timur',
    },
  });

  const cabangLKM = await prisma.cabang.upsert({
    where: { kodeCabang: 'LKM-01' },
    update: {},
    create: {
      kodeCabang: 'LKM-01',
      namaCabang: 'LKI Merchandise',
      alamat: 'Blitar, Jawa Timur',
    },
  });

  // 2. Seed Akun Super Admin & Admin Masing-Masing Cabang
  await prisma.user.upsert({
    where: { email: 'superadmin@lki.id' },
    update: {},
    create: {
      nama: 'Super Admin Pusat',
      email: 'superadmin@lki.id',
      password: hashedPassword,
      role: RoleName.SUPER_ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { email: 'admin.lkb@lki.id' },
    update: {},
    create: {
      nama: 'Admin Lapis Kukus Balitar',
      email: 'admin.lkb@lki.id',
      password: hashedPassword,
      role: RoleName.ADMIN_CABANG,
      cabangId: cabangLKB.id,
    },
  });

  await prisma.user.upsert({
    where: { email: 'admin.lkp@lki.id' },
    update: {},
    create: {
      nama: 'Admin LKI Production',
      email: 'admin.lkp@lki.id',
      password: hashedPassword,
      role: RoleName.ADMIN_CABANG,
      cabangId: cabangLKP.id,
    },
  });

  await prisma.user.upsert({
    where: { email: 'admin.lkm@lki.id' },
    update: {},
    create: {
      nama: 'Admin LKI Merchandise',
      email: 'admin.lkm@lki.id',
      password: hashedPassword,
      role: RoleName.ADMIN_CABANG,
      cabangId: cabangLKM.id,
    },
  });

  console.log('Seeding 3 cabang, Super Admin, dan 3 Admin Cabang selesai!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });