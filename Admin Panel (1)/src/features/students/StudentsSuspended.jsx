import StudentsTablePage from './StudentsTablePage';

export default function StudentsSuspended() {
  return (
    <StudentsTablePage
      title="Suspended Students"
      description="Student accounts suspended by an administrator."
      apiStatus="SUSPENDED"
      showEngagementCols={false}
      filters={[]}
      emptyMessage="No suspended students."
    />
  );
}
