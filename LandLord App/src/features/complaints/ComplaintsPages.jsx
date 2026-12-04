import ComplaintsTablePage from './ComplaintsTablePage';

export function ComplaintsList() {
  return (
    <ComplaintsTablePage
      title="All Complaints"
      description="Complaints filed against your listings or account."
      tab="all"
      emptyMessage="No complaints."
    />
  );
}

export function ComplaintsAwaiting() {
  return (
    <ComplaintsTablePage
      title="Awaiting Response"
      description="Complaints that need your response."
      tab="awaiting"
      emptyMessage="No complaints awaiting response."
    />
  );
}

export function ComplaintsUnderReview() {
  return (
    <ComplaintsTablePage
      title="Under Review"
      description="Complaints being reviewed by CiaoNest admin."
      tab="underReview"
      statusFilter="UNDER_REVIEW"
      emptyMessage="None under review."
    />
  );
}

export function ComplaintsResolved() {
  return (
    <ComplaintsTablePage
      title="Resolved"
      description="Closed complaints."
      tab="resolved"
      statusFilter="RESOLVED"
      emptyMessage="No resolved complaints."
    />
  );
}

export default ComplaintsList;
