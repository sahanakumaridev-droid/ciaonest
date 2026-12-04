import BlogsTablePage from './BlogsTablePage.jsx';

export default function BlogsActive() {
  return (
    <BlogsTablePage
      title="Active Blog Posts"
      description="Published posts visible on the public blog."
      apiStatus="ACTIVE"
      showCreate={false}
      emptyMessage="No published posts."
    />
  );
}
