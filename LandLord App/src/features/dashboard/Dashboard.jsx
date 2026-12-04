import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import {
  Home, Eye, UserPlus, MessageSquare, Star, AlertCircle,
  TrendingUp, ShieldCheck, ArrowRight, Loader2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { useAuth } from '../../contexts/AuthContext';
import { useVerificationGate } from '../../contexts/VerificationGateContext';
import { useDashboardOverview } from '../../hooks/queries/useDashboardOverview';

const STAT_ICONS = {
  activeListings: Home,
  views30d: Eye,
  newLeads: UserPlus,
  unreadMessages: MessageSquare,
  avgRating: Star,
  openComplaints: AlertCircle,
};

const STAT_HREFS = {
  activeListings: '/listings/active',
  views30d: '/listings',
  newLeads: '/leads/new',
  unreadMessages: '/messages',
  avgRating: '/reviews/unanswered',
  openComplaints: '/complaints',
};

const TOOLTIP_STYLE = {
  contentStyle: {
    background: 'var(--card)',
    border: '1px solid var(--border)',
    borderRadius: '8px',
    fontSize: '12px',
    color: 'var(--foreground)',
  },
};

function StatCard({ label, value, change, up, iconKey, to }) {
  const Icon = STAT_ICONS[iconKey] ?? Home;
  const card = (
    <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden h-full transition-colors group-hover:border-theme-500/30">
      <div className="h-[3px] bg-navy-500" />
      <div className="p-4 sm:p-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)] mb-1.5 truncate">{label}</p>
          <p className="text-xl sm:text-2xl font-black text-[var(--foreground)]">{value}</p>
          <p className={cn('text-[10px] sm:text-xs font-semibold mt-1 truncate', up ? 'text-emerald-500' : 'text-amber-600')}>{change}</p>
        </div>
        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-navy-500/15 group-hover:bg-theme-500/15 transition-colors">
          <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-navy-500 group-hover:text-theme-500 transition-colors" />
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
      <div className="px-4 sm:px-5 pt-4 pb-5">
        <h3 className="text-sm font-bold text-[var(--foreground)] mb-4">{title}</h3>
        {empty ? (
          <p className="text-xs text-[var(--muted-foreground)] py-16 text-center">No data for the last 30 days yet.</p>
        ) : (
          children
        )}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { navigateIfVerified } = useVerificationGate();
  const { data, isLoading, isError } = useDashboardOverview({ enabled: Boolean(user) });

  const stats = data?.stats ?? [];
  const viewsSeries = data?.viewsSeries ?? [];
  const leadsByChannel = data?.leadsByChannel ?? [];
  const recentLeads = data?.recentLeads ?? [];

  return (
    <div className="animate-fade-in space-y-5 sm:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[var(--foreground)]">Dashboard</h1>
        <p className="text-sm text-[var(--muted-foreground)] mt-0.5">
          Welcome back, {user?.name?.split(' ')[0] ?? 'Landlord'} — here&apos;s your portfolio overview.
        </p>
      </div>

      {user?.verificationStatus === 'REJECTED' && (
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl bg-red-500/8 border border-red-500/25">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-[var(--foreground)]">Resubmit your information</p>
            <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
              {user.rejectionReason
                ? `Admin requested changes: ${user.rejectionReason}`
                : 'Admin has requested you to resubmit your CNIC and property documents.'}
            </p>
          </div>
          <Link
            to="/verification/documents"
            className="flex-shrink-0 inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 text-white text-xs font-bold rounded-xl hover:bg-red-700 transition-colors"
          >
            Resubmit now
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {!user?.verified && user?.verificationStatus !== 'REJECTED' && (
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/25">
          <ShieldCheck className="w-5 h-5 text-amber-600 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-[var(--foreground)]">Not verified yet</p>
            <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
              Please wait until admin approves your request. Property actions will unlock after verification.
            </p>
          </div>
        </div>
      )}

      {!user?.profileComplete && (
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl bg-navy-500/8 border border-navy-500/20">
          <AlertCircle className="w-5 h-5 text-navy-500 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-[var(--foreground)]">Profile incomplete</p>
            <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
              Add your CNIC number and verification documents to complete your profile.
            </p>
          </div>
          <Link
            to="/verification/documents"
            className="flex-shrink-0 inline-flex items-center gap-1.5 px-4 py-2 bg-navy-500 text-white text-xs font-bold rounded-xl hover:bg-navy-600 transition-colors"
          >
            Complete profile
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {isError && (
        <p className="text-sm text-destructive">Could not load dashboard data. Try refreshing the page.</p>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-20 text-[var(--muted-foreground)] gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm font-medium">Loading dashboard…</span>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
            {stats.map(({ key, ...stat }) => (
              <StatCard key={key} iconKey={key} to={STAT_HREFS[key]} {...stat} />
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
            <ChartCard title="Views & Engagement (Last 30 Days)" empty={viewsSeries.length === 0}>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={viewsSeries} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gViews" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gLeads" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#A51C30" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#A51C30" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="var(--border)" />
                  <YAxis tick={{ fontSize: 11 }} stroke="var(--border)" />
                  <Tooltip {...TOOLTIP_STYLE} />
                  <Area type="monotone" dataKey="views" name="Views" stroke="#3b82f6" fill="url(#gViews)" strokeWidth={2} dot={false} />
                  <Area type="monotone" dataKey="leads" name="Engagement" stroke="#A51C30" fill="url(#gLeads)" strokeWidth={2} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Engagement by Channel" empty={leadsByChannel.length === 0}>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={leadsByChannel} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="channel" tick={{ fontSize: 11 }} stroke="var(--border)" />
                  <YAxis tick={{ fontSize: 11 }} stroke="var(--border)" />
                  <Tooltip {...TOOLTIP_STYLE} />
                  <Bar dataKey="count" name="Engagement" fill="#15314A" radius={[4, 4, 0, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
            <div className="h-[3px] bg-emerald-500" />
            <div className="px-4 sm:px-5 pt-4 pb-2">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-[var(--foreground)]">Recent Engagement</h3>
                <Link to="/leads" className="text-xs font-bold text-theme-500 hover:underline">View all</Link>
              </div>
              <div className="overflow-x-auto">
                {recentLeads.length === 0 ? (
                  <p className="text-xs text-[var(--muted-foreground)] py-6 text-center">No engagement yet.</p>
                ) : (
                  <table className="w-full min-w-[360px]">
                    <thead>
                      <tr className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)] border-b border-[var(--border)]">
                        <th className="text-left pb-2">Student</th>
                        <th className="text-left pb-2 hidden sm:table-cell">Property</th>
                        <th className="text-left pb-2">Channel</th>
                        <th className="text-right pb-2">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]">
                      {recentLeads.map((l) => (
                        <tr key={l.id}>
                          <td className="py-2.5 text-xs font-medium text-[var(--foreground)]">{l.name}</td>
                          <td className="py-2.5 text-xs text-[var(--muted-foreground)] hidden sm:table-cell truncate max-w-[140px]">{l.property}</td>
                          <td className="py-2.5 text-xs text-[var(--muted-foreground)]">{l.channel}</td>
                          <td className="py-2.5 text-xs text-[var(--muted-foreground)] text-right">{l.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { to: '/listings/create', label: 'Add listing', icon: Home },
          { to: '/vacancy', label: 'Update vacancy', icon: TrendingUp },
          { to: '/messages', label: 'Reply to messages', icon: MessageSquare },
        ].map(({ to, label, icon: Icon }) => (
          <button
            key={to}
            type="button"
            onClick={() => navigateIfVerified(to)}
            className="flex items-center gap-3 p-4 bg-[var(--card)] border border-[var(--border)] rounded-xl hover:border-theme-500/30 hover:bg-theme-500/5 transition-colors group text-left w-full"
          >
            <div className="w-10 h-10 rounded-xl bg-theme-500/10 flex items-center justify-center">
              <Icon className="w-5 h-5 text-theme-500" />
            </div>
            <span className="text-sm font-bold text-[var(--foreground)] group-hover:text-theme-500 transition-colors">{label}</span>
            <ArrowRight className="w-4 h-4 ml-auto text-[var(--muted-foreground)] group-hover:text-theme-500" />
          </button>
        ))}
      </div>
    </div>
  );
}
