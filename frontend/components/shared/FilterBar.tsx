'use client';

export interface FilterConfig {
  key: string;
  label: string;
  options: { label: string; value: string }[];
}

interface Props {
  filters?: FilterConfig[];
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  search?: string;
  onSearch?: (value: string) => void;
  searchPlaceholder?: string;
}

export default function FilterBar({
  filters = [],
  values,
  onChange,
  search,
  onSearch,
  searchPlaceholder = 'Search...',
}: Props) {
  return (
    <div className="filter-bar">
      {onSearch && (
        <input
          type="search"
          placeholder={searchPlaceholder}
          value={search ?? ''}
          onChange={(e) => onSearch(e.target.value)}
        />
      )}
      {filters.map((f) => (
        <select key={f.key} value={values[f.key] ?? ''} onChange={(e) => onChange(f.key, e.target.value)}>
          <option value="">{f.label}: All</option>
          {f.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ))}
    </div>
  );
}
