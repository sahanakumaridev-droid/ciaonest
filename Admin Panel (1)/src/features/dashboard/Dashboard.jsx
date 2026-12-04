import { Link } from 'react-router-dom';
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, Legend,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import {
  Users, Building2, Home, Clock, AlertCircle, TrendingUp, Star, Briefcase,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAdminDashboard } from '../../hooks/queries/useAdminDashboard';
import DashboardSkeleton from '../../components/ui/DashboardSkeleton';

const ICONS = {
  users: Users,
  building: Building2,
  home: Home,
  clock: Clock,
  alert: AlertCircle,
  trending: TrendingUp,
  star: Star,
  briefcase: Briefcase,
};

const STAT_HREFS = {
  students: '/students',
  landlords: '/landlords',
  activeListings: '/properties/active',
  pendingListings: '/properties/pending',
  complaints: '/complaints/pending',
  leads: '/students/inquiries',
  reviews: '/properties/reviews',
  jobs: '/jobs',
};

function StatCard({ label, value, change, up, iconKey, to }) {
  const Icon = ICONS[iconKey] ?? Users;
  const card = (
    <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden h-full transition-colors group-hover:border-theme-500/30">
      <div className="h-[3px] bg-navy-500" />
      <div className="p-5 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)] mb-2">{label}</p>
          <p className="text-2xl sm:text-3xl font-black text-[var(--foreground)]">{value}</p>
          <p className={cn('text-xs font-semibold mt-1', up ? 'text-emerald-500' : 'text-amber-600')}>
            {change}
          </p>
        </div>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 bg-navy-500/15 group-hover:bg-theme-500/15 transition-colors">
          <Icon className="w-5 h-5 text-navy-500 group-hover:text-theme-500 transition-colors" />
        </div>
      </div>
    </div>
  );

  if (!to) return card;

  return (
    <Link
      to={to}
      className="block rounded-xl group hover:scale-[1.02] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-500/40"
    >
      {card}
    </Link>
  );
}

function ChartCard({ title, children, empty }) {
  return (
    <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
      <div className="h-[3px] bg-theme-500" />
      <div className="px-5 pt-4 pb-5">
        <h3 className="text-sm font-bold text-[var(--foreground)] mb-4">{title}</h3>
        {empty ? (
          <p className="text-sm text-[var(--muted-foreground)] py-12 text-center">{empty}</p>
        ) : (
          children
        )}
      </div>
    </div>
  );
}

const statusBadge = (s) => {
  const map = {
    Active: 'bg-emerald-500/10 text-emerald-600',
    Pending: 'bg-amber-500/10 text-amber-600',
    Resolved: 'bg-blue-500/10 text-blue-600',
    'Under Review': 'bg-violet-500/10 text-violet-600',
    Awaiting: 'bg-orange-500/10 text-orange-600',
    Rejected: 'bg-destructive/10 text-destructive',
    Suspended: 'bg-destructive/10 text-destructive',
  };
  return cn('px-2 py-0.5 rounded-full text-[10px] font-bold', map[s] || 'bg-[var(--muted)] text-[var(--muted-foreground)]');
};

const TOOLTIP_STYLE = {
  contentStyle: {
    background: 'var(--card)',
    border: '1px solid var(--border)',
    borderRadius: '8px',
    fontSize: '12px',
    color: 'var(--foreground)',
  },
  itemStyle: { color: 'var(--foreground)' },
};

const QUICK_LINKS = [
  { to: '/properties/pending', label: 'Review listings' },
  { to: '/landlords/verification', label: 'Verify landlords' },
  { to: '/complaints/pending', label: 'Open complaints' },
  { to: '/messages', label: 'View messages' },
];

