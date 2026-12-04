import JobsTablePage from './JobsTablePage.jsx';

export default function JobsExpired() {
  return (
    <JobsTablePage
      title="Expired Jobs"
      description="Jobs past deadline or marked expired."
      apiStatus="EXPIRED"
      showCreate={false}
      emptyMessage="No expired jobs."
    />
  );
}
