import PropertiesTablePage from './PropertiesTablePage.jsx';

export default function PropertiesPending() {
  return (
    <PropertiesTablePage
      title="Pending Approval"
      description="Listings submitted by landlords awaiting admin review and approval."
      apiStatus="PENDING"
      showApprove
      showStatusCol={false}
      filterIncludeKeys={['type', 'city', 'submittedFrom', 'submittedTo']}
      filterKeys={{ type: 'type', city: 'city', submittedFrom: '__dateFrom_submitted', submittedTo: '__dateTo_submitted' }}
      emptyMessage="No pending listings."
    />
  );
}
