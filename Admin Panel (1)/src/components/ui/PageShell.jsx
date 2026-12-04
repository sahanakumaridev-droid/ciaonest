import { useState, useRef, useEffect } from 'react';
import { Search, SlidersHorizontal, Download, Plus, ChevronDown, X, FileSpreadsheet, FileText } from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * PageShell
 *
 * Props:
 *  title        : string
 *  description  : string
 *  addLabel     : string | null   — if null, no Add button is shown
 *  onAdd        : () => void
 *  searchValue  : string
 *  onSearch     : (val: string) => void
 *  searchPlaceholder : string
 *  filters      : Array<{
 *    key      : string,
 *    label    : string,
 *    type     : 'select' | 'date',
 *    options? : Array<{ label: string, value: string }>  — for select
 *  }>
 *  filterValues : object   — { [key]: value }
 *  onFilterChange: (key, value) => void
 *  onFilterReset : () => void
 *  exportFormats : Array<'csv' | 'pdf' | 'excel'>  — default ['csv']
 *  onExport     : (format: string) => void
 *  children     : ReactNode  — the DataTable goes here
 */
export function PageShell({
  title,
  description,
  addLabel = null,
  onAdd,
  searchValue = '',
  onSearch,
  searchPlaceholder = 'Search…',
  filters = [],
  filterValues = {},
  onFilterChange,
  onFilterReset,
  exportFormats = ['excel', 'pdf'],
  onExport,
  children,
}) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const exportRef = useRef(null);

  // Close export dropdown on outside click
  useEffect(() => {
    const handler = (e) => { if (exportRef.current && !exportRef.current.contains(e.target)) setExportOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const activeFilterCount = Object.values(filterValues).filter(v => v && v !== '').length;

  const formatLabel = { excel: 'Excel (.xlsx)', pdf: 'PDF' };
  const formatIcon  = { excel: FileSpreadsheet, pdf: FileText };

  return (
    <div className="animate-fade-in space-y-5">
      {/* ── Title row ──────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--foreground)]">{title}</h1>
          {description && (
            <p className="text-sm text-[var(--muted-foreground)] mt-0.5">{description}</p>
          )}
        </div>
        {addLabel && (
          <button
            onClick={onAdd}
            className="flex-shrink-0 flex items-center gap-2 px-4 py-2 bg-theme-500 hover:bg-theme-500/90 text-white text-sm font-bold rounded-xl transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            {addLabel}
          </button>
        )}
      </div>

      {/* ── Toolbar ────────────────────────────────────────────────────── */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl relative z-10">
        {/* Search + actions row */}
        <div className="flex items-center gap-2 px-3 py-2.5">
          {/* Search */}
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted-foreground)] pointer-events-none" />
            <input
              type="text"
              value={searchValue}
              onChange={e => onSearch?.(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full h-9 pl-9 pr-9 text-sm bg-[var(--input-background)] border border-[var(--border)] rounded-lg text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-theme-500/30 focus:border-theme-500 transition-colors"
            />
            {searchValue && (
              <button
                onClick={() => onSearch?.('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filter toggle */}
          {filters.length > 0 && (
            <button
              onClick={() => setFiltersOpen(v => !v)}
              className={cn(
                'flex-shrink-0 flex items-center gap-1.5 h-9 px-3 rounded-lg text-sm font-semibold border transition-colors',
                filtersOpen || activeFilterCount > 0
                  ? 'bg-theme-500/10 border-theme-500/30 text-theme-500'
                  : 'bg-[var(--input-background)] border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
              )}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">Filters</span>
              {activeFilterCount > 0 && (
                <span className="ml-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-theme-500 text-white text-[10px] font-black flex items-center justify-center leading-none">
                  {activeFilterCount}
                </span>
              )}
            </button>
          )}

          {/* Export — only when a handler is wired (avoids silent no-op) */}
          {typeof onExport === 'function' && (
            <div ref={exportRef} className="relative flex-shrink-0">
              <button
                type="button"
                onClick={() => setExportOpen((v) => !v)}
                className={cn(
                  'flex items-center gap-1.5 h-9 px-3 rounded-lg text-sm font-semibold border transition-colors',
                  exportOpen
                    ? 'bg-[var(--muted)] border-[var(--border)] text-[var(--foreground)]'
                    : 'bg-[var(--input-background)] border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
                )}
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Export</span>
                <ChevronDown className={cn('w-3.5 h-3.5 transition-transform', exportOpen && 'rotate-180')} />
              </button>
              {exportOpen && (
                <div className="absolute right-0 top-full mt-1.5 w-44 bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-xl z-20 overflow-hidden animate-fade-in">
                  {exportFormats.map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => {
                        onExport(fmt);
                        setExportOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors"
                    >
                      {(() => {
                        const Icon = formatIcon[fmt];
                        return Icon ? <Icon className="w-4 h-4 text-[var(--muted-foreground)]" /> : null;
                      })()}
                      <span className="font-medium">{formatLabel[fmt] ?? fmt}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Filters panel (slides open) ─────────────────────────────── */}
        {filtersOpen && filters.length > 0 && (
          <div className="border-t border-[var(--border)] px-3 py-3 bg-[var(--muted)]/30 flex flex-wrap items-end gap-3">
            {filters.map(filter => (
              <div key={filter.key} className="flex flex-col gap-1 min-w-[160px]">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">
                  {filter.label}
                </label>
                {filter.type === 'select' ? (
                  <select
                    value={filterValues[filter.key] ?? ''}
                    onChange={e => onFilterChange?.(filter.key, e.target.value)}
                    className="h-8 px-2.5 text-sm bg-[var(--card)] border border-[var(--border)] rounded-lg text-[var(--foreground)] focus:outline-none focus:ring-1 focus:ring-theme-500"
                  >
                    <option value="">All</option>
                    {filter.options?.map(o => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="date"
                    value={filterValues[filter.key] ?? ''}
                    onChange={e => onFilterChange?.(filter.key, e.target.value)}
                    className="h-8 px-2.5 text-sm bg-[var(--card)] border border-[var(--border)] rounded-lg text-[var(--foreground)] focus:outline-none focus:ring-1 focus:ring-theme-500"
                  />
                )}
              </div>
            ))}

            {/* Reset */}
            {activeFilterCount > 0 && (
              <button
                onClick={() => { onFilterReset?.(); }}
                className="flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold text-destructive hover:bg-destructive/10 border border-destructive/30 transition-colors self-end"
              >
                <X className="w-3.5 h-3.5" />
                Reset filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── Table ──────────────────────────────────────────────────────── */}
      {children}
    </div>
  );
}
