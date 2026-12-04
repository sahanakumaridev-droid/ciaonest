import { useState, useMemo } from 'react';

/**
 * useTableState
 * Handles search + filters for a data array.
 *
 * searchKeys : string[]  — row fields to search across
 * filterKey  : object    — { [filterKey]: rowKey }  mapping filter → row field
 *              special keys 'joinedFrom' / 'joinedTo' do date range on row.joined
 */
export function useTableState(data, searchKeys = [], filterKeyMap = {}, initialFilters = {}) {
  const [search, setSearch]       = useState('');
  const [filters, setFilters]     = useState(initialFilters);

  const setFilter  = (key, value) => setFilters(prev => ({ ...prev, [key]: value }));
  const resetFilters = ()          => setFilters({});

  const filtered = useMemo(() => {
    let rows = data;

    // Search
    if (search.trim()) {
      const q = search.toLowerCase();
      rows = rows.filter(row =>
        searchKeys.some(k => String(row[k] ?? '').toLowerCase().includes(q))
      );
    }

    // Filters
    Object.entries(filters).forEach(([fk, fv]) => {
      if (!fv) return;
      // Generic date-range: keys ending in "From" / "To"
      // filterKeyMap value '__dateFrom_<field>' / '__dateTo_<field>' → use that field
      // OR legacy exact keys joinedFrom/joinedTo
      if (fk === 'joinedFrom' || fk.endsWith('From')) {
        const field = filterKeyMap[fk]?.startsWith('__dateFrom_')
          ? filterKeyMap[fk].replace('__dateFrom_', '')
          : 'joined';
        rows = rows.filter(r => (r[field] ?? '') >= fv);
      } else if (fk === 'joinedTo' || fk.endsWith('To')) {
        const field = filterKeyMap[fk]?.startsWith('__dateTo_')
          ? filterKeyMap[fk].replace('__dateTo_', '')
          : 'joined';
        rows = rows.filter(r => (r[field] ?? '') <= fv);
      } else {
        const rowKey = filterKeyMap[fk] ?? fk;
        rows = rows.filter(r => String(r[rowKey]) === fv);
      }
    });

    return rows;
  }, [data, search, filters]);

  return { search, setSearch, filters, setFilter, resetFilters, filtered };
}
