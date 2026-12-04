import ListingsTablePage from './ListingsTablePage';

export function ListingsList() {
  return (
    <ListingsTablePage
      title="All Listings"
      description="Manage all your property listings on CiaoNest."
    />
  );
}

export function ListingsDraft() {
  return (
    <ListingsTablePage
      title="Draft Listings"
      description="Listings saved as drafts — submit when ready for review."
      statusFilter="DRAFT"
      lockStatusFilter
      emptyMessage="No draft listings."
    />
  );
}

export function ListingsPending() {
  return (
    <ListingsTablePage
      title="Pending Approval"
      description="Listings awaiting CiaoNest admin review."
      statusFilter="PENDING"
      lockStatusFilter
      emptyMessage="No listings pending approval."
    />
  );
}

export function ListingsActive() {
  return (
    <ListingsTablePage
      title="Active Listings"
      description="Live listings visible to students on CiaoNest."
      statusFilter="ACTIVE"
      lockStatusFilter
      emptyMessage="No active listings."
      showAdd={false}
    />
  );
}

export function ListingsRejected() {
  return (
    <ListingsTablePage
      title="Rejected Listings"
      description="Listings rejected by admin — edit and resubmit."
      statusFilter="REJECTED"
      lockStatusFilter
      emptyMessage="No rejected listings."
    />
  );
}

export function ListingsArchived() {
  return (
    <ListingsTablePage
      title="Archived Listings"
      description="Listings you have archived or delisted."
      statusFilter="ARCHIVED"
      lockStatusFilter
      emptyMessage="No archived listings."
      showAdd={false}
    />
  );
}

export default ListingsList;
