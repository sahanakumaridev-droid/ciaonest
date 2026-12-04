/**
 * Inject JSON-LD from admin-managed SEO row.
 *
 * @param {{ structuredData?: object|object[]|null, breadcrumbJson?: object|null }} props
 */
export default function PageSchemaScripts({ structuredData, breadcrumbJson }) {
  const blocks = [structuredData, breadcrumbJson].flat().filter(Boolean);
  if (!blocks.length) return null;

  return (
    <>
      {blocks.map((data, i) => (
        <script
          // eslint-disable-next-line react/no-danger
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
        />
      ))}
    </>
  );
}
