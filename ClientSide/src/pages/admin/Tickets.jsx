import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import PageHeader from '../../components/admin/PageHeader.jsx'
import FilterBar from '../../components/admin/FilterBar.jsx'
import DataTable from '../../components/admin/DataTable.jsx'
import Button from '../../components/ui/Button.jsx'
import TicketStatusTabs, { TABS } from '../../components/admin/tickets/TicketStatusTabs.jsx'
import { TicketColumns } from '../../components/admin/tickets/TicketTableColumns.jsx'
import ticketsApi from '../../api/admin/tickets.api.js'

const PAGE_SIZE = 12

const CATEGORY_OPTIONS = [
  { value: 'all', label: 'All categories' },
  { value: 'Payment', label: 'Payment' },
  { value: 'Withdrawal', label: 'Withdrawal' },
  { value: 'Task', label: 'Task' },
  { value: 'Package', label: 'Package' },
  { value: 'Other', label: 'Other' },
]

const ASSIGN_OPTIONS = [
  { value: 'all', label: 'Anyone' },
  { value: 'unassigned', label: 'Unassigned' },
  { value: 'me', label: 'Assigned to me' },
  { value: 'adm_002', label: 'Fatima Sheikh' },
  { value: 'adm_003', label: 'Usman Tariq' },
]

const EMPTY_DATE_RANGE = { from: '', to: '' }

export default function Tickets() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('all')
  const [category, setCategory] = useState('all')
  const [assignedTo, setAssignedTo] = useState('all')
  const [dateRange, setDateRange] = useState(EMPTY_DATE_RANGE)
  const [page, setPage] = useState(1)

  const filters = {
    search,
    tab,
    category,
    assignedTo,
    dateFrom: dateRange.from,
    dateTo: dateRange.to,
  }

  const query = useQuery({
    queryKey: ['admin', 'tickets', 'list', filters, page],
    queryFn: () => ticketsApi.list(filters, { page, pageSize: PAGE_SIZE }),
  })

  const changeFilter = (setter) => (value) => {
    setter(value)
    setPage(1)
  }

  const resetFilters = () => {
    setSearch('')
    setCategory('all')
    setAssignedTo('all')
    setDateRange(EMPTY_DATE_RANGE)
    setPage(1)
  }

  const columns = TicketColumns({ onView: (ticket) => navigate(`/admin/tickets/${ticket.id}`) })

  return (
    <div className="space-y-6">
      <PageHeader title="Support Tickets" subtitle="Reply to user tickets, update status, and assign tickets to yourself." />

      <TicketStatusTabs active={tab} counts={query.data?.counts} onChange={changeFilter(setTab)} />

      <FilterBar
        search={search}
        onSearchChange={changeFilter(setSearch)}
        searchPlaceholder="Search ticket no, subject, or user"
        filters={[
          { key: 'category', label: 'Category', value: category, options: CATEGORY_OPTIONS, onChange: changeFilter(setCategory) },
          { key: 'assignedTo', label: 'Assigned to', value: assignedTo, options: ASSIGN_OPTIONS, onChange: changeFilter(setAssignedTo) },
        ]}
        dateRange={dateRange}
        onDateRangeChange={changeFilter(setDateRange)}
        onReset={resetFilters}
      />

      {query.isError && (
        <div className="flex flex-col items-start gap-3 rounded-2xl border border-error-200 bg-error-50 p-5">
          <p className="text-sm font-semibold text-error-700">Could not load tickets.</p>
          <Button variant="outline" size="sm" onClick={() => query.refetch()}>Try again</Button>
        </div>
      )}

      {!query.isError && (
        <DataTable
          columns={columns}
          rows={query.data?.rows ?? []}
          rowKey="id"
          loading={query.isPending}
          emptyTitle="No tickets"
          emptyDescription="No tickets match your filters."
          pageSize={PAGE_SIZE}
          serverPaging={{
            page: query.data?.page ?? page,
            pageCount: query.data?.pageCount ?? 1,
            total: query.data?.total ?? 0,
            onPageChange: setPage,
          }}
        />
      )}
    </div>
  )
}
