-- Reference data: city thumbnails, areas, university branding

ALTER TABLE `cities`
  ADD COLUMN `thumbnailUrl` VARCHAR(512) NULL,
  ADD COLUMN `description` TEXT NULL,
  ADD COLUMN `sortOrder` INT NOT NULL DEFAULT 0,
  ADD COLUMN `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  ADD COLUMN `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3);

ALTER TABLE `universities`
  ADD COLUMN `cityId` INT NULL,
  ADD COLUMN `logoUrl` VARCHAR(512) NULL,
  ADD COLUMN `thumbnailUrl` VARCHAR(512) NULL,
  ADD COLUMN `accentColor` VARCHAR(7) NULL,
  ADD COLUMN `accentColorAuto` BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN `sortOrder` INT NOT NULL DEFAULT 0,
  ADD COLUMN `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3);

UPDATE `universities` u
INNER JOIN `cities` c ON c.name = u.city
SET u.cityId = c.id;

ALTER TABLE `universities`
  DROP COLUMN `city`,
  ADD INDEX `universities_cityId_idx`(`cityId`),
  ADD CONSTRAINT `universities_cityId_fkey` FOREIGN KEY (`cityId`) REFERENCES `cities`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE `areas` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `cityId` INTEGER NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `slug` VARCHAR(191) NOT NULL,
  `thumbnailUrl` VARCHAR(512) NULL,
  `description` TEXT NULL,
  `isActive` BOOLEAN NOT NULL DEFAULT true,
  `sortOrder` INTEGER NOT NULL DEFAULT 0,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE INDEX `areas_cityId_slug_key`(`cityId`, `slug`),
  INDEX `areas_cityId_isActive_idx`(`cityId`, `isActive`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `areas` ADD CONSTRAINT `areas_cityId_fkey` FOREIGN KEY (`cityId`) REFERENCES `cities`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE `area_universities` (
  `areaId` INTEGER NOT NULL,
  `universityId` INTEGER NOT NULL,
  PRIMARY KEY (`areaId`, `universityId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `area_universities` ADD CONSTRAINT `area_universities_areaId_fkey` FOREIGN KEY (`areaId`) REFERENCES `areas`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `area_universities` ADD CONSTRAINT `area_universities_universityId_fkey` FOREIGN KEY (`universityId`) REFERENCES `universities`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
