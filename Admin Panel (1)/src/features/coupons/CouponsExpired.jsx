import CouponsTablePage from './CouponsTablePage.jsx';

export default function CouponsExpired() {
  return (
    <CouponsTablePage
      title="Expired / Disabled"
      description="Coupons that are no longer valid."
      clientScope="inactive"
      showCreate={false}
      emptyMessage="No expired or disabled coupons."
    />
  );
}
