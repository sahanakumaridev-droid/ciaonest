import OpportunitiesTablePage from './OpportunitiesTablePage.jsx';

export default function OpportunitiesDraft() {
  return (
    <OpportunitiesTablePage
      title="Draft Opportunities"
      description="Unpublished opportunities awaiting review."
      apiStatus="DRAFT"
      showCreate={false}
      emptyMessage="No drafts."
    />
  );
}
