import { useState, useMemo } from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

/**
 * DataTable
 *
 * Props:
 *  columns: Array<{
 *    key: string,
 *    label: string,
 *    sortable?: boolean,
 *    width?: string,          // tailwind w-* class
 *    render?: (value, row) => ReactNode
 *  }>
 *  data: Array<object>
 *  rowKey: string             // unique key field in each row
 *  emptyMessage?: string
 *  pagination?: {
 *    mode: 'server',
 *    page: number,
 *    pageSize: number,
 *    total: number,
 *    totalPages: number,
 *    onPageChange: (page: number) => void,
 *    onPageSizeChange: (size: number) => void,
 *  }
 */
export function DataTable({
  columns = [],
  data = [],
  rowKey = 'id',
  emptyMessage = 'No records found.',
  pagination: serverPagination = null,
}) {
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const isServerMode = serverPagination?.mode === 'server';

  // ─── Sorting ─────────────────────────────────────────────────────────────
  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
    setPage(1);
  };

  const sorted = useMemo(() => {
    if (isServerMode || !sortKey) return data;
    return [...data].sort((a, b) => {
      const av = a[sortKey] ?? '';
      const bv = b[sortKey] ?? '';
      const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true, sensitivity: 'base' });
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [data, sortKey, sortDir, isServerMode]);

  // ─── Pagination ───────────────────────────────────────────────────────────
  const activePageSize = isServerMode ? serverPagination.pageSize : pageSize;
  const activePage = isServerMode ? serverPagination.page : page;
  const totalCount = isServerMode ? serverPagination.total : sorted.length;
  const totalPages = isServerMode
    ? Math.max(1, serverPagination.totalPages)
    : Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(activePage, totalPages);
  const start = (safePage - 1) * activePageSize;
  const pageRows = isServerMode ? sorted : sorted.slice(start, start + activePageSize);

  const goTo = (p) => {
    const next = Math.max(1, Math.min(p, totalPages));
    if (isServerMode) {
      serverPagination.onPageChange(next);
    } else {
      setPage(next);
    }
  };

  const changePageSize = (size) => {
    if (isServerMode) {
      serverPagination.onPageSizeChange(size);
    } else {
      setPageSize(size);
      setPage(1);
    }
  };

  // Visible page numbers (max 5 buttons)
  const pageNumbers = useMemo(() => {
    const pages = [];
    const delta = 2;
    const left = Math.max(1, safePage - delta);
    const right = Math.min(totalPages, safePage + delta);
    for (let i = left; i <= right; i++) pages.push(i);
    return pages;
  }, [safePage, totalPages]);

  return (
    <div className="flex flex-col gap-0 bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--muted)]/50">
              {columns.map(col => (
                <th
                  key={col.key}
                  className={cn(
                    'px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)] select-none whitespace-nowrap',
                    col.width,
                    col.sortable && 'cursor-pointer hover:text-[var(--foreground)] transition-colors'
                  )}
                  onClick={() => col.sortable && handleSort(col.key)}
                >
                  <div className="flex items-center gap-1.5">
                    {col.label}
                    {col.sortable && (
                      <span className="flex flex-col opacity-50">
                        {sortKey === col.key ? (
                          sortDir === 'asc'
                            ? <ChevronUp className="w-3 h-3 opacity-100 text-theme-500" />
                            : <ChevronDown className="w-3 h-3 opacity-100 text-theme-500" />
                        ) : (
                          <ChevronsUpDown className="w-3 h-3" />
                        )}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {pageRows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-12 text-center text-sm text-[var(--muted-foreground)]"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              pageRows.map(row => (
                <tr
                  key={row[rowKey]}
                  className="hover:bg-[var(--muted)]/40 transition-colors"
                >
                  {columns.map(col => (
                    <td key={col.key} className={cn('px-4 py-3 text-[var(--foreground)]', col.width)}>
                      {col.render ? col.render(row[col.key], row) : (row[col.key] ?? '—')}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer — count + page size + pagination */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2 sm:gap-3 px-4 py-3 border-t border-[var(--border)] bg-[var(--muted)]/30">
        {/* Left: result count */}
        <p className="text-xs text-[var(--muted-foreground)]">
          Showing{' '}
          <span className="font-bold text-[var(--foreground)]">
            {sorted.length === 0 ? 0 : start + 1}–{Math.min(start + pageSize, sorted.length)}
          </span>{' '}
          of{' '}
          <span className="font-bold text-[var(--foreground)]">{totalCount}</span> results
        </p>

        {/* Right: page size + page buttons */}
        <div className="flex items-center gap-3">
          {/* Page size */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-[var(--muted-foreground)]">Show</span>
            <select
              value={activePageSize}
              onChange={(e) => changePageSize(Number(e.target.value))}
              className="h-7 px-2 text-xs rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] focus:outline-none focus:ring-1 focus:ring-theme-500"
            >
              {PAGE_SIZE_OPTIONS.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Pagination buttons */}
          <div className="flex items-center gap-1">
            <PageBtn onClick={() => goTo(1)} disabled={safePage === 1} title="First">
              «
            </PageBtn>
            <PageBtn onClick={() => goTo(safePage - 1)} disabled={safePage === 1} title="Previous">
              <ChevronLeft className="w-3.5 h-3.5" />
            </PageBtn>

            {pageNumbers[0] > 1 && (
              <>
                <PageBtn onClick={() => goTo(1)}>1</PageBtn>
                {pageNumbers[0] > 2 && <span className="px-1 text-xs text-[var(--muted-foreground)]">…</span>}
              </>
            )}

            {pageNumbers.map(p => (
              <PageBtn key={p} onClick={() => goTo(p)} active={p === safePage}>{p}</PageBtn>
            ))}

            {pageNumbers[pageNumbers.length - 1] < totalPages && (
              <>
                {pageNumbers[pageNumbers.length - 1] < totalPages - 1 && (
                  <span className="px-1 text-xs text-[var(--muted-foreground)]">…</span>
                )}
                <PageBtn onClick={() => goTo(totalPages)}>{totalPages}</PageBtn>
              </>
            )}

            <PageBtn onClick={() => goTo(safePage + 1)} disabled={safePage === totalPages} title="Next">
              <ChevronRight className="w-3.5 h-3.5" />
            </PageBtn>
            <PageBtn onClick={() => goTo(totalPages)} disabled={safePage === totalPages} title="Last">
              »
            </PageBtn>
          </div>
        </div>
      </div>
    </div>
  );
}

function PageBtn({ children, onClick, disabled, active, title }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={cn(
        'min-w-[28px] h-7 px-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center',
        active
          ? 'bg-theme-500 text-white'
          : disabled
          ? 'text-[var(--muted-foreground)] opacity-40 cursor-not-allowed'
          : 'text-[var(--foreground)] hover:bg-[var(--muted)]'
      )}
    >
      {children}
    </button>
  );
}
