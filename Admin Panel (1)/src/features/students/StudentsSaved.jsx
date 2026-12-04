import StudentsTablePage from './StudentsTablePage';

export default function StudentsSaved() {
  return (
    <StudentsTablePage
      title="Saved Properties"
      description="Students who have bookmarked one or more property listings."
      minSaved={1}
      serverPaginate={false}
      emptyMessage="No students with saved properties."
    />
  );
}
