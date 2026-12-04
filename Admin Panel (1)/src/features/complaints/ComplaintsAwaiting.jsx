import ComplaintsTablePage from './ComplaintsTablePage.jsx';

export default function ComplaintsAwaiting() {
  return (
    <ComplaintsTablePage
      title="Awaiting Response"
      description="Complaints waiting for landlord or party response."
      apiStatus="AWAITING_RESPONSE"
      showStatusColumn={false}
      emptyMessage="No complaints awaiting response."
    />
  );
}
