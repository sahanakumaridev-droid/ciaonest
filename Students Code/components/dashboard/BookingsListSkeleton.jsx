export default function BookingsListSkeleton({ count = 3 }) {
  return (
    <ul className="space-y-4" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <li
          key={i}
          className="dashboard-card flex flex-col sm:flex-row gap-4 p-0 overflow-hidden animate-pulse"
        >
          <div className="w-full sm:w-36 h-32 bg-[#15314A]/8 shrink-0" />
          <div className="p-4 sm:p-5 flex-1 space-y-3">
            <div className="h-4 bg-[#15314A]/8 rounded w-3/4" />
            <div className="h-3 bg-[#15314A]/6 rounded w-1/2" />
            <div className="h-3 bg-[#15314A]/6 rounded w-full" />
          </div>
        </li>
      ))}
    </ul>
  );
}
