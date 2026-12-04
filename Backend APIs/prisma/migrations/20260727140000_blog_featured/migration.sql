-- Featured flag for blogs

ALTER TABLE `blogs` ADD COLUMN `isFeatured` BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX `blogs_status_isFeatured_idx` ON `blogs`(`status`, `isFeatured`);
