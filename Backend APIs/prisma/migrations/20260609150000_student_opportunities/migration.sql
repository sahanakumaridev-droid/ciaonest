-- Student opportunities (curated resources for dashboard)

CREATE TABLE `student_opportunities` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(255) NOT NULL,
    `category` ENUM('FREE_COURSE', 'INTERNSHIP', 'STUDY_NOTES', 'SCHOLARSHIP', 'WORKSHOP', 'TOOL', 'GENERAL') NOT NULL,
    `summary` VARCHAR(500) NOT NULL,
    `description` TEXT NOT NULL,
    `provider` VARCHAR(191) NULL,
    `externalUrl` VARCHAR(512) NULL,
    `attachmentUrl` VARCHAR(512) NULL,
    `coverImageUrl` VARCHAR(512) NULL,
    `tags` JSON NULL,
    `status` ENUM('DRAFT', 'ACTIVE', 'EXPIRED', 'ARCHIVED') NOT NULL DEFAULT 'DRAFT',
    `isPinned` BOOLEAN NOT NULL DEFAULT false,
    `startsAt` DATETIME(3) NULL,
    `expiresAt` DATETIME(3) NULL,
    `universityId` INTEGER NULL,
    `city` VARCHAR(100) NULL,
    `viewCount` INTEGER NOT NULL DEFAULT 0,
    `clickCount` INTEGER NOT NULL DEFAULT 0,
    `downloadCount` INTEGER NOT NULL DEFAULT 0,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `createdById` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `student_opportunities_status_isPinned_expiresAt_idx`(`status`, `isPinned`, `expiresAt`),
    INDEX `student_opportunities_category_status_idx`(`category`, `status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `saved_opportunities` (
    `studentId` INTEGER NOT NULL,
    `opportunityId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`studentId`, `opportunityId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `opportunity_submissions` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `studentId` INTEGER NOT NULL,
    `title` VARCHAR(255) NOT NULL,
    `category` ENUM('FREE_COURSE', 'INTERNSHIP', 'STUDY_NOTES', 'SCHOLARSHIP', 'WORKSHOP', 'TOOL', 'GENERAL') NOT NULL,
    `summary` VARCHAR(500) NOT NULL,
    `description` TEXT NOT NULL,
    `externalUrl` VARCHAR(512) NULL,
    `status` ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `adminNote` TEXT NULL,
    `opportunityId` INTEGER NULL,
    `reviewedById` INTEGER NULL,
    `reviewedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `opportunity_submissions_status_createdAt_idx`(`status`, `createdAt`),
    INDEX `opportunity_submissions_studentId_idx`(`studentId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `student_opportunities` ADD CONSTRAINT `student_opportunities_universityId_fkey` FOREIGN KEY (`universityId`) REFERENCES `universities`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `saved_opportunities` ADD CONSTRAINT `saved_opportunities_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `saved_opportunities` ADD CONSTRAINT `saved_opportunities_opportunityId_fkey` FOREIGN KEY (`opportunityId`) REFERENCES `student_opportunities`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `opportunity_submissions` ADD CONSTRAINT `opportunity_submissions_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `opportunity_submissions` ADD CONSTRAINT `opportunity_submissions_opportunityId_fkey` FOREIGN KEY (`opportunityId`) REFERENCES `student_opportunities`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
