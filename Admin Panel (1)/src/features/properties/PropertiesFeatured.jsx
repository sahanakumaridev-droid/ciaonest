import PropertiesTablePage from './PropertiesTablePage.jsx';

export default function PropertiesFeatured() {
  return (
    <PropertiesTablePage
      title="Featured Listings"
      description="Highlighted listings on the student home page."
      apiIsFeatured
      showUnfeature
      filterIncludeKeys={['type', 'city']}
      emptyMessage="No featured listings."
    />
  );
}
