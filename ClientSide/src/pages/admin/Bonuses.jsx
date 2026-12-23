import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Copy } from 'lucide-react'
import PageHeader from '../../components/admin/PageHeader.jsx'
import FilterBar from '../../components/admin/FilterBar.jsx'
import DataTable from '../../components/admin/DataTable.jsx'
import SideDrawer from '../../components/admin/SideDrawer.jsx'
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx'
import StatusBadge from '../../components/common/StatusBadge.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import Button from '../../components/ui/Button.jsx'
import bonusesApi from '../../api/admin/bonuses.api.js'
import RulesExplainer from '../../components/admin/bonuses/RulesExplainer.jsx'
import BonusForm from '../../components/admin/bonuses/BonusForm.jsx'
import GrantsDrawer from '../../components/admin/bonuses/GrantsDrawer.jsx'

const STATUS_TABS = [
  { value: 'active', label: 'Active' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'expired', label: 'Expired' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'all', label: 'All' },
]

const TYPE_OPTIONS = [
  { value: 'all', label: 'All types' },
  { value: 'fixed', label: 'Fixed' },
  { value: 'task_based', label: 'Task-Based' },
]

const PACKAGE_OPTIONS = [
  { value: 'all', label: 'All packages' },
  { value: 'All packages', label: 'All packages' },
  { value: 'Plan 1', label: 'Plan 1' },
  { value: 'Plan 2', label: 'Plan 2' },
  { value: 'Plan 3', label: 'Plan 3' },
  { value: 'Plan 4', label: 'Plan 4' },
]

const formatRs = (value) => `Rs. ${Number(value || 0).toLocaleString()}`

