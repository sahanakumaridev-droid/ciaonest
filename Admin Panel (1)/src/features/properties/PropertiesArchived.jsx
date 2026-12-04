import PropertiesTablePage from './PropertiesTablePage.jsx';

export default function PropertiesArchived() {
  return (
    <PropertiesTablePage
      title="Archived Listings"
      description="Listings removed from the active catalog."
      apiStatus="ARCHIVED"
      showDelete
      filterIncludeKeys={['type', 'city', 'submittedFrom', 'submittedTo']}
      emptyMessage="No archived listings."
    />
  );
}
