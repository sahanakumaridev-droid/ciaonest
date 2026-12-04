-- AlterTable
ALTER TABLE `users` ADD COLUMN `displayName` VARCHAR(191) NULL,
    ADD COLUMN `notificationPrefs` JSON NULL;
