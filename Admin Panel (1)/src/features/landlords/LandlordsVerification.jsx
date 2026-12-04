import LandlordsTablePage from './LandlordsTablePage.jsx';

export default function LandlordsVerification() {
  return (
    <LandlordsTablePage
      title="Pending Verification"
      description="Landlords who have submitted documents and are awaiting admin review."
      apiVerificationStatus="PENDING"
      showApprove
      showListingsCol={false}
      joinedLabel="Submitted"
      filterIncludeKeys={['city', 'joinedFrom', 'joinedTo']}
      filterKeys={{ city: 'city' }}
      searchFields={['name', 'email', 'city']}
      emptyMessage="No pending verification requests."
    />
  );
}
