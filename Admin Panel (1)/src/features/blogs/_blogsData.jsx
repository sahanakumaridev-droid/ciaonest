import { BookOpen, Eye, Pencil, Star } from 'lucide-react';
import { TableRowActionsMenu, TableRowActionItem } from '../../components/ui/TableRowActionsMenu';
import { BLOG_CATEGORY_OPTIONS } from '../../lib/mappers/blog.mapper.js';

export const BLOG_STATUS = {
  active: { label: 'Active', cls: 'bg-emerald-500/10 text-emerald-600' },
  draft: { label: 'Draft', cls: 'bg-slate-500/10 text-slate-600' },
  archived: { label: 'Archived', cls: 'bg-amber-500/10 text-amber-600' },
};

export function StatusBadge({ value, map = BLOG_STATUS }) {
  const cfg = map[value] ?? { label: value, cls: 'bg-[var(--muted)] text-[var(--muted-foreground)]' };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

export function TitleCell({ title, category, slug, isFeatured }) {
  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <div className="w-8 h-8 rounded-lg bg-sky-500/10 flex items-center justify-center flex-shrink-0">
        <BookOpen className="w-4 h-4 text-sky-600" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-bold text-[var(--foreground)] truncate flex items-center gap-1">
          {title}
          {isFeatured && <Star className="w-3 h-3 text-amber-500 fill-amber-500 shrink-0" />}
        </p>
        <p className="text-[10px] text-[var(--muted-foreground)] truncate">
          {category} · /blog/{slug}
        </p>
      </div>
    </div>
  );
}

export function buildBlogColumns(handlers) {
  return [
    {
      key: 'title',
      label: 'Post',
      sortable: true,
      width: 'w-[280px]',
      render: (_, r) => (
        <TitleCell
          title={r.title}
          category={r.category}
          slug={r.slug}
          isFeatured={r.isFeatured}
        />
      ),
    },
    {
      key: 'views',
      label: 'Views',
      sortable: true,
      width: 'w-[70px]',
      render: (v) => (
        <span className="text-xs text-[var(--muted-foreground)]">{v}</span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      width: 'w-[90px]',
      render: (v) => <StatusBadge value={v} />,
    },
    {
      key: 'publishedAt',
      label: 'Published',
      sortable: true,
      width: 'w-[110px]',
      render: (v) => <span className="text-xs text-[var(--muted-foreground)]">{v}</span>,
    },
    {
      key: 'posted',
      label: 'Created',
      sortable: true,
      width: 'w-[110px]',
      render: (v) => <span className="text-xs text-[var(--muted-foreground)]">{v}</span>,
    },
    {
      key: '_actions',
      label: '',
      width: 'w-[52px]',
      render: (_, row) => (
        <div className="flex justify-end">
          <TableRowActionsMenu className="w-44">
            {handlers.onEdit && (
              <TableRowActionItem icon={Pencil} label="Edit" onClick={() => handlers.onEdit(row)} />
            )}
            {handlers.onToggleFeatured && (
              <TableRowActionItem
                icon={Star}
                label={row.isFeatured ? 'Unfeature' : 'Feature'}
                onClick={() => handlers.onToggleFeatured(row)}
              />
            )}
            {handlers.onArchive && row.statusRaw !== 'ARCHIVED' && (
              <TableRowActionItem icon={Eye} label="Archive" onClick={() => handlers.onArchive(row)} />
            )}
          </TableRowActionsMenu>
        </div>
      ),
    },
  ];
}

export function buildBlogFilters() {
  return [
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: Object.entries(BLOG_STATUS).map(([value, cfg]) => ({
        value,
        label: cfg.label,
      })),
    },
    {
      key: 'category',
      label: 'Category',
      type: 'select',
      options: BLOG_CATEGORY_OPTIONS.map((label) => ({
        value: label,
        label,
      })),
    },
    {
      key: 'featured',
      label: 'Featured',
      type: 'select',
      options: [
        { value: 'yes', label: 'Featured' },
        { value: 'no', label: 'Not featured' },
      ],
    },
  ];
}
