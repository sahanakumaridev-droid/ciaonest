-- Allow guest job applications (name + email per application)
ALTER TABLE `job_applications`
  ADD COLUMN `applicantName` VARCHAR(191) NULL AFTER `studentId`,
  ADD COLUMN `applicantEmail` VARCHAR(191) NULL AFTER `applicantName`,
  ADD COLUMN `applicantPhone` VARCHAR(30) NULL AFTER `applicantEmail`;

UPDATE `job_applications` AS ja
INNER JOIN `users` AS u ON ja.`studentId` = u.`id`
LEFT JOIN `student_profiles` AS sp ON sp.`userId` = u.`id`
SET
  ja.`applicantEmail` = u.`email`,
  ja.`applicantName` = COALESCE(sp.`fullName`, u.`displayName`, u.`email`),
  ja.`applicantPhone` = sp.`phone`
WHERE ja.`applicantEmail` IS NULL;

ALTER TABLE `job_applications`
  MODIFY `applicantName` VARCHAR(191) NOT NULL,
  MODIFY `applicantEmail` VARCHAR(191) NOT NULL,
  MODIFY `studentId` INT NULL;

ALTER TABLE `job_applications`
  DROP INDEX `job_applications_jobId_studentId_key`;

ALTER TABLE `job_applications`
  ADD UNIQUE INDEX `job_applications_jobId_applicantEmail_key` (`jobId`, `applicantEmail`);

CREATE INDEX `job_applications_studentId_idx` ON `job_applications` (`studentId`);
