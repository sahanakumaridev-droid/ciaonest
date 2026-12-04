import ReviewsTablePage from './ReviewsTablePage';

export function ReviewsList() {
  return (
    <ReviewsTablePage
      title="All Reviews"
      description="Student reviews on your properties."
      filterMode="all"
      emptyMessage="No reviews yet."
    />
  );
}

export function ReviewsUnanswered() {
  return (
    <ReviewsTablePage
      title="Needs Reply"
      description="Approved reviews waiting for your public response."
      filterMode="unanswered"
      apiStatus="APPROVED"
      emptyMessage="All approved reviews have been replied to."
    />
  );
}

export function ReviewsReplied() {
  return (
    <ReviewsTablePage
      title="Replied"
      description="Reviews you have responded to publicly."
      filterMode="replied"
      emptyMessage="No replied reviews yet."
    />
  );
}

export default ReviewsList;