export default function Bonuses() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [type, setType] = useState('all')
  const [packageFilter, setPackageFilter] = useState('all')
  const [dateRange, setDateRange] = useState({ from: '', to: '' })
  const [statusTab, setStatusTab] = useState('active')
  const [drawerMode, setDrawerMode] = useState(null)
  const [editInitial, setEditInitial] = useState(null)
  const [grantsBonus, setGrantsBonus] = useState(null)
  const [confirmToggle, setConfirmToggle] = useState(null)

  const query = useQuery({ queryKey: ['admin', 'bonuses'], queryFn: bonusesApi.list })

  const counts = useMemo(() => {
    const rows = query.data || []
    return {
      active: rows.filter((r) => r.computedStatus === 'active').length,
      scheduled: rows.filter((r) => r.computedStatus === 'scheduled').length,
      expired: rows.filter((r) => r.computedStatus === 'expired').length,
      inactive: rows.filter((r) => r.computedStatus === 'inactive').length,
      all: rows.length,
    }
  }, [query.data])

  const filtered = useMemo(() => {
    const rows = query.data || []
    const term = search.trim().toLowerCase()
    return rows.filter((entry) => {
      const matchSearch = !term || entry.name.toLowerCase().includes(term)
      const matchType = type === 'all' || entry.type === type
      const matchPackage = packageFilter === 'all' || entry.package === packageFilter
      const matchStatus = statusTab === 'all' || entry.computedStatus === statusTab
      const entryDate = entry.startDate
      const matchFrom = !dateRange.from || entryDate >= dateRange.from
      const matchTo = !dateRange.to || entryDate <= dateRange.to
      return matchSearch && matchType && matchPackage && matchStatus && matchFrom && matchTo
    })
  }, [query.data, search, type, packageFilter, statusTab, dateRange])

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'bonuses'] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] })
  }

  const createMutation = useMutation({
    mutationFn: bonusesApi.create,
    onSuccess: () => { invalidateAll(); setDrawerMode(null); toast.success('Bonus created') },
    onError: (error) => toast.error(error.message || 'Unable to create bonus'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, values }) => bonusesApi.update(id, values),
    onSuccess: () => { invalidateAll(); setDrawerMode(null); toast.success('Bonus updated') },
    onError: (error) => toast.error(error.message || 'Unable to update bonus'),
  })

  const duplicateMutation = useMutation({
    mutationFn: bonusesApi.duplicate,
    onSuccess: () => { invalidateAll(); toast.success('Bonus duplicated') },
    onError: (error) => toast.error(error.message || 'Unable to duplicate'),
  })

  const toggleMutation = useMutation({
    mutationFn: ({ id, status }) => bonusesApi.setStatus(id, status),
    onSuccess: () => { invalidateAll(); setConfirmToggle(null); toast.success('Status updated') },
    onError: (error) => toast.error(error.message || 'Unable to update status'),
  })

  const busy = createMutation.isPending || updateMutation.isPending || duplicateMutation.isPending || toggleMutation.isPending

  const openCreate = () => { setEditInitial(null); setDrawerMode('create') }
  const openEdit = (row) => { setEditInitial(row); setDrawerMode('edit') }

  const columns = [
    { key: 'name', label: 'Name', sortable: true, render: (row) => <span className="text-sm font-medium text-neutral-800">{row.name}</span> },
    { key: 'type', label: 'Type', render: (row) => <span className="text-sm text-neutral-700">{row.type === 'task_based' ? 'Task-Based' : 'Fixed'}</span> },
    { key: 'amount', label: 'Amount', align: 'right', sortable: true, render: (row) => formatRs(row.amount) },
    { key: 'package', label: 'Package', render: (row) => <span className="text-xs text-neutral-600">{row.package}</span> },
    { key: 'startDate', label: 'Start', render: (row) => <span className="text-xs text-neutral-500">{row.startDate}</span> },
    { key: 'endDate', label: 'End', render: (row) => <span className="text-xs text-neutral-500">{row.endDate}</span> },
    { key: 'durationDays', label: 'Duration', align: 'center', render: (row) => <span className="text-xs text-neutral-600">{row.durationDays}d</span> },
    { key: 'requiredTasks', label: 'Req. tasks', align: 'center', render: (row) => <span className="text-xs text-neutral-600">{row.requiredTasks}</span> },
    { key: 'maxLimit', label: 'Max limit', render: (row) => (
      <span className="text-xs text-neutral-600">
        {row.maxLimit.totalPayout || row.maxLimit.perUser ? `Rs. ${(row.maxLimit.totalPayout || 0).toLocaleString()} / ${(row.maxLimit.perUser || 0).toLocaleString()}` : 'Unlimited'}
      </span>
    ) },
    { key: 'grantedCount', label: 'Granted', align: 'right', render: (row) => <span className="text-xs text-neutral-600">{row.grantedCount} / {formatRs(row.totalPaid)}</span> },
    { key: 'computedStatus', label: 'Status', render: (row) => <StatusBadge status={row.computedStatus} /> },
    { key: 'actions', label: 'Actions', render: (row) => (
      <div className="flex items-center gap-1.5">
        <Button variant="ghost" size="sm" onClick={() => openEdit(row)}>Edit</Button>
        <Button variant="ghost" size="sm" aria-label="Duplicate" onClick={() => duplicateMutation.mutate(row.id)}>
          <Copy size={14} />
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setGrantsBonus(row)}>View grants</Button>
        {row.grantedCount > 0 ? (
          <Button
            variant="ghost"
            size="sm"
            className={row.status === 'active' ? 'text-error-600' : 'text-success-600'}
            disabled={busy}
            onClick={() => setConfirmToggle({ id: row.id, status: row.status === 'active' ? 'inactive' : 'active', name: row.name, grantedCount: row.grantedCount })}
          >
            {row.status === 'active' ? 'Deactivate' : 'Activate'}
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            className={row.status === 'active' ? 'text-error-600' : 'text-success-600'}
            disabled={busy}
            onClick={() => toggleMutation.mutate({ id: row.id, status: row.status === 'active' ? 'inactive' : 'active' })}
          >
            {row.status === 'active' ? 'Deactivate' : 'Activate'}
          </Button>
        )}
      </div>
    ) },
  ]

  const resetFilters = () => {
    setSearch('')
    setType('all')
    setPackageFilter('all')
    setDateRange({ from: '', to: '' })
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Bonuses" subtitle="Create and manage bonus rules. Changes apply to new activity only." />

      <RulesExplainer />

      <div className="flex justify-end">
        <Button variant="primary" onClick={openCreate}>New bonus</Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setStatusTab(tab.value)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              statusTab === tab.value ? 'bg-primary-700 text-white' : 'bg-white text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            {tab.label} ({counts[tab.value]})
          </button>
        ))}
      </div>

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search bonus name"
        filters={[
          { key: 'type', label: 'Type', value: type, options: TYPE_OPTIONS, onChange: setType },
          { key: 'package', label: 'Package', value: packageFilter, options: PACKAGE_OPTIONS, onChange: setPackageFilter },
        ]}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        onReset={resetFilters}
      />

      {query.isPending && <Skeleton className="h-96 w-full rounded-2xl" />}

      {query.isError && (
        <div className="flex flex-col items-start gap-3 rounded-2xl border border-error-200 bg-error-50 p-5">
          <p className="text-sm font-semibold text-error-700">Could not load bonuses.</p>
          <Button variant="outline" size="sm" onClick={() => query.refetch()}>Try again</Button>
        </div>
      )}

      {!query.isPending && !query.isError && (
        <DataTable
          columns={columns}
          rows={filtered}
          rowKey="id"
          emptyTitle="No bonuses"
          emptyDescription="No bonuses match your filters."
        />
      )}

      <SideDrawer
        open={drawerMode !== null}
        onClose={() => setDrawerMode(null)}
        title={drawerMode === 'edit' ? 'Edit bonus' : 'New bonus'}
      >
        {drawerMode !== null && (
          <BonusForm
            initial={drawerMode === 'edit' ? editInitial : null}
            loading={busy}
            submitLabel={drawerMode === 'edit' ? 'Save changes' : 'Create bonus'}
            onSave={(values) => drawerMode === 'edit'
              ? updateMutation.mutate({ id: editInitial.id, values })
              : createMutation.mutate(values)}
            onCancel={() => setDrawerMode(null)}
          />
        )}
      </SideDrawer>

      <SideDrawer
        open={Boolean(grantsBonus)}
        onClose={() => setGrantsBonus(null)}
        title="Granted bonuses"
        footer={null}
      >
        {grantsBonus && (
          <GrantsDrawerContent
            bonus={grantsBonus}
            onRevoked={() => invalidateAll()}
          />
        )}
      </SideDrawer>

      <ConfirmDialog
        open={Boolean(confirmToggle)}
        onClose={() => setConfirmToggle(null)}
        onConfirm={() => toggleMutation.mutate({ id: confirmToggle?.id, status: confirmToggle?.status })}
        loading={toggleMutation.isPending}
        title={`${confirmToggle?.status === 'inactive' ? 'Activate' : 'Deactivate'} ${confirmToggle?.name}?`}
        message={confirmToggle?.grantedCount > 0
          ? `${confirmToggle.grantedCount} grants already exist and keep their old values. This only affects new activity.`
          : 'No grants exist yet. This changes whether the bonus is available to new users.'}
      />
    </div>
  )
}

function GrantsDrawerContent({ bonus, onRevoked }) {
  const grantsQuery = useQuery({
    queryKey: ['admin', 'bonuses', bonus.id, 'grants'],
    queryFn: () => bonusesApi.getGrants(bonus.id),
    enabled: Boolean(bonus.id),
  })
  if (grantsQuery.isPending) return <Skeleton className="h-40 w-full rounded-2xl" />
  if (grantsQuery.isError) return <p className="text-sm text-error-600">Could not load grants.</p>
  return (
    <GrantsDrawer
      open
      bonus={grantsQuery.data.bonus}
      grants={grantsQuery.data.grants}
      totalPaid={grantsQuery.data.totalPaid}
      onClose={() => {}}
      onRevoked={() => { grantsQuery.refetch(); onRevoked() }}
    />
  )
}
