import ComplaintsTablePage from './ComplaintsTablePage.jsx';

export default function ComplaintsRejected() {
  return (
    <ComplaintsTablePage
      title="Rejected Complaints"
      description="Complaints dismissed or rejected by admin."
      apiStatus="REJECTED"
      showStatusColumn={false}
      emptyMessage="No rejected complaints."
    />
  );
}
