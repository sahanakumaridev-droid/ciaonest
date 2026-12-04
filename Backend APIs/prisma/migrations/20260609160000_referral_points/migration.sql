-- Referral rewards: PKR balances -> integer points

ALTER TABLE `student_profiles`
  ADD COLUMN `referralPoints` INT NOT NULL DEFAULT 0 AFTER `referralCode`;

UPDATE `student_profiles`
SET `referralPoints` = CAST(`referralBalancePkr` AS UNSIGNED)
WHERE `referralBalancePkr` > 0;

ALTER TABLE `student_profiles` DROP COLUMN `referralBalancePkr`;

ALTER TABLE `referrals`
  ADD COLUMN `creditPoints` INT NOT NULL DEFAULT 0 AFTER `bookingCompleted`;

UPDATE `referrals`
SET `creditPoints` = CAST(`creditPkr` AS UNSIGNED)
WHERE `creditPkr` > 0;

ALTER TABLE `referrals` DROP COLUMN `creditPkr`;
