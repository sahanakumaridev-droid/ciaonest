import PropertiesTablePage from './PropertiesTablePage.jsx';

export default function PropertiesRejected() {
  return (
    <PropertiesTablePage
      title="Rejected Listings"
      description="Listings rejected during moderation."
      apiStatus="REJECTED"
      filterIncludeKeys={['type', 'city', 'submittedFrom', 'submittedTo']}
      emptyMessage="No rejected listings."
    />
  );
}
