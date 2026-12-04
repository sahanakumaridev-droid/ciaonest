-- Allow phone-only landlord accounts (email optional).
-- MySQL UNIQUE allows multiple NULLs, so phone-only users can coexist.
ALTER TABLE `users` MODIFY `email` VARCHAR(191) NULL;
