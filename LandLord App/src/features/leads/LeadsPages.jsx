import LeadsTablePage from './LeadsTablePage';

export function LeadsList() {
  return (
    <LeadsTablePage
      title="All Engagement"
      description="Student views, saves, messages, and other listing interactions."
      emptyMessage="No engagement yet."
    />
  );
}

export function LeadsNew() {
  return (
    <LeadsTablePage
      title="New Engagement"
      description="Recent interactions you have not followed up on."
      statusFilter="NEW"
      lockStatusFilter
      emptyMessage="No new engagement."
    />
  );
}

export function LeadsContacted() {
  return (
    <LeadsTablePage
      title="Contacted"
      description="Engagement you have already responded to."
      statusFilter="CONTACTED"
      lockStatusFilter
      emptyMessage="No contacted engagement."
    />
  );
}

export function LeadsClosed() {
  return (
    <LeadsTablePage
      title="Closed"
      description="Completed or inactive engagement."
      statusFilter="CLOSED"
      lockStatusFilter
      emptyMessage="No closed engagement."
    />
  );
}

export default LeadsList;
