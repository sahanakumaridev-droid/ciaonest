import SiteInquiriesTablePage from './SiteInquiriesTablePage.jsx';

export default function SiteInquiriesArchived() {
  return (
    <SiteInquiriesTablePage
      title="Archived"
      description="Closed inquiries kept for reference."
      apiStatus="ARCHIVED"
      showTypeFilter={false}
      emptyMessage="No archived inquiries."
    />
  );
}
