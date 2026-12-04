import { useNavigate } from 'react-router-dom';
import { Pencil, Trash2, MapPin, Star } from 'lucide-react';
import { resolveMediaUrl } from '../../lib/mediaUrl';
import { cn } from '../../lib/utils';
import { TableRowActionsMenu, TableRowActionItem } from '../../components/ui/TableRowActionsMenu';

export const inputCls =
  'w-full h-10 px-3 text-sm bg-[var(--input-background)] border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-theme-500/30';

function Thumb({ url, label }) {
  const src = resolveMediaUrl(url);
  return (
    <div className="w-10 h-10 rounded-lg overflow-hidden border border-[var(--border)] bg-[var(--muted)] flex-shrink-0">
      {src ? (
        <img src={src} alt="" className="w-full h-full object-cover" />
      ) : (
        <span className="w-full h-full flex items-center justify-center text-[10px] font-bold text-[var(--muted-foreground)]">
          {label?.charAt(0) ?? '?'}
        </span>
      )}
    </div>
  );
}

function CityRowActions({ row, handlers }) {
  const navigate = useNavigate();

  return (
    <div className="flex justify-end">
      <TableRowActionsMenu className="w-44">
        <TableRowActionItem
          icon={MapPin}
          label="Manage areas"
          onClick={() => navigate(`/reference/cities/${row.id}/areas`)}
        />
        <TableRowActionItem icon={Pencil} label="Edit city" onClick={() => handlers.onEdit(row)} />
        <TableRowActionItem icon={Trash2} label="Delete city" onClick={() => handlers.onDelete(row)} danger />
      </TableRowActionsMenu>
    </div>
  );
}

function AreaRowActions({ row, handlers }) {
  const atLimit = handlers.featuredCount >= 10 && !row.isFeatured;

  return (
    <div className="flex justify-end">
      <TableRowActionsMenu className="w-48">
        <TableRowActionItem
          icon={Star}
          label={row.isFeatured ? 'Remove featured' : atLimit ? 'Featured limit reached (10)' : 'Set featured'}
          onClick={() => {
            if (atLimit) return;
            handlers.onToggleFeatured(row);
          }}
        />
        <TableRowActionItem icon={Pencil} label="Edit area" onClick={() => handlers.onEdit(row)} />
        <TableRowActionItem icon={Trash2} label="Delete area" onClick={() => handlers.onDelete(row)} danger />
      </TableRowActionsMenu>
    </div>
  );
}

function UniversityRowActions({ row, handlers }) {
  return (
    <div className="flex justify-end">
      <TableRowActionsMenu className="w-48">
        <TableRowActionItem
          icon={Star}
          label={row.isFeatured ? 'Remove featured' : 'Set featured'}
          onClick={() => handlers.onToggleFeatured(row)}
        />
        <TableRowActionItem icon={Pencil} label="Edit university" onClick={() => handlers.onEdit(row)} />
        <TableRowActionItem icon={Trash2} label="Delete university" onClick={() => handlers.onDelete(row)} danger />
      </TableRowActionsMenu>
    </div>
  );
}

/**
 * @param {{ onEdit: (row: object) => void, onDelete: (row: object) => void }} handlers
 */
