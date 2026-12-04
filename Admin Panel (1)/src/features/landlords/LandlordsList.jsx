import LandlordsTablePage from './LandlordsTablePage.jsx';

export default function LandlordsList() {
  return (
    <LandlordsTablePage
      title="All Landlords"
      description="Browse and manage all registered landlord accounts."
      emptyMessage="No landlords match your search."
    />
  );
}
