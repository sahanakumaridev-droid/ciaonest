import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, BarChart2, Loader2 } from 'lucide-react';
import PropertyListingForm from './PropertyListingForm';
import { usePropertyDetail, usePropertyAnalytics } from '../../hooks/queries/useProperties';

export function ListingEdit() {
  return <PropertyListingForm mode="edit" />;
}

export function ListingAnalytics() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: listing, isLoading: listingLoading } = usePropertyDetail(id);
  const { data: analytics, isLoading: analyticsLoading } = usePropertyAnalytics(id, { days: 30 });

  if (listingLoading || analyticsLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-6 h-6 animate-spin text-[var(--muted-foreground)]" />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="animate-fade-in text-center py-16">
        <p className="text-[var(--muted-foreground)]">Listing not found.</p>
      </div>
    );
  }

  const totals = analytics?.totals ?? {};

  const stats = [
    { label: 'Total views', value: totals.views ?? 0 },
    { label: 'Saves', value: totals.saves ?? 0 },
    { label: 'Messages', value: totals.messages ?? totals.messageLeads ?? 0 },
    { label: 'All engagement', value: totals.engagement ?? 0 },
  ];

  return (
    <div className="animate-fade-in space-y-5 max-w-3xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={() => navigate('/listings')}
            className="flex items-center gap-1.5 text-xs font-semibold text-[var(--muted-foreground)] hover:text-theme-500 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--foreground)]">Analytics: {listing.title}</h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-0.5">Last 30 days</p>
        </div>
        <button
          type="button"
          onClick={() => navigate(`/listings/${id}/edit`)}
          className="text-sm font-bold text-theme-500 hover:underline"
        >
          Edit listing
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">{s.label}</p>
            <p className="text-2xl font-black text-[var(--foreground)] mt-1">{Number(s.value).toLocaleString()}</p>
          </div>
        ))}
      </div>

      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
        <div className="flex items-center gap-2 mb-2">
          <BarChart2 className="w-4 h-4 text-theme-500" />
          <h3 className="text-sm font-bold text-[var(--foreground)]">Occupancy</h3>
        </div>
        <p className="text-sm text-[var(--muted-foreground)]">
          {listing.availableRooms} of {listing.totalRooms} rooms available
          {listing.availableRooms === 0 ? ' — fully occupied' : ''}
        </p>
      </div>
    </div>
  );
}
