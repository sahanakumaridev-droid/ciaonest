/**
 * Public origin for the student site (no trailing slash).
 * Production must set NEXT_PUBLIC_SITE_URL=https://ciaonest.com.
 */
export function getSiteUrl() {
  return (
    process.env.NEXT_PUBLIC_SITE_URL
    ?? process.env.STUDENT_APP_URL
    ?? 'https://ciaonest.com'
  ).replace(/\/$/, '');
}

export default getSiteUrl;