export function buildCityColumns(handlers) {
  return [
    {
      key: 'thumb',
      label: '',
      width: 'w-14',
      render: (_, row) => <Thumb url={row.thumbnailUrl} label={row.name} />,
    },
    {
      key: 'name',
      label: 'City',
      sortable: true,
      render: (_, row) => <p className="font-semibold text-sm">{row.name}</p>,
    },
    {
      key: 'counts',
      label: 'Areas / Unis',
      exportValue: (row) => `${row.areaCount ?? 0} / ${row.universityCount ?? 0}`,
      render: (_, row) => (
        <span className="text-sm text-[var(--muted-foreground)]">
          {row.areaCount ?? 0} / {row.universityCount ?? 0}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      exportValue: (row) => (row.isActive ? 'Active' : 'Inactive'),
      render: (_, row) => (
        <span
          className={cn(
            'text-xs font-bold px-2 py-0.5 rounded-full',
            row.isActive ? 'bg-emerald-500/15 text-emerald-600' : 'bg-[var(--muted)] text-[var(--muted-foreground)]',
          )}
        >
          {row.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: '_actions',
      label: '',
      width: 'w-12',
      render: (_, row) => <CityRowActions row={row} handlers={handlers} />,
    },
  ];
}

/**
 * @param {{ onEdit: (row: object) => void, onDelete: (row: object) => void, onToggleFeatured: (row: object) => void, featuredCount: number }} handlers
 */
export function buildAreaColumns(handlers) {
  return [
    {
      key: 'thumb',
      label: '',
      width: 'w-14',
      render: (_, row) => <Thumb url={row.thumbnailUrl} label={row.name} />,
    },
    {
      key: 'name',
      label: 'Area',
      sortable: true,
      render: (_, row) => (
        <div>
          <p className="font-semibold text-sm">{row.name}</p>
          <p className="text-xs text-[var(--muted-foreground)]">{row.slug}</p>
        </div>
      ),
    },
    {
      key: 'universities',
      label: 'Universities',
      exportValue: (row) =>
        (row.universities ?? []).map((u) => u.shortName || u.name).filter(Boolean).join(', ') || '—',
      render: (_, row) => (
        <span className="text-xs text-[var(--muted-foreground)]">
          {(row.universities ?? []).map((u) => u.shortName || u.name).join(', ') || '—'}
        </span>
      ),
    },
    {
      key: 'featured',
      label: 'Featured',
      exportValue: (row) => (row.isFeatured ? 'Featured' : '—'),
      render: (_, row) => (
        <span
          className={cn(
            'text-xs font-bold px-2 py-0.5 rounded-full',
            row.isFeatured ? 'bg-violet-500/15 text-violet-600' : 'bg-[var(--muted)] text-[var(--muted-foreground)]',
          )}
        >
          {row.isFeatured ? 'Featured' : '—'}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      exportValue: (row) => (row.isActive ? 'Active' : 'Inactive'),
      render: (_, row) => (
        <span
          className={cn(
            'text-xs font-bold px-2 py-0.5 rounded-full',
            row.isActive ? 'bg-emerald-500/15 text-emerald-600' : 'bg-[var(--muted)] text-[var(--muted-foreground)]',
          )}
        >
          {row.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: '_actions',
      label: '',
      width: 'w-12',
      render: (_, row) => <AreaRowActions row={row} handlers={handlers} />,
    },
  ];
}

/**
 * @param {{ onEdit: (row: object) => void, onDelete: (row: object) => void, onToggleFeatured: (row: object) => void, featuredCount: number }} handlers
 */
export function buildUniversityColumns(handlers) {
  return [
    {
      key: 'brand',
      label: '',
      width: 'w-14',
      render: (_, row) => (
        <div
          className="w-10 h-10 rounded-lg overflow-hidden border flex items-center justify-center"
          style={{ borderColor: row.accentColor || 'var(--border)', background: `${row.accentColor || '#1B3A5C'}22` }}
        >
          {row.logoUrl ? (
            <img src={resolveMediaUrl(row.logoUrl)} alt="" className="w-8 h-8 object-contain" />
          ) : (
            <span className="text-xs font-black" style={{ color: row.accentColor }}>
              {row.shortName?.charAt(0) || row.name.charAt(0)}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'name',
      label: 'University',
      sortable: true,
      exportValue: (row) =>
        [row.shortName || row.name, row.name !== row.shortName ? row.name : null, row.city]
          .filter(Boolean)
          .join(' · '),
      render: (_, row) => (
        <div>
          <p className="font-semibold text-sm">{row.shortName || row.name}</p>
          <p className="text-xs text-[var(--muted-foreground)]">
            {row.name} · {row.city}
          </p>
        </div>
      ),
    },
    {
      key: 'accent',
      label: 'Accent',
      exportValue: (row) =>
        row.accentColor
          ? `${row.accentColor}${row.accentColorAuto ? ' (auto)' : ''}`
          : '—',
      render: (_, row) => (
        <div className="flex items-center gap-2">
          <span
            className="w-5 h-5 rounded border border-[var(--border)]"
            style={{ background: row.accentColor || '#1B3A5C' }}
          />
          <span className="text-xs font-mono text-[var(--muted-foreground)]">
            {row.accentColor || '—'}
            {row.accentColorAuto ? ' (auto)' : ''}
          </span>
        </div>
      ),
    },
    {
      key: 'areas',
      label: 'Areas',
      exportValue: (row) => (row.areas ?? []).map((a) => a.name).filter(Boolean).join(', ') || '—',
      render: (_, row) => (
        <span className="text-xs text-[var(--muted-foreground)]">
          {(row.areas ?? []).map((a) => a.name).join(', ') || '—'}
        </span>
      ),
    },
    {
      key: 'featured',
      label: 'Featured',
      exportValue: (row) => (row.isFeatured ? 'Featured' : '—'),
      render: (_, row) => (
        <span
          className={cn(
            'text-xs font-bold px-2 py-0.5 rounded-full',
            row.isFeatured ? 'bg-violet-500/15 text-violet-600' : 'bg-[var(--muted)] text-[var(--muted-foreground)]',
          )}
        >
          {row.isFeatured ? 'Featured' : '—'}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      exportValue: (row) => (row.isActive ? 'Active' : 'Inactive'),
      render: (_, row) => (
        <span
          className={cn(
            'text-xs font-bold px-2 py-0.5 rounded-full',
            row.isActive ? 'bg-emerald-500/15 text-emerald-600' : 'bg-[var(--muted)] text-[var(--muted-foreground)]',
          )}
        >
          {row.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: '_actions',
      label: '',
      width: 'w-12',
      render: (_, row) => <UniversityRowActions row={row} handlers={handlers} />,
    },
  ];
}

function TestimonialRowActions({ row, handlers }) {
  return (
    <div className="flex justify-end">
      <TableRowActionsMenu className="w-40">
        <TableRowActionItem icon={Pencil} label="Edit review" onClick={() => handlers.onEdit(row)} />
        <TableRowActionItem icon={Trash2} label="Delete review" onClick={() => handlers.onDelete(row)} danger />
      </TableRowActionsMenu>
    </div>
  );
}

function RatingStars({ rating }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={cn(
            'w-3.5 h-3.5',
            i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-[var(--muted-foreground)]/30',
          )}
        />
      ))}
    </div>
  );
}

/**
 * @param {{ onEdit: (row: object) => void, onDelete: (row: object) => void }} handlers
 */
export function buildTestimonialColumns(handlers) {
  return [
    {
      key: 'avatar',
      label: '',
      width: 'w-14',
      render: (_, row) => (
        <Thumb
          url={row.avatarUrl}
          label={row.avatarInitials || row.name}
        />
      ),
    },
    {
      key: 'name',
      label: 'Student',
      sortable: true,
      exportValue: (row) =>
        [row.name, row.universityLabel].filter(Boolean).join(' · '),
      render: (_, row) => (
        <div>
          <p className="font-semibold text-sm">{row.name}</p>
          <p className="text-xs text-[var(--muted-foreground)]">{row.universityLabel}</p>
        </div>
      ),
    },
    {
      key: 'body',
      label: 'Review',
      render: (_, row) => (
        <p className="text-xs text-[var(--muted-foreground)] line-clamp-2 max-w-md">
          {row.body}
        </p>
      ),
    },
    {
      key: 'rating',
      label: 'Rating',
      exportValue: (row) => String(row.rating ?? 5),
      render: (_, row) => <RatingStars rating={row.rating ?? 5} />,
    },
    {
      key: 'status',
      label: 'Status',
      exportValue: (row) => (row.isActive ? 'Active' : 'Inactive'),
      render: (_, row) => (
        <span
          className={cn(
            'text-xs font-bold px-2 py-0.5 rounded-full',
            row.isActive ? 'bg-emerald-500/15 text-emerald-600' : 'bg-[var(--muted)] text-[var(--muted-foreground)]',
          )}
        >
          {row.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: '_actions',
      label: '',
      width: 'w-12',
      render: (_, row) => <TestimonialRowActions row={row} handlers={handlers} />,
    },
  ];
}
