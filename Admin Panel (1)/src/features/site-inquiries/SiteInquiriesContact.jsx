import SiteInquiriesTablePage from './SiteInquiriesTablePage.jsx';

export default function SiteInquiriesContact() {
  return (
    <SiteInquiriesTablePage
      title="Contact form"
      description="Messages from the public contact page."
      apiType="CONTACT"
      showTypeFilter={false}
      emptyMessage="No contact submissions."
    />
  );
}