export default function Dashboard() {
  const { data, isLoading, isError, error, refetch, isFetching } = useAdminDashboard();

  if (isLoading) return <DashboardSkeleton />;

  if (isError || !data) {
    return (
      <div className="animate-fade-in space-y-4 text-center py-16">
        <p className="text-destructive font-semibold">{error?.message ?? 'Failed to load dashboard'}</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="px-4 py-2 bg-theme-500 text-white text-sm font-bold rounded-lg"
        >
          Retry
        </button>
      </div>
    );
  }

  const {
    stats,
    listingStatusData,
    complaintsData,
    engagementData,
    recentStudents,
    recentComplaints,
    registrationSeriesData,
  } = data;

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-[var(--foreground)]">Dashboard</h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-0.5">
            CiaoNest Pakistan — live platform overview
            {isFetching && !isLoading ? ' · Updating…' : ''}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {QUICK_LINKS.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className="px-3 py-1.5 text-xs font-bold rounded-lg border border-[var(--border)] hover:border-theme-500/40 hover:text-theme-500 transition-colors"
            >
              {label}
            </Link>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {stats.map(({ key, ...stat }) => (
          <StatCard key={key} to={STAT_HREFS[key]} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
        <ChartCard
          title="Registrations Over Time"
          empty={
            registrationSeriesData.length === 0
              ? 'No signups in the last 30 days.'
              : undefined
          }
        >
          {registrationSeriesData.length > 0 && (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={registrationSeriesData} margin={{ top: 4, right: 8, left: -8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
                  width={28}
                />
                <Tooltip {...TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="students" name="Students" stroke="#3b82f6" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="landlords" name="Landlords" stroke="#10b981" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard
          title="Listing Status Breakdown"
          empty={listingStatusData.length === 0 ? 'No listings in the system yet.' : undefined}
        >
          {listingStatusData.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
              <ResponsiveContainer width="100%" height={180} className="sm:w-[50%] sm:flex-shrink-0">
                <PieChart>
                  <Pie
                    data={listingStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {listingStatusData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip {...TOOLTIP_STYLE} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 w-full space-y-2.5">
                {listingStatusData.map(({ name, value, color }) => (
                  <div key={name} className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: color }} />
                      <span className="text-xs text-[var(--muted-foreground)]">{name}</span>
                    </div>
                    <span className="text-xs font-bold text-[var(--foreground)]">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
        <ChartCard
          title="Complaints by Status"
          empty={complaintsData.length === 0 ? 'No complaints filed yet.' : undefined}
        >
          {complaintsData.length > 0 && (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={complaintsData} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} stroke="var(--border)" />
                <YAxis type="category" dataKey="status" tick={{ fontSize: 11 }} stroke="var(--border)" width={95} />
                <Tooltip {...TOOLTIP_STYLE} />
                <Bar dataKey="count" name="Complaints" fill="#A51C30" radius={[0, 4, 4, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Engagement Snapshot">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={engagementData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} stroke="var(--border)" />
              <YAxis tick={{ fontSize: 11 }} stroke="var(--border)" allowDecimals={false} />
              <Tooltip {...TOOLTIP_STYLE} />
              <Bar dataKey="count" name="Count" fill="#15314A" radius={[4, 4, 0, 0]} barSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
          <div className="h-[3px] bg-blue-500" />
          <div className="px-5 pt-4 pb-2">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-[var(--foreground)]">Recent Student Registrations</h3>
              <Link to="/students" className="text-[10px] font-bold text-theme-500 hover:underline">View all</Link>
            </div>
            {recentStudents.length === 0 ? (
              <p className="text-sm text-[var(--muted-foreground)] py-6 text-center">No students yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[360px]">
                  <thead>
                    <tr className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)] border-b border-[var(--border)]">
                      <th className="text-left pb-2">Name</th>
                      <th className="text-left pb-2 hidden sm:table-cell">University</th>
                      <th className="text-left pb-2">Status</th>
                      <th className="text-right pb-2">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {recentStudents.map((s) => (
                      <tr key={s.id}>
                        <td className="py-2.5 text-xs font-medium text-[var(--foreground)]">{s.name}</td>
                        <td className="py-2.5 text-xs text-[var(--muted-foreground)] hidden sm:table-cell">{s.university}</td>
                        <td className="py-2.5"><span className={statusBadge(s.status)}>{s.status}</span></td>
                        <td className="py-2.5 text-xs text-[var(--muted-foreground)] text-right">{s.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
          <div className="h-[3px] bg-theme-500" />
          <div className="px-5 pt-4 pb-2">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-[var(--foreground)]">Recent Complaints</h3>
              <Link to="/complaints" className="text-[10px] font-bold text-theme-500 hover:underline">View all</Link>
            </div>
            {recentComplaints.length === 0 ? (
              <p className="text-sm text-[var(--muted-foreground)] py-6 text-center">No complaints yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[360px]">
                  <thead>
                    <tr className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)] border-b border-[var(--border)]">
                      <th className="text-left pb-2">Subject</th>
                      <th className="text-left pb-2 hidden sm:table-cell">Type</th>
                      <th className="text-left pb-2">Status</th>
                      <th className="text-right pb-2">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {recentComplaints.map((c) => (
                      <tr key={c.id}>
                        <td className="py-2.5 text-xs font-medium text-[var(--foreground)] max-w-[130px] truncate">{c.subject}</td>
                        <td className="py-2.5 text-xs text-[var(--muted-foreground)] hidden sm:table-cell">{c.type}</td>
                        <td className="py-2.5"><span className={statusBadge(c.status)}>{c.status}</span></td>
                        <td className="py-2.5 text-xs text-[var(--muted-foreground)] text-right">{c.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
