import { useId, useRef, useState } from 'react';
import { Loader2, MapPin } from 'lucide-react';
import { cn } from '../../lib/utils';
import { inputClassName } from '../forms/FormField';
import { useAddressSearch } from '../../hooks/queries/useAddressSearch';

/**
 * @param {{
 *   value: string,
 *   onChange: (value: string) => void,
 *   onSelect?: (result: { label: string, shortLabel: string, latitude: number, longitude: number }) => void,
 *   hasError?: boolean,
 *   placeholder?: string,
 *   disabled?: boolean,
 * }} props
 */
export default function AddressAutocomplete({
  value,
  onChange,
  onSelect,
  hasError = false,
  placeholder = 'Start typing street, plot, or building name…',
  disabled = false,
}) {
  const listId = useId();
  const rootRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [suppressSearch, setSuppressSearch] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const trimmed = value?.trim() ?? '';
  const {
    data: results = [],
    isFetching,
    isError,
    error,
    isFetched,
    isDebouncing,
  } = useAddressSearch({
    query: value,
    enabled: !suppressSearch,
  });

  const loading = isDebouncing || isFetching;
  const showResults = open && !loading && results.length > 0;

  const pickResult = (result) => {
    setSuppressSearch(true);
    onChange(result.shortLabel || result.label);
    onSelect?.(result);
    setOpen(false);
    setActiveIndex(-1);
  };

  const searchError =
    isError && trimmed.length >= 3 && !suppressSearch
      ? (() => {
          const message = error?.message ?? '';
          return message && !/failed to fetch|network error/i.test(message)
            ? message
            : 'Could not search addresses. Check your connection and try again.';
        })()
      : '';

  const noResultsError =
    !loading && isFetched && !results.length && trimmed.length >= 3 && !suppressSearch
      ? 'No matching addresses found. Try a more specific name or place the pin on the map.'
      : '';

  const onKeyDown = (event) => {
    if (!showResults) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((i) => (i + 1) % results.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((i) => (i <= 0 ? results.length - 1 : i - 1));
    } else if (event.key === 'Enter' && activeIndex >= 0) {
      event.preventDefault();
      pickResult(results[activeIndex]);
    } else if (event.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  return (
    <div
      ref={rootRef}
      className="relative"
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget)) {
          setOpen(false);
        }
      }}
    >
      <div className="relative">
        <input
          type="text"
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          autoComplete="off"
          role="combobox"
          aria-expanded={showResults}
          aria-controls={listId}
          aria-autocomplete="list"
          onChange={(e) => {
            setSuppressSearch(false);
            setActiveIndex(-1);
            onChange(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            if (results.length) setOpen(true);
          }}
          onKeyDown={onKeyDown}
          className={cn(inputClassName(hasError), 'pr-10')}
        />
        {loading && (
          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-[var(--muted-foreground)] pointer-events-none" />
        )}
      </div>

      {showResults && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-50 mt-1 w-full max-h-56 overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-lg py-1"
        >
          {results.map((result, index) => (
            <li key={result.id} role="option" aria-selected={index === activeIndex}>
              <button
                type="button"
                className={cn(
                  'w-full text-left px-3 py-2.5 flex items-start gap-2.5 transition-colors',
                  index === activeIndex ? 'bg-theme-500/10' : 'hover:bg-[var(--muted)]',
                )}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pickResult(result)}
                onMouseEnter={() => setActiveIndex(index)}
              >
                <MapPin className="w-4 h-4 text-theme-500 flex-shrink-0 mt-0.5" />
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-[var(--foreground)] line-clamp-1">
                    {result.shortLabel}
                  </span>
                  <span className="block text-[11px] text-[var(--muted-foreground)] line-clamp-2 mt-0.5">
                    {result.label}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {!loading && (searchError || noResultsError) && (
        <p className="text-[10px] text-destructive mt-1.5">{searchError || noResultsError}</p>
      )}

      {!loading && !searchError && !noResultsError && trimmed.length > 0 && trimmed.length < 3 && (
        <p className="text-[10px] text-[var(--muted-foreground)] mt-1.5">
          Type at least 3 characters to see address suggestions.
        </p>
      )}
    </div>
  );
}
