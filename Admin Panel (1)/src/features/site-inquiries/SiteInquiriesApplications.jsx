import SiteInquiriesTablePage from './SiteInquiriesTablePage.jsx';

export default function SiteInquiriesApplications() {
  return (
    <SiteInquiriesTablePage
      title="Program applications"
      description="Apply modal submissions from the student home page."
      apiType="PROGRAM_APPLICATION"
      showTypeFilter={false}
      emptyMessage="No program applications."
    />
  );
}
