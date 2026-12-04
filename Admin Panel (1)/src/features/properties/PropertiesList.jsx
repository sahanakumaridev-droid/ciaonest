import PropertiesTablePage from './PropertiesTablePage.jsx';

export default function PropertiesList() {
  return (
    <PropertiesTablePage
      title="All Listings"
      description="Complete list of all property listings on CiaoNest."
      showApprove
      showFeature
      showArchive
      emptyMessage="No listings match your search."
    />
  );
}
