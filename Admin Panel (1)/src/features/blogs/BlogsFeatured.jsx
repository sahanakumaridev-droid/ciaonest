import BlogsTablePage from './BlogsTablePage.jsx';

export default function BlogsFeatured() {
  return (
    <BlogsTablePage
      title="Featured Blog Posts"
      description="Posts highlighted on the public blog homepage."
      apiFeatured
      showCreate={false}
      emptyMessage="No featured posts."
    />
  );
}
