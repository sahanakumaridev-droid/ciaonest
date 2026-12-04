import StudentsTablePage from './StudentsTablePage';

export default function StudentsPending() {
  return (
    <StudentsTablePage
      title="Pending Accounts"
      description="Student accounts awaiting activation or review."
      apiStatus="PENDING"
      filterIncludeKeys={['city']}
      emptyMessage="No pending student accounts."
    />
  );
}
