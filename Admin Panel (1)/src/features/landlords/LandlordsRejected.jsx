import LandlordsTablePage from './LandlordsTablePage.jsx';

export default function LandlordsRejected() {
  return (
    <LandlordsTablePage
      title="Rejected / Suspended"
      description="Landlords whose verification was rejected or whose accounts are suspended."
      clientScope="rejectedOrSuspended"
      filterIncludeKeys={['status', 'city', 'joinedFrom', 'joinedTo']}
      emptyMessage="No rejected or suspended landlords."
    />
  );
}
