import OpportunitiesTablePage from './OpportunitiesTablePage.jsx';

export default function OpportunitiesActive() {
  return (
    <OpportunitiesTablePage
      title="Active Opportunities"
      description="Live resources visible in the student dashboard."
      apiStatus="ACTIVE"
      showCreate={false}
      emptyMessage="No active opportunities."
    />
  );
}
