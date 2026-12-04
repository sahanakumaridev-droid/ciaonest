-- AlterTable
ALTER TABLE `properties` ADD COLUMN `reportCount` INTEGER NOT NULL DEFAULT 0;
ALTER TABLE `properties` ADD COLUMN `pendingReports` JSON NOT NULL DEFAULT ('[]');
