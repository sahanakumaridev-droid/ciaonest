import LandlordsTablePage from './LandlordsTablePage.jsx';

export default function LandlordsVerified() {
  return (
    <LandlordsTablePage
      title="Verified Landlords"
      description="Landlords who have completed verification and can list properties."
      apiVerificationStatus="APPROVED"
      showBadgeCol
      filterIncludeKeys={['city', 'joinedFrom', 'joinedTo']}
      emptyMessage="No verified landlords."
    />
  );
}
