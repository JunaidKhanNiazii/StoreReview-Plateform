/* eslint-disable react/prop-types */
import { Search } from 'lucide-react'
import Button from '../ui/Button.jsx'

const fieldClass =
  'h-10 rounded-xl border border-neutral-200 bg-white px-3 text-sm font-normal text-neutral-800 outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100'

export default function FilterBar({
  search,
  onSearchChange,
  searchPlaceholder = 'Search',
  filters = [],
  dateRange,
  onDateRangeChange,
  onReset,
}) {
  return (
    <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-neutral-100 bg-white p-3 shadow-sm">
      {onSearchChange && (
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">{searchPlaceholder}</span>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder}
            className={`${fieldClass} w-full pl-9`}
          />
        </label>
      )}
      {filters.map((filter) => (
        <label key={filter.key} className="flex flex-col gap-1 text-xs font-semibold text-neutral-600">
          {filter.label}
          <select value={filter.value} onChange={(event) => filter.onChange(event.target.value)} className={`${fieldClass} min-w-[140px]`}>
            {filter.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      ))}
      {dateRange && (
        <>
          <label className="flex flex-col gap-1 text-xs font-semibold text-neutral-600">
            From
            <input
              type="date"
              value={dateRange.from}
              onChange={(event) => onDateRangeChange({ ...dateRange, from: event.target.value })}
              className={fieldClass}
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold text-neutral-600">
            To
            <input
              type="date"
              value={dateRange.to}
              onChange={(event) => onDateRangeChange({ ...dateRange, to: event.target.value })}
              className={fieldClass}
            />
          </label>
        </>
      )}
      {onReset && (
        <Button variant="ghost" size="sm" onClick={onReset}>
          Reset
        </Button>
      )}
    </div>
  )
}
