import ComplaintsTablePage from './ComplaintsTablePage.jsx';

export default function ComplaintsResolved() {
  return (
    <ComplaintsTablePage
      title="Resolved Complaints"
      description="Successfully closed complaints."
      apiStatus="RESOLVED"
      showStatusColumn={false}
      emptyMessage="No resolved complaints."
    />
  );
}
