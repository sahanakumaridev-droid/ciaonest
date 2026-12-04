import ComplaintsTablePage from './ComplaintsTablePage.jsx';

export default function ComplaintsPending() {
  return (
    <ComplaintsTablePage
      title="Pending Complaints"
      description="Newly submitted complaints awaiting initial review."
      apiStatus="PENDING"
      showStatusColumn={false}
      emptyMessage="No pending complaints."
    />
  );
}
