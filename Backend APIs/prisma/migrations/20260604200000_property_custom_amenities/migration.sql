-- Fix invalid customAmenities (empty string breaks MySQL JSON CHECK on any property UPDATE).
-- Column may already exist from prisma db push; skip ALTER if it fails, run UPDATE only.
UPDATE `properties`
SET `customAmenities` = JSON_ARRAY()
WHERE `customAmenities` IS NULL
   OR CAST(`customAmenities` AS CHAR) = ''
   OR JSON_VALID(`customAmenities`) = 0;
