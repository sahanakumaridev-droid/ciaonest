import Select from 'react-select';
import { useMemo } from 'react';
import { cn } from '../../lib/utils';

function readCssVar(name, fallback) {
  if (typeof window === 'undefined') return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

function buildSelectStyles(hasError) {
  return {
    control: (base, state) => ({
      ...base,
      minHeight: '2.5rem',
      backgroundColor: readCssVar('--input-background', '#f3f3f5'),
      borderColor: hasError
        ? readCssVar('--destructive', '#d4183d')
        : state.isFocused
          ? '#A51C30'
          : readCssVar('--border', 'rgba(0,0,0,0.1)'),
      borderRadius: '0.5rem',
      boxShadow: state.isFocused ? '0 0 0 2px rgba(165, 28, 48, 0.3)' : 'none',
      ':hover': {
        borderColor: hasError
          ? readCssVar('--destructive', '#d4183d')
          : state.isFocused
            ? '#A51C30'
            : readCssVar('--border', 'rgba(0,0,0,0.1)'),
      },
    }),
    valueContainer: (base) => ({
      ...base,
      padding: '2px 8px',
      gap: 4,
    }),
    multiValue: (base) => ({
      ...base,
      backgroundColor: 'rgba(165, 28, 48, 0.12)',
      borderRadius: '0.375rem',
      border: '1px solid rgba(165, 28, 48, 0.25)',
    }),
    multiValueLabel: (base) => ({
      ...base,
      color: '#A51C30',
      fontSize: '11px',
      fontWeight: 600,
      padding: '2px 4px',
    }),
    multiValueRemove: (base) => ({
      ...base,
      color: '#A51C30',
      borderRadius: '0 0.375rem 0.375rem 0',
      ':hover': {
        backgroundColor: 'rgba(165, 28, 48, 0.2)',
        color: '#8f1829',
      },
    }),
    placeholder: (base) => ({
      ...base,
      color: readCssVar('--muted-foreground', '#717182'),
      fontSize: '0.875rem',
    }),
    input: (base) => ({
      ...base,
      color: readCssVar('--foreground', '#1a1a1a'),
      margin: 0,
      padding: 0,
    }),
    menu: (base) => ({
      ...base,
      backgroundColor: readCssVar('--popover', '#ffffff'),
      border: `1px solid ${readCssVar('--border', 'rgba(0,0,0,0.1)')}`,
      borderRadius: '0.75rem',
      overflow: 'hidden',
      boxShadow: '0 12px 40px rgba(0,0,0,0.18)',
      zIndex: 40,
    }),
    menuList: (base) => ({
      ...base,
      padding: 4,
      maxHeight: 240,
    }),
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isSelected
        ? 'rgba(165, 28, 48, 0.14)'
        : state.isFocused
          ? readCssVar('--muted', '#ececf0')
          : 'transparent',
      color: state.isSelected
        ? '#A51C30'
        : readCssVar('--foreground', '#1a1a1a'),
      fontSize: '0.875rem',
      fontWeight: state.isSelected ? 600 : 500,
      borderRadius: '0.5rem',
      cursor: 'pointer',
      ':active': {
        backgroundColor: 'rgba(165, 28, 48, 0.18)',
      },
    }),
    indicatorSeparator: () => ({ display: 'none' }),
    dropdownIndicator: (base, state) => ({
      ...base,
      color: readCssVar('--muted-foreground', '#717182'),
      padding: '0 10px',
      transition: 'transform 0.15s ease',
      transform: state.selectProps.menuIsOpen ? 'rotate(180deg)' : undefined,
      ':hover': {
        color: readCssVar('--foreground', '#1a1a1a'),
      },
    }),
    clearIndicator: (base) => ({
      ...base,
      color: readCssVar('--muted-foreground', '#717182'),
      padding: '0 4px',
      ':hover': {
        color: readCssVar('--foreground', '#1a1a1a'),
      },
    }),
    loadingIndicator: (base) => ({
      ...base,
      color: '#A51C30',
    }),
    noOptionsMessage: (base) => ({
      ...base,
      color: readCssVar('--muted-foreground', '#717182'),
      fontSize: '0.8125rem',
    }),
  };
}

/**
 * Theme-aware searchable multi-select built on react-select.
 *
 * @param {{
 *   options: Array<{ value: string, label: string }>,
 *   value?: string[],
 *   onChange: (values: string[]) => void,
 *   placeholder?: string,
 *   isDisabled?: boolean,
 *   isLoading?: boolean,
 *   hasError?: boolean,
 *   className?: string,
 *   noOptionsMessage?: string | ((obj: { inputValue: string }) => string),
 * }} props
 */
export default function SearchableMultiSelect({
  options,
  value = [],
  onChange,
  placeholder = 'Search and select…',
  isDisabled = false,
  isLoading = false,
  hasError = false,
  className,
  noOptionsMessage = 'No options found',
}) {
  const selected = options.filter((opt) =>
    (value ?? []).some((id) => String(id) === String(opt.value)),
  );

  const styles = useMemo(() => buildSelectStyles(hasError), [hasError]);

  return (
    <Select
      isMulti
      isSearchable
      isClearable
      closeMenuOnSelect={false}
      hideSelectedOptions={false}
      options={options}
      value={selected}
      onChange={(next) => onChange((next ?? []).map((opt) => String(opt.value)))}
      placeholder={placeholder}
      isDisabled={isDisabled}
      isLoading={isLoading}
      className={cn('react-select-container text-sm', className)}
      classNamePrefix="react-select"
      styles={styles}
      noOptionsMessage={
        typeof noOptionsMessage === 'function'
          ? noOptionsMessage
          : () => noOptionsMessage
      }
    />
  );
}
