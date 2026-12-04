-- Multi-university support for properties
CREATE TABLE `property_universities` (
    `propertyId` INTEGER NOT NULL,
    `universityId` INTEGER NOT NULL,

    PRIMARY KEY (`propertyId`, `universityId`),
    INDEX `property_universities_universityId_idx`(`universityId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `property_universities`
  ADD CONSTRAINT `property_universities_propertyId_fkey`
  FOREIGN KEY (`propertyId`) REFERENCES `properties`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `property_universities`
  ADD CONSTRAINT `property_universities_universityId_fkey`
  FOREIGN KEY (`universityId`) REFERENCES `universities`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Backfill from legacy single universityId
INSERT INTO `property_universities` (`propertyId`, `universityId`)
SELECT `id`, `universityId`
FROM `properties`
WHERE `universityId` IS NOT NULL;
