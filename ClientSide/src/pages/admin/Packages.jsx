import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Pencil, Plus, Power } from 'lucide-react'
import { ArrowDown, ArrowUp } from 'lucide-react'
import PageHeader from '../../components/admin/PageHeader.jsx'
import FilterBar from '../../components/admin/FilterBar.jsx'
import DataTable from '../../components/admin/DataTable.jsx'
import SideDrawer from '../../components/admin/SideDrawer.jsx'
import StatusBadge from '../../components/common/StatusBadge.jsx'
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx'
import Button from '../../components/ui/Button.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import packagesApi from '../../api/admin/packages.api.js'
import platformsApi from '../../api/admin/platforms.api.js'
import PackageForm from '../../components/admin/packages/PackageForm.jsx'

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
]

const formatRs = (value) => `Rs. ${Number(value || 0).toLocaleString()}`

export default function Packages() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [confirmTarget, setConfirmTarget] = useState(null)

  const packagesQuery = useQuery({ queryKey: ['admin', 'packages'], queryFn: packagesApi.list })
  const platformsQuery = useQuery({ queryKey: ['admin', 'platforms'], queryFn: platformsApi.list })

  const platforms = platformsQuery.data || []

  const createMutation = useMutation({
    mutationFn: packagesApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'packages'] })
      setDrawerOpen(false)
      toast.success('Package created')
    },
    onError: () => toast.error('Unable to create package'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, input }) => packagesApi.update(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'packages'] })
      setDrawerOpen(false)
      setEditing(null)
      toast.success('Package updated')
    },
    onError: () => toast.error('Unable to update package'),
  })

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => packagesApi.setStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'packages'] })
      setConfirmTarget(null)
      toast.success('Package status updated')
    },
    onError: () => toast.error('Unable to update status'),
  })

  const filtered = useMemo(() => {
    const rows = packagesQuery.data || []
    return rows.filter((entry) => {
      const matchSearch = entry.name.toLowerCase().includes(search.toLowerCase())
      const matchStatus = status === 'all' || entry.status === status
      return matchSearch && matchStatus
    })
  }, [packagesQuery.data, search, status])

  const columns = [
    { key: 'displayOrder', label: 'Order', sortable: true, render: (row) => <span className="font-semibold text-neutral-600">{row.displayOrder}</span> },
    { key: 'name', label: 'Name', sortable: true, render: (row) => <span className="font-semibold text-neutral-800">{row.name}</span> },
    { key: 'investment', label: 'Investment', sortable: true, align: 'right', render: (row) => formatRs(row.investment) },
    { key: 'dailyEarning', label: 'Daily earning', sortable: true, align: 'right', render: (row) => formatRs(row.dailyEarning) },
    { key: 'earnRange', label: 'Earn range', align: 'right', render: (row) => `${formatRs(row.earnMin)} - ${formatRs(row.earnMax)}` },
    { key: 'dailyTaskLimit', label: 'Task limit', align: 'right', render: (row) => row.dailyTaskLimit },
    { key: 'durationDays', label: 'Duration', align: 'right', render: (row) => `${row.durationDays}d` },
    { key: 'activeUsers', label: 'Active users', align: 'right', render: (row) => row.activeUsers },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => {
              setEditing(row)
              setDrawerOpen(true)
            }}
            aria-label="Edit package"
            className="grid h-8 w-8 place-items-center rounded-lg text-primary-700 hover:bg-primary-50"
          >
            <Pencil size={16} />
          </button>
          <Button
            variant={row.status === 'active' ? 'outline' : 'primary'}
            size="sm"
            onClick={() => setConfirmTarget(row)}
          >
            <Power size={14} className="mr-1" />
            {row.status === 'active' ? 'Deactivate' : 'Activate'}
          </Button>
        </div>
      ),
    },
  ]

  const handleReset = () => {
    setSearch('')
    setStatus('all')
  }

  const isLoading = packagesQuery.isPending
  const isError = packagesQuery.isError

  return (
    <div className="space-y-6">
      <PageHeader
        title="Packages"
        subtitle="Create and price the investment packages users can buy."
        actions={
          <Button onClick={() => { setEditing(null); setDrawerOpen(true) }} rightIcon={Plus}>
            New package
          </Button>
        }
      />

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search packages"
        filters={[{ key: 'status', label: 'Status', value: status, options: STATUS_OPTIONS, onChange: setStatus }]}
        onReset={handleReset}
      />

      {isLoading && <Skeleton className="h-96 w-full rounded-2xl" />}

      {isError && (
        <div className="flex flex-col items-start gap-3 rounded-2xl border border-error-200 bg-error-50 p-5">
          <p className="text-sm font-semibold text-error-700">Could not load packages.</p>
          <Button variant="outline" size="sm" onClick={() => packagesQuery.refetch()}>
            Try again
          </Button>
        </div>
      )}

      {!isLoading && !isError && (
        <DataTable
          columns={columns}
          rows={filtered}
          rowKey="id"
          emptyTitle="No packages yet"
          emptyDescription="Create your first package to get started."
        />
      )}

      <SideDrawer
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); setEditing(null) }}
        title={editing ? 'Edit package' : 'New package'}
        footer={null}
      >
        <PackageForm
          initial={editing}
          platforms={platforms}
          loading={createMutation.isPending || updateMutation.isPending}
          onSubmit={(input) => {
            if (editing) updateMutation.mutate({ id: editing.id, input })
            else createMutation.mutate(input)
          }}
          onCancel={() => { setDrawerOpen(false); setEditing(null) }}
        />
      </SideDrawer>

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        onConfirm={() => statusMutation.mutate({ id: confirmTarget.id, status: confirmTarget.status === 'active' ? 'inactive' : 'active' })}
        loading={statusMutation.isPending}
        title={confirmTarget?.status === 'active' ? 'Deactivate package?' : 'Activate package?'}
        message={
          confirmTarget?.status === 'active'
            ? 'Deactivating hides this package from new purchases. Existing user packages are unaffected.'
            : 'Activating makes this package available for purchase again.'
        }
      />
    </div>
  )
}
