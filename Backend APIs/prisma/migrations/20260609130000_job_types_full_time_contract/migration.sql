-- Add Full Time and Contract-based job types

ALTER TABLE `jobs` MODIFY `jobType` ENUM(
  'INTERNSHIP',
  'PART_TIME',
  'FULL_TIME',
  'CONTRACT_BASE',
  'SCHOLARSHIP',
  'CAMPUS_JOB'
) NOT NULL;
