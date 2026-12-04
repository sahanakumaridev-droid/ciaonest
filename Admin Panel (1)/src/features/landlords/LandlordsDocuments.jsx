import LandlordsTablePage from './LandlordsTablePage.jsx';

export default function LandlordsDocuments() {
  return (
    <LandlordsTablePage
      title="CNIC Documents"
      description="Review CNIC front/back and property ownership proofs submitted by landlords."
      clientScope="hasDocuments"
      showApprove
      showDocumentCols
      showListingsCol={false}
      showStatusCol={false}
      joinedLabel="Submitted"
      searchFields={['name', 'email']}
      emptyMessage="No documents to review."
    />
  );
}
