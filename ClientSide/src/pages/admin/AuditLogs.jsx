import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Download } from 'lucide-react'
import PageHeader from '../../components/admin/PageHeader.jsx'
import FilterBar from '../../components/admin/FilterBar.jsx'
import DataTable from '../../components/admin/DataTable.jsx'
import SideDrawer from '../../components/admin/SideDrawer.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import Button from '../../components/ui/Button.jsx'
import ActionChip from '../../components/admin/audit/ActionChip.jsx'
import EntityCell from '../../components/admin/audit/EntityCell.jsx'
import AuditDetail from '../../components/admin/audit/AuditDetail.jsx'
import auditApi, { ENTITY_TYPES } from '../../api/admin/audit.api.js'
import { formatDate } from '../../utils/formatDate.js'

const PAGE_SIZE = 15

const ADMIN_OPTIONS = [
  { value: 'all', label: 'All admins' },
  { value: 'Admin', label: 'Admin' },
  { value: 'Fatima Sheikh', label: 'Fatima Sheikh' },
  { value: 'Usman Tariq', label: 'Usman Tariq' },
]

const ACTION_OPTIONS = [
  { value: 'all', label: 'All actions' },
  { value: 'create', label: 'Create' },
  { value: 'update', label: 'Update' },
  { value: 'approve', label: 'Approve' },
  { value: 'reject', label: 'Reject / Deactivate' },
  { value: 'adjust', label: 'Adjust' },
  { value: 'login', label: 'Login' },
]

const EMPTY_DATE_RANGE = { from: '', to: '' }

