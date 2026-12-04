import CouponsTablePage from './CouponsTablePage.jsx';

export default function CouponsActive() {
  return (
    <CouponsTablePage
      title="Active Coupons"
      description="Coupons students can redeem right now."
      apiStatus="ACTIVE"
      emptyMessage="No active coupons."
    />
  );
}
