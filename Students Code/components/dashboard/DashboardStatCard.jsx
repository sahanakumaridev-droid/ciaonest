import Link from "next/link";

export default function DashboardStatCard({ label, value, href, icon: Icon, accent = "navy" }) {
  const inner = (
    <div
      className={`dashboard-stat ${accent === "crimson" ? "dashboard-stat--crimson" : ""}`}
    >
      {Icon && (
        <div className="dashboard-stat__icon">
          <Icon className="w-4 h-4" />
        </div>
      )}
      <p className="dashboard-stat__value">{value}</p>
      <p className="dashboard-stat__label">{label}</p>
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="block h-full rounded-[14px] cursor-pointer hover:scale-[1.02] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15314a]/30"
      >
        {inner}
      </Link>
    );
  }

  return inner;
}
