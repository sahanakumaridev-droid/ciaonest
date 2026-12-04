import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pencil, ToggleLeft, ToggleRight, ExternalLink } from 'lucide-react';
import { PageShell } from '../../components/ui/PageShell';
import TablePageSkeleton from '../../components/ui/TablePageSkeleton';
import { useSeoPagesList } from '../../hooks/queries/useSeoPages';
import { useUpdateSeoPage } from '../../hooks/mutations/useSeoPageMutations';
import { useTableExport } from '../../hooks/useTableExport';
import ErrorTraits from '../../lib/traits/error.traits';
import { toast } from 'sonner';

const STUDENT_PREVIEW_BASE = import.meta.env.VITE_STUDENT_APP_URL ?? 'http://localhost:3000';

const SEO_EXPORT_COLUMNS = [
  { key: 'pagePath', label: 'Path' },
  { key: 'metaTitle', label: 'Meta title' },
  {
    key: 'status',
    label: 'Status',
    exportValue: (row) => (row.isActive ? 'Active' : 'Inactive'),
  },
  { key: 'metaDescription', label: 'Meta description' },
];

export default function SeoPagesList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const filters = useMemo(
    () => ({
      search: search.trim() || undefined,
      isActive: status === 'all' ? undefined : status === 'active' ? 'true' : 'false',
    }),
    [search, status],
  );

  const { data: entries = [], isLoading, isError, error, refetch } = useSeoPagesList(filters);
  const updateMutation = useUpdateSeoPage();
  const handleExport = useTableExport(SEO_EXPORT_COLUMNS, entries, 'seo-pages');

  const activeCount = entries.filter((e) => e.isActive).length;
  const stats = [
    { label: 'Total pages', value: entries.length },
    { label: 'Active', value: activeCount },
    { label: 'Inactive', value: entries.length - activeCount },
    {
      label: 'Coverage',
      value: entries.length ? `${Math.round((activeCount / entries.length) * 100)}%` : '0%',
    },
  ];

  const handleToggle = async (row) => {
    try {
      await updateMutation.mutateAsync({ id: row.id, payload: { isActive: !row.isActive } });
      refetch();
    } catch (err) {
      toast.error(ErrorTraits.normalize(err).message);
    }
  };

  if (isLoading) return <TablePageSkeleton showAddButton />;

  return (
    <PageShell
      title="Student site SEO"
      description="Manage SEO for the student Next.js app only (titles, OG, Twitter, JSON-LD). Not used on admin or landlord apps."
      addLabel="Add page SEO"
      onAdd={() => navigate('/seo/create')}
      searchValue={search}
      onSearch={setSearch}
      searchPlaceholder="Search path, title, description…"
      filters={[
        {
          key: 'status',
          label: 'Status',
          type: 'select',
          options: [
            { value: 'active', label: 'Active only' },
            { value: 'inactive', label: 'Inactive only' },
          ],
        },
      ]}
      filterValues={{ status: status === 'all' ? '' : status }}
      onFilterChange={(key, value) => {
        if (key === 'status') setStatus(value || 'all');
      }}
      onFilterReset={() => setStatus('all')}
      onExport={handleExport}
    >
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-900">
        <span className="font-semibold">Student site paths</span> — Use exact paths like{' '}
        <code className="bg-white/80 px-1 rounded">/</code>,{' '}
        <code className="bg-white/80 px-1 rounded">/properties</code>,{' '}
        <code className="bg-white/80 px-1 rounded">/properties/[slug]</code>. Property detail pages
        use the template; placeholders:{' '}
        <code className="bg-white/80 px-1 rounded">{'{{propertyTitle}}'}</code>,{' '}
        <code className="bg-white/80 px-1 rounded">{'{{slug}}'}</code>.
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((s) => (
          <div
            key={s.label}
            className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-4"
          >
            <p className="text-xs text-[var(--muted-foreground)]">{s.label}</p>
            <p className="text-2xl font-bold text-[var(--foreground)]">{s.value}</p>
          </div>
        ))}
      </div>

      {isError && (
        <p className="text-sm text-red-600">{ErrorTraits.normalize(error).message}</p>
      )}

      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden mt-4">
        <table className="w-full text-sm">
          <thead className="bg-[var(--muted)]/40 text-left text-xs uppercase text-[var(--muted-foreground)]">
            <tr>
              <th className="px-4 py-3">Path</th>
              <th className="px-4 py-3">Meta title</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {entries.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-[var(--muted-foreground)]">
                  No SEO entries. Run backend seed or create one.
                </td>
              </tr>
            ) : (
              entries.map((row) => (
                <tr key={row.id} className="hover:bg-[var(--muted)]/20">
                  <td className="px-4 py-3 font-mono text-xs">{row.pagePath}</td>
                  <td className="px-4 py-3 max-w-md truncate">{row.metaTitle}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-bold uppercase ${
                        row.isActive ? 'text-emerald-600' : 'text-[var(--muted-foreground)]'
                      }`}
                    >
                      {row.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      {!row.pagePath.includes('[') && (
                        <a
                          href={`${STUDENT_PREVIEW_BASE}${row.pagePath}`}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2 rounded-lg hover:bg-[var(--muted)]"
                          title="Preview"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handleToggle(row)}
                        className="p-2 rounded-lg hover:bg-[var(--muted)]"
                        title="Toggle active"
                      >
                        {row.isActive ? (
                          <ToggleRight className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <ToggleLeft className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/seo/${row.id}/edit`)}
                        className="p-2 rounded-lg hover:bg-[var(--muted)]"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </PageShell>
  );
}
