import PropertiesTablePage from './PropertiesTablePage.jsx';

export default function PropertiesReported() {
  return (
    <PropertiesTablePage
      title="Reported Listings"
      description="Listings marked reported after 3 admin-verified student reports."
      apiStatus="REPORTED"
      showDismissReport
      showArchive
      showDelete
      showReportCols
      showBedroomsCol={false}
      showStatusCol={false}
      searchFields={['title', 'landlord', 'city', 'reportReason']}
      emptyMessage="No reported listings."
    />
  );
}
