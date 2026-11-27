-- CreateTable
CREATE TABLE `cabang` (
    `id` VARCHAR(191) NOT NULL,
    `kodeCabang` VARCHAR(191) NOT NULL,
    `namaCabang` VARCHAR(191) NOT NULL,
    `alamat` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `cabang_kodeCabang_key`(`kodeCabang`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `users` (
    `id` VARCHAR(191) NOT NULL,
    `nama` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `noTelepon` VARCHAR(191) NULL,
    `role` ENUM('SUPER_ADMIN', 'ADMIN_CABANG', 'STAF_CS', 'PELANGGAN') NOT NULL DEFAULT 'PELANGGAN',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `cabangId` VARCHAR(191) NULL,

    UNIQUE INDEX `users_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `komplain` (
    `id` VARCHAR(191) NOT NULL,
    `nomorTiket` VARCHAR(191) NOT NULL,
    `judul` VARCHAR(191) NOT NULL,
    `deskripsi` TEXT NOT NULL,
    `kategori` VARCHAR(191) NOT NULL,
    `buktiFoto` VARCHAR(191) NULL,
    `status` ENUM('BARU', 'DIPROSES', 'ESKALASI', 'SELESAI', 'DITOLAK') NOT NULL DEFAULT 'BARU',
    `prioritas` ENUM('RENDAH', 'SEDANG', 'TINGGI', 'KRITIS') NOT NULL DEFAULT 'SEDANG',
    `batasWaktuRespon` DATETIME(3) NOT NULL,
    `isEscalated` BOOLEAN NOT NULL DEFAULT false,
    `catatanEskalasi` TEXT NULL,
    `sentimen` ENUM('POSITIF', 'NETRAL', 'NEGATIF') NULL,
    `skorSentimen` DOUBLE NULL,
    `catatanPenyelesaian` TEXT NULL,
    `buktiSelesai` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `cabangId` VARCHAR(191) NOT NULL,
    `pelangganId` VARCHAR(191) NOT NULL,
    `petugasId` VARCHAR(191) NULL,

    UNIQUE INDEX `komplain_nomorTiket_key`(`nomorTiket`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `survei_kepuasan` (
    `id` VARCHAR(191) NOT NULL,
    `skorPelayanan` INTEGER NOT NULL,
    `skorKecepatan` INTEGER NOT NULL,
    `skorSolusi` INTEGER NOT NULL,
    `skorKeseluruhan` INTEGER NOT NULL,
    `ulasan` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `cabangId` VARCHAR(191) NOT NULL,
    `pelangganId` VARCHAR(191) NOT NULL,
    `komplainId` VARCHAR(191) NULL,

    UNIQUE INDEX `survei_kepuasan_komplainId_key`(`komplainId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `users` ADD CONSTRAINT `users_cabangId_fkey` FOREIGN KEY (`cabangId`) REFERENCES `cabang`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `komplain` ADD CONSTRAINT `komplain_cabangId_fkey` FOREIGN KEY (`cabangId`) REFERENCES `cabang`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `komplain` ADD CONSTRAINT `komplain_pelangganId_fkey` FOREIGN KEY (`pelangganId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `komplain` ADD CONSTRAINT `komplain_petugasId_fkey` FOREIGN KEY (`petugasId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `survei_kepuasan` ADD CONSTRAINT `survei_kepuasan_cabangId_fkey` FOREIGN KEY (`cabangId`) REFERENCES `cabang`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `survei_kepuasan` ADD CONSTRAINT `survei_kepuasan_pelangganId_fkey` FOREIGN KEY (`pelangganId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `survei_kepuasan` ADD CONSTRAINT `survei_kepuasan_komplainId_fkey` FOREIGN KEY (`komplainId`) REFERENCES `komplain`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
