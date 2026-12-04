import { Eye, Trash2, Flag, Star, ExternalLink } from 'lucide-react';
import { TableRowActionsMenu, TableRowActionItem } from '../../components/ui/TableRowActionsMenu';

import { buildCityFilterField } from '../../lib/reference/cityOptions';

export const REVIEW_STATUS = {
  pending: { label: 'Pending', cls: 'bg-amber-500/10 text-amber-600' },
  approved: { label: 'Approved', cls: 'bg-emerald-500/10 text-emerald-600' },
  rejected: { label: 'Rejected', cls: 'bg-destructive/10 text-destructive' },
};

export function StatusBadge({ value }) {
  const cfg = REVIEW_STATUS[value] ?? { label: value, cls: 'bg-[var(--muted)] text-[var(--muted-foreground)]' };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

export function Stars({ rating }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`w-3 h-3 ${i <= rating ? 'text-amber-500 fill-amber-500' : 'text-[var(--muted)]'}`}
        />
      ))}
      <span className="text-[10px] font-bold text-[var(--muted-foreground)] ml-1">{rating}.0</span>
    </div>
  );
}

export function PersonCell({ name }) {
  const initials = name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
  const colors = ['bg-blue-500', 'bg-violet-500', 'bg-emerald-500', 'bg-pink-500'];
  const color = colors[name.charCodeAt(0) % colors.length];
  return (
    <div className="flex items-center gap-2">
      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-[9px] font-bold flex-shrink-0 ${color}`}>
        {initials}
      </div>
      <span className="text-xs font-medium text-[var(--foreground)] truncate">{name}</span>
    </div>
  );
}

export function PropertyCell({ property, city }) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-semibold text-[var(--foreground)] truncate">{property}</p>
      <p className="text-[10px] text-[var(--muted-foreground)]">{city}</p>
    </div>
  );
}

export function RowActions({ row, onView, onRemove, onToggleFlag }) {
  return (
    <div className="flex justify-end">
      <TableRowActionsMenu className="w-44">
        <TableRowActionItem icon={Eye} label="View details" onClick={() => onView?.(row)} />
        {onRemove && (
          <TableRowActionItem icon={Trash2} label="Remove review" onClick={() => onRemove?.(row)} danger />
        )}
        {onToggleFlag && (
          <TableRowActionItem
            icon={Flag}
            label={row?.flagged ? 'Unflag' : 'Flag'}
            onClick={() => onToggleFlag?.(row)}
          />
        )}
      </TableRowActionsMenu>
    </div>
  );
}

export function buildReviewColumns(handlers, { showStatus = true } = {}) {
  const cols = [
    {
      key: 'student',
      label: 'Student',
      sortable: true,
      width: 'w-[150px]',
      render: (v) => <PersonCell name={v} />,
    },
    {
      key: 'property',
      label: 'Property',
      sortable: true,
      width: 'w-[180px]',
      render: (_, r) => <PropertyCell property={r.property} city={r.city} />,
    },
    {
      key: 'landlord',
      label: 'Landlord',
      sortable: true,
      width: 'w-[140px]',
      render: (v) => <PersonCell name={v} />,
    },
    {
      key: 'rating',
      label: 'Rating',
      sortable: true,
      width: 'w-[110px]',
      render: (v) => <Stars rating={v} />,
    },
    {
      key: 'text',
      label: 'Review',
      sortable: false,
      width: 'w-[200px]',
      render: (v, r) => (
        <div className="flex items-start gap-1.5 min-w-0">
          <p className="text-xs text-[var(--muted-foreground)] line-clamp-2 flex-1">{v}</p>
          {r.hasMedia && <Flag className="w-3.5 h-3.5 text-violet-500 flex-shrink-0 mt-0.5 opacity-60" />}
        </div>
      ),
    },
    {
      key: 'flagged',
      label: 'Flag',
      sortable: true,
      width: 'w-[70px]',
      render: (v) =>
        v ? (
          <Flag className="w-3.5 h-3.5 text-theme-500" />
        ) : (
          <span className="text-[var(--muted-foreground)]">—</span>
        ),
    },
    {
      key: 'submitted',
      label: 'Submitted',
      sortable: true,
      width: 'w-[100px]',
      render: (v) => <span className="text-xs text-[var(--muted-foreground)]">{v}</span>,
    },
  ];
  if (showStatus) {
    cols.push({
      key: 'status',
      label: 'Status',
      sortable: true,
      width: 'w-[100px]',
      render: (v) => <StatusBadge value={v} />,
    });
  }
  cols.push({
    key: '_actions',
    label: '',
    width: 'w-[48px]',
    render: (_, r) => (
      <RowActions
        row={r}
        onView={handlers.onView}
        onRemove={handlers.onRemove}
        onToggleFlag={handlers.onToggleFlag}
      />
    ),
  });
  return cols;
}

/**
 * @param {Array<{ label: string, value: string }>} cityOptions
 */
export function buildReviewFilters(cityOptions) {
  return [
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: Object.entries(REVIEW_STATUS).map(([value, { label }]) => ({ label, value })),
    },
    {
      key: 'rating',
      label: 'Rating',
      type: 'select',
      options: [5, 4, 3, 2, 1].map((n) => ({ label: `${n} stars`, value: String(n) })),
    },
    buildCityFilterField(cityOptions),
    { key: 'submittedFrom', label: 'From', type: 'date' },
    { key: 'submittedTo', label: 'To', type: 'date' },
  ];
}

/**
 * @param {object|null} review
 * @param {{ onRemove?: () => void, onToggleFlag?: () => void, pending?: boolean }} [actions]
 */
export function ReviewDetailContent({ review, actions }) {
  if (!review) return null;

  const subscores = [
    { label: 'Cleanliness', value: review.cleanliness },
    { label: 'Security', value: review.security },
    { label: 'WiFi', value: review.wifi },
    { label: 'Facilities', value: review.facilities },
    { label: 'Location', value: review.location },
    { label: 'Value', value: review.value },
  ].filter((s) => s.value != null);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <Stars rating={review.rating} />
        <div className="flex items-center gap-2">
          <StatusBadge value={review.status} />
          {review.flagged && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-theme-500">
              <Flag className="w-3 h-3" />
              Flagged
            </span>
          )}
        </div>
      </div>
      {subscores.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {subscores.map(({ label, value }) => (
            <div key={label} className="bg-[var(--muted)]/40 rounded-lg p-2.5 text-center">
              <p className="text-[10px] font-bold uppercase text-[var(--muted-foreground)]">{label}</p>
              <p className="text-sm font-black text-[var(--foreground)] mt-0.5">{value}/5</p>
            </div>
          ))}
        </div>
      )}
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted-foreground)] mb-1.5">Review</p>
        <p className="text-sm text-[var(--foreground)] leading-relaxed">{review.text}</p>
      </div>
      {review.flagReason && (
        <p className="text-xs text-theme-600 font-medium rounded-lg bg-theme-500/10 px-3 py-2">
          Flag reason: {review.flagReason}
        </p>
      )}
      {review.media?.length > 0 && (
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted-foreground)] mb-2">Media</p>
          <div className="flex flex-wrap gap-2">
            {review.media.map((m) => (
              <a
                key={m.id}
                href={m.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-theme-500 hover:underline"
              >
                <ExternalLink className="w-3 h-3" />
                Photo
              </a>
            ))}
          </div>
        </div>
      )}
      {review.landlordReply && (
        <div className="p-3 rounded-xl bg-blue-500/8 border border-blue-500/20">
          <p className="text-[10px] font-bold uppercase text-blue-600 mb-1">Landlord reply</p>
          <p className="text-sm text-[var(--foreground)]">{review.landlordReply}</p>
        </div>
      )}
      {actions && (
        <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--border)]">
          {actions.onRemove && (
            <button
              type="button"
              disabled={actions.pending}
              onClick={actions.onRemove}
              className="px-3 py-2 bg-destructive text-white text-xs font-bold rounded-lg disabled:opacity-60"
            >
              Remove review
            </button>
          )}
          {actions.onToggleFlag && (
            <button
              type="button"
              disabled={actions.pending}
              onClick={actions.onToggleFlag}
              className="px-3 py-2 border border-[var(--border)] text-xs font-bold rounded-lg hover:bg-[var(--muted)] disabled:opacity-60"
            >
              {review.flagged ? 'Unflag' : 'Flag review'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
