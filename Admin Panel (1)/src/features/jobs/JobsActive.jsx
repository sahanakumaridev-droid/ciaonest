import JobsTablePage from './JobsTablePage.jsx';

export default function JobsActive() {
  return (
    <JobsTablePage
      title="Active Jobs"
      description="Open opportunities students can apply to."
      apiStatus="ACTIVE"
      emptyMessage="No active jobs."
    />
  );
}
