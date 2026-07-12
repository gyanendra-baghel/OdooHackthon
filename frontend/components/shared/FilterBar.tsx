'use client';

import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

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
        <Input
          type="search"
          placeholder={searchPlaceholder}
          value={search ?? ''}
          onChange={(e) => onSearch(e.target.value)}
          className="w-64"
        />
      )}
      {filters.map((f) => (
        <Select key={f.key} value={values[f.key] || 'all'} onValueChange={(value) => onChange(f.key, value === 'all' ? '' : value)}>
          <SelectTrigger className="min-w-40">
            <SelectValue placeholder={`${f.label}: All`} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{f.label}: All</SelectItem>
          {f.options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
          </SelectContent>
        </Select>
      ))}
    </div>
  );
}
