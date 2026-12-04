import StudentsTablePage from './StudentsTablePage';

export default function StudentsList() {
  return (
    <StudentsTablePage
      title="All Students"
      description="Browse and manage all registered student accounts."
      emptyMessage="No students match your search."
    />
  );
}
