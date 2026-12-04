import BlogsTablePage from './BlogsTablePage.jsx';

export default function BlogsDraft() {
  return (
    <BlogsTablePage
      title="Draft Blog Posts"
      description="Unpublished posts awaiting review."
      apiStatus="DRAFT"
      showCreate={false}
      emptyMessage="No drafts."
    />
  );
}
