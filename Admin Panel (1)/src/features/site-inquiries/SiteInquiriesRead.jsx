import SiteInquiriesTablePage from './SiteInquiriesTablePage.jsx';

export default function SiteInquiriesRead() {
  return (
    <SiteInquiriesTablePage
      title="Read"
      description="Inquiries you have opened or marked as read."
      apiStatus="READ"
      showTypeFilter={false}
      emptyMessage="No read inquiries."
    />
  );
}
