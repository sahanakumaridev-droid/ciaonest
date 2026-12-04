import PropertiesTablePage from './PropertiesTablePage.jsx';

export default function PropertiesActive() {
  return (
    <PropertiesTablePage
      title="Active Listings"
      description="Approved listings currently visible to students."
      apiStatus="ACTIVE"
      showFeature
      showArchive
      filterIncludeKeys={['type', 'city', 'submittedFrom', 'submittedTo']}
      emptyMessage="No active listings."
    />
  );
}
