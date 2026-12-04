-- Landlord ledger: platform billing per verified landlord

CREATE TABLE `landlord_ledgers` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `landlordId` INTEGER NOT NULL,
    `agreedAmount` DECIMAL(12, 2) NOT NULL,
    `nextDueDate` DATE NOT NULL,
    `lastPaidAt` DATETIME(3) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `notes` TEXT NULL,
    `createdById` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `landlord_ledgers_landlordId_key`(`landlordId`),
    INDEX `landlord_ledgers_nextDueDate_isActive_idx`(`nextDueDate`, `isActive`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `landlord_ledger_payments` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `ledgerId` INTEGER NOT NULL,
    `amount` DECIMAL(12, 2) NOT NULL,
    `paidAt` DATETIME(3) NOT NULL,
    `periodDueDate` DATE NOT NULL,
    `recordedById` INTEGER NOT NULL,
    `notes` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `landlord_ledger_payments_ledgerId_paidAt_idx`(`ledgerId`, `paidAt`),
    INDEX `landlord_ledger_payments_periodDueDate_idx`(`periodDueDate`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `landlord_ledger_reminders` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `ledgerId` INTEGER NOT NULL,
    `dueDate` DATE NOT NULL,
    `sentAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `landlord_ledger_reminders_ledgerId_dueDate_key`(`ledgerId`, `dueDate`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `landlord_ledgers` ADD CONSTRAINT `landlord_ledgers_landlordId_fkey` FOREIGN KEY (`landlordId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `landlord_ledgers` ADD CONSTRAINT `landlord_ledgers_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `landlord_ledger_payments` ADD CONSTRAINT `landlord_ledger_payments_ledgerId_fkey` FOREIGN KEY (`ledgerId`) REFERENCES `landlord_ledgers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `landlord_ledger_payments` ADD CONSTRAINT `landlord_ledger_payments_recordedById_fkey` FOREIGN KEY (`recordedById`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `landlord_ledger_reminders` ADD CONSTRAINT `landlord_ledger_reminders_ledgerId_fkey` FOREIGN KEY (`ledgerId`) REFERENCES `landlord_ledgers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