const buildCsv = (rows) => {
  const headers = ['Date', 'Admin', 'Action', 'Action type', 'Entity type', 'Entity', 'Entity ID', 'IP', 'Summary']
  const escape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`
  const lines = [headers.map(escape).join(',')]
  for (const row of rows) {
    lines.push([
      formatDate(row.createdAt, { hour: 'numeric', minute: '2-digit' }),
      row.who,
      row.action,
      row.actionType,
      row.entityType,
      row.entity,
      row.entityId,
      row.ip,
      row.summary,
    ].map(escape).join(','))
  }
  return lines.join('\n')
}

export default function AuditLogs() {
  const [search, setSearch] = useState('')
  const [adminUser, setAdminUser] = useState('all')
  const [actionType, setActionType] = useState('all')
  const [entityType, setEntityType] = useState('all')
  const [dateRange, setDateRange] = useState(EMPTY_DATE_RANGE)
  const [sort, setSort] = useState({ key: 'createdAt', dir: 'desc' })
  const [page, setPage] = useState(1)
  const [drawerId, setDrawerId] = useState(null)

  const filters = {
    search,
    adminUser,
    actionType,
    entityType,
    dateFrom: dateRange.from,
    dateTo: dateRange.to,
    sortKey: sort.key,
    sortDir: sort.dir,
  }

  const query = useQuery({
    queryKey: ['admin', 'audit', 'list', filters, page],
    queryFn: () => auditApi.listAudit(filters, { page, pageSize: PAGE_SIZE }),
  })

  const detailQuery = useQuery({
    queryKey: ['admin', 'audit', 'detail', drawerId],
    queryFn: () => auditApi.getAudit(drawerId),
    enabled: Boolean(drawerId),
  })

  const changeFilter = (setter) => (value) => {
    setter(value)
    setPage(1)
  }

  const resetFilters = () => {
    setSearch('')
    setAdminUser('all')
    setActionType('all')
    setEntityType('all')
    setDateRange(EMPTY_DATE_RANGE)
    setPage(1)
  }

  const handleExport = async () => {
    try {
      const { rows } = await auditApi.listAudit(filters, { page: 1, pageSize: Number.MAX_SAFE_INTEGER })
      const blob = new Blob([buildCsv(rows)], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `audit-logs-${new Date().toISOString().slice(0, 10)}.csv`
      link.click()
      URL.revokeObjectURL(url)
      toast.success('CSV exported')
    } catch (error) {
      toast.error(error.message || 'Could not export CSV')
    }
  }

  const columns = [
    {
      key: 'createdAt',
      label: 'Date / time',
      sortable: true,
      render: (r) => (
        <span className="text-xs text-neutral-500">
          {formatDate(r.createdAt, { hour: 'numeric', minute: '2-digit' })}
        </span>
      ),
    },
    { key: 'who', label: 'Admin', sortable: true, render: (r) => <span className="text-sm font-medium text-neutral-700">{r.who}</span> },
    {
      key: 'action',
      label: 'Action',
      sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2">
          <ActionChip type={r.actionType} />
          <span className="text-xs text-neutral-600">{r.action}</span>
        </div>
      ),
    },
    { key: 'entity', label: 'Entity', render: (r) => <EntityCell type={r.entityType} name={r.entity} entityId={r.entityId} /> },
    { key: 'summary', label: 'Summary', render: (r) => <span className="text-xs text-neutral-500">{r.summary}</span> },
    { key: 'ip', label: 'IP', render: (r) => <span className="font-mono text-xs text-neutral-500">{r.ip ?? '—'}</span> },
    { key: 'actions', label: 'Actions', render: (r) => <Button variant="ghost" size="sm" onClick={() => setDrawerId(r.id)}>View</Button> },
  ]

  return (
    <div className="space-y-6">
      <PageHeader title="Audit Logs" subtitle="A read-only record of every admin action taken on the platform." />

      <FilterBar
        search={search}
        onSearchChange={changeFilter(setSearch)}
        searchPlaceholder="Search action, entity, or admin"
        filters={[
          { key: 'adminUser', label: 'Admin', value: adminUser, options: ADMIN_OPTIONS, onChange: changeFilter(setAdminUser) },
          { key: 'actionType', label: 'Action type', value: actionType, options: ACTION_OPTIONS, onChange: changeFilter(setActionType) },
          { key: 'entityType', label: 'Entity type', value: entityType, options: ENTITY_TYPES, onChange: changeFilter(setEntityType) },
        ]}
        dateRange={dateRange}
        onDateRangeChange={changeFilter(setDateRange)}
        onReset={resetFilters}
      />

      <div className="flex justify-end">
        <Button variant="outline" size="sm" onClick={handleExport} disabled={query.isPending}>
          <Download size={14} /> Export CSV
        </Button>
      </div>

      {query.isError && (
        <div className="flex flex-col items-start gap-3 rounded-2xl border border-error-200 bg-error-50 p-5">
          <p className="text-sm font-semibold text-error-700">Could not load audit logs.</p>
          <Button variant="outline" size="sm" onClick={() => query.refetch()}>Try again</Button>
        </div>
      )}

      {!query.isError && (
        <>
          <DataTable
            columns={columns}
            rows={query.data?.rows ?? []}
            rowKey="id"
            loading={query.isPending}
            emptyTitle="No audit entries"
            emptyDescription="No entries match your filters."
            pageSize={PAGE_SIZE}
            serverPaging={{
              page: query.data?.page ?? page,
              pageCount: query.data?.pageCount ?? 1,
              total: query.data?.total ?? 0,
              sort,
              onPageChange: setPage,
              onSortChange: setSort,
            }}
          />
          <p className="text-xs font-medium text-neutral-400">Audit logs cannot be edited or deleted.</p>
        </>
      )}

      <SideDrawer open={Boolean(drawerId)} onClose={() => setDrawerId(null)} title="Audit entry">
        {detailQuery.isPending && <Skeleton className="h-96 w-full rounded-2xl" />}
        {detailQuery.isError && (
          <div className="rounded-2xl border border-error-200 bg-error-50 p-4 text-sm text-error-700">
            Could not load this entry.
            <div className="mt-3">
              <Button variant="outline" size="sm" onClick={() => detailQuery.refetch()}>Try again</Button>
            </div>
          </div>
        )}
        {detailQuery.data && <AuditDetail entry={detailQuery.data} />}
      </SideDrawer>
    </div>
  )
}
