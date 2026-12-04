-- AlterTable
ALTER TABLE `universities` ADD COLUMN `isFeatured` BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX `universities_isActive_isFeatured_idx` ON `universities`(`isActive`, `isFeatured`);
