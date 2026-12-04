import ComplaintsTablePage from './ComplaintsTablePage.jsx';

export default function ComplaintsUnderReview() {
  return (
    <ComplaintsTablePage
      title="Under Review"
      description="Complaints actively being investigated by admin."
      apiStatus="UNDER_REVIEW"
      showStatusColumn={false}
      emptyMessage="No complaints under review."
    />
  );
}
