-- Unique phones for reliable email/phone login lookup (NULLs remain allowed).
CREATE UNIQUE INDEX `student_profiles_phone_key` ON `student_profiles`(`phone`);
CREATE UNIQUE INDEX `landlord_profiles_phone_key` ON `landlord_profiles`(`phone`);
