import ReviewsTablePage from './ReviewsTablePage.jsx';

export default function ReviewsPending() {
  return (
    <ReviewsTablePage
      title="Pending Moderation"
      description="Reviews awaiting admin approval before they appear publicly."
      apiStatus="PENDING"
      showStatusColumn={false}
      emptyMessage="No reviews pending moderation."
    />
  );
}
