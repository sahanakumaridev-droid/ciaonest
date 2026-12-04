-- AlterTable
ALTER TABLE `areas` ADD COLUMN `isFeatured` BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX `areas_isActive_isFeatured_idx` ON `areas`(`isActive`, `isFeatured`);
