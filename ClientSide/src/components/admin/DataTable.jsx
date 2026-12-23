/* eslint-disable react/prop-types */
import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import Button from '../ui/Button.jsx'
import Skeleton from '../ui/Skeleton.jsx'
import EmptyState from '../common/EmptyState.jsx'

const compareValues = (a, b) => {
  if (a == null) return 1
  if (b == null) return -1
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return String(a).localeCompare(String(b), undefined, { numeric: true })
}

export default function DataTable({
  columns,
  rows,
  rowKey = 'id',
  loading = false,
  emptyTitle = 'Nothing here yet',
  emptyDescription = '',
  pageSize = 10,
  selectable = false,
  selectedIds = [],
  onSelectionChange,
  serverPaging,
}) {
  const [localSort, setLocalSort] = useState({ key: null, dir: 'asc' })
  const [localPage, setLocalPage] = useState(1)
  const sort = serverPaging?.sort ?? localSort
  const updateSort = serverPaging?.onSortChange ?? setLocalSort
  const page = serverPaging?.page ?? localPage
  const changePage = serverPaging?.onPageChange ?? setLocalPage

  const sortedRows = useMemo(() => {
    if (serverPaging || !sort.key) return rows
    const direction = sort.dir === 'asc' ? 1 : -1
    return [...rows].sort((a, b) => direction * compareValues(a[sort.key], b[sort.key]))
  }, [rows, sort, serverPaging])

  if (loading) {
    return (
      <div className="space-y-2 rounded-2xl border border-neutral-100 bg-white p-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-12 w-full" />
        ))}
      </div>
    )
  }

  if (rows.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />
  }

  const pageCount = serverPaging ? serverPaging.pageCount : Math.max(1, Math.ceil(sortedRows.length / pageSize))
  const currentPage = serverPaging ? page : Math.min(page, pageCount)
  const totalRows = serverPaging ? serverPaging.total : sortedRows.length
  const pageRows = serverPaging ? sortedRows : sortedRows.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const pageIds = pageRows.map((row) => row[rowKey])
  const allOnPageSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id))

  const toggleSort = (key) =>
    updateSort(sort.key === key ? { key, dir: sort.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' })

  const toggleAll = () =>
    onSelectionChange(
      allOnPageSelected
        ? selectedIds.filter((id) => !pageIds.includes(id))
        : [...new Set([...selectedIds, ...pageIds])],
    )

  const toggleOne = (id) =>
    onSelectionChange(selectedIds.includes(id) ? selectedIds.filter((item) => item !== id) : [...selectedIds, id])

  const SortIcon = ({ columnKey }) => {
    if (sort.key !== columnKey) return <ArrowUpDown size={13} className="text-neutral-400" />
    return sort.dir === 'asc' ? <ArrowUp size={13} className="text-primary-700" /> : <ArrowDown size={13} className="text-primary-700" />
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-100 bg-white shadow-sm">
      <div className="max-h-[65vh] overflow-auto">
        <table className="w-full min-w-max text-left text-sm">
          <thead className="sticky top-0 z-10 bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
            <tr>
              {selectable && (
                <th className="w-12 px-4 py-3">
                  <input
                    type="checkbox"
                    aria-label="Select all on this page"
                    checked={allOnPageSelected}
                    onChange={toggleAll}
                    className="h-4 w-4 accent-primary-600"
                  />
                </th>
              )}
              {columns.map((column) => (
                <th key={column.key} className={`px-4 py-3 font-semibold ${column.align === 'right' ? 'text-right' : ''}`}>
                  {column.sortable ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(column.key)}
                      className="inline-flex items-center gap-1.5 uppercase hover:text-neutral-800"
                    >
                      {column.label}
                      <SortIcon columnKey={column.key} />
                    </button>
                  ) : (
                    column.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {pageRows.map((row) => {
              const id = row[rowKey]
              const selected = selectedIds.includes(id)
              return (
                <tr key={id} className={selected ? 'bg-primary-50' : 'transition hover:bg-neutral-50'}>
                  {selectable && (
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        aria-label="Select row"
                        checked={selected}
                        onChange={() => toggleOne(id)}
                        className="h-4 w-4 accent-primary-600"
                      />
                    </td>
                  )}
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={`px-4 py-3 text-neutral-700 ${column.align === 'right' ? 'text-right' : ''}`}
                    >
                      {column.render ? column.render(row) : row[column.key]}
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 px-4 py-3 text-xs text-neutral-500">
        <span>
          {selectable && selectedIds.length > 0 && `${selectedIds.length} selected · `}
          Showing {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, totalRows)} of{' '}
          {totalRows}
        </span>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => changePage(currentPage - 1)}>
            Previous
          </Button>
          <span className="min-w-12 text-center font-semibold text-neutral-700">
            {currentPage} / {pageCount}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage === pageCount}
            onClick={() => changePage(currentPage + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}
