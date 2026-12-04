import SiteInquiriesTablePage from './SiteInquiriesTablePage.jsx';

export default function SiteInquiriesNew() {
  return (
    <SiteInquiriesTablePage
      title="New inquiries"
      description="Unread submissions — opening a row marks it as read."
      apiStatus="NEW"
      showTypeFilter={false}
      emptyMessage="No new inquiries."
    />
  );
}
