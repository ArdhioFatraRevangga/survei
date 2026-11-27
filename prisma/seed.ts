import { PrismaClient, RoleName } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import bcrypt from 'bcryptjs';
import 'dotenv/config';

const adapter = new PrismaMariaDb(process.env.DATABASE_URL!);
const prisma = new PrismaClient({ adapter });

async function main() {
  const hashedPassword = await bcrypt.hash('password123', 10);

  // 1. Seed 3 Cabang
  const cabangLKB = await prisma.cabang.upsert({
    where: { kodeCabang: 'LKB-01' },
    update: {},
    create: {
      kodeCabang: 'LKB-01',
      namaCabang: 'Lapis Kukus Balitar',
      alamat: 'Blitar, Jawa Timur',
    },
  });

  const cabangMerch = await prisma.cabang.upsert({
    where: { kodeCabang: 'LKM-01' },
    update: {},
    create: {
      kodeCabang: 'LKM-01',
      namaCabang: 'LKI Merchandise',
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

  // 2. Seed 4 Akun Sesuai Role RBAC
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
      nama: 'Admin Cabang LKB',
      email: 'admin.lkb@lki.id',
      password: hashedPassword,
      role: RoleName.ADMIN_CABANG,
      cabangId: cabangLKB.id,
    },
  });

  await prisma.user.upsert({
    where: { email: 'cs.lkb@lki.id' },
    update: {},
    create: {
      nama: 'Staf CS LKB',
      email: 'cs.lkb@lki.id',
      password: hashedPassword,
      role: RoleName.STAF_CS,
      cabangId: cabangLKB.id,
    },
  });

  await prisma.user.upsert({
    where: { email: 'pelanggan@gmail.com' },
    update: {},
    create: {
      nama: 'Budi Santoso',
      email: 'pelanggan@gmail.com',
      password: hashedPassword,
      noTelepon: '081234567890',
      role: RoleName.PELANGGAN,
    },
  });

  console.log('Seeding data cabang dan 4 role RBAC selesai!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });