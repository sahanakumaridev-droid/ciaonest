import ReviewsTablePage from './ReviewsTablePage.jsx';

export default function ReviewsFlagged() {
  return (
    <ReviewsTablePage
      title="Flagged Reviews"
      description="Reviews marked for additional review or policy concerns."
      apiFlagged
      emptyMessage="No flagged reviews."
    />
  );
}
