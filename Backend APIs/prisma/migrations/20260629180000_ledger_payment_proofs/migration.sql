-- Landlord ledger payment proof submissions

CREATE TABLE `landlord_ledger_payment_proofs` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `ledgerId` INTEGER NOT NULL,
    `landlordId` INTEGER NOT NULL,
    `periodDueDate` DATE NOT NULL,
    `proofUrl` VARCHAR(512) NOT NULL,
    `fileName` VARCHAR(191) NULL,
    `status` ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `submittedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `reviewedAt` DATETIME(3) NULL,
    `reviewedById` INTEGER NULL,
    `reviewNotes` TEXT NULL,

    INDEX `landlord_ledger_payment_proofs_ledgerId_periodDueDate_idx`(`ledgerId`, `periodDueDate`),
    INDEX `landlord_ledger_payment_proofs_landlordId_status_idx`(`landlordId`, `status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `landlord_ledger_payment_proofs` ADD CONSTRAINT `landlord_ledger_payment_proofs_ledgerId_fkey` FOREIGN KEY (`ledgerId`) REFERENCES `landlord_ledgers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `landlord_ledger_payment_proofs` ADD CONSTRAINT `landlord_ledger_payment_proofs_landlordId_fkey` FOREIGN KEY (`landlordId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `landlord_ledger_payment_proofs` ADD CONSTRAINT `landlord_ledger_payment_proofs_reviewedById_fkey` FOREIGN KEY (`reviewedById`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
