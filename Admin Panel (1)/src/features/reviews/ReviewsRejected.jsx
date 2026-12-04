import ReviewsTablePage from './ReviewsTablePage.jsx';

export default function ReviewsRejected() {
  return (
    <ReviewsTablePage
      title="Rejected Reviews"
      description="Reviews rejected by moderators."
      apiStatus="REJECTED"
      showStatusColumn={false}
      emptyMessage="No rejected reviews."
    />
  );
}
