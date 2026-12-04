import ReviewsTablePage from './ReviewsTablePage.jsx';

export default function ReviewsApproved() {
  return (
    <ReviewsTablePage
      title="Approved Reviews"
      description="Published reviews visible on property pages."
      apiStatus="APPROVED"
      showStatusColumn={false}
      emptyMessage="No approved reviews."
    />
  );
}
