import OpportunityDetailContent from "@/components/dashboard/OpportunityDetailContent";

/**
 * @param {{ params: Promise<{ id: string }> }} props
 */
export default async function OpportunityDetailPage({ params }) {
  const { id } = await params;
  return <OpportunityDetailContent id={id} />;
}
