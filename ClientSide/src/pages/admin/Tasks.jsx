import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Plus, Power, PowerOff, Copy } from 'lucide-react'
import PageHeader from '../../components/admin/PageHeader.jsx'
import FilterBar from '../../components/admin/FilterBar.jsx'
import DataTable from '../../components/admin/DataTable.jsx'
import SideDrawer from '../../components/admin/SideDrawer.jsx'
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx'
import StatusBadge from '../../components/common/StatusBadge.jsx'
import EmptyState from '../../components/common/EmptyState.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import Button from '../../components/ui/Button.jsx'
import TaskTypeIcon from '../../components/admin/tasks/TaskTypeIcon.jsx'
import TaskForm from '../../components/admin/tasks/TaskForm.jsx'
import tasksApi from '../../api/admin/tasks.api.js'
import { formatCurrency } from '../../utils/formatCurrency.js'

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'draft', label: 'Draft' },
]

const TYPE_OPTIONS = [
  { value: 'all', label: 'All types' },
  { value: 'image', label: 'Image' },
  { value: 'video', label: 'Video' },
  { value: 'link', label: 'Link' },
]

export default function Tasks() {
  const queryClient = useQueryClient()
  const [searchParams] = useSearchParams()
  const storeParam = searchParams.get('store') || ''

  const [search, setSearch] = useState('')
  const [platform, setPlatform] = useState('all')
  const [store, setStore] = useState(storeParam ? storeParam : 'all')
  const [type, setType] = useState('all')
  const [status, setStatus] = useState('all')
  const [selectedIds, setSelectedIds] = useState([])
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [confirmToggle, setConfirmToggle] = useState(null)
  const [bulkDeactivate, setBulkDeactivate] = useState(false)

  const platforms = tasksApi.platforms()
  const stores = tasksApi.stores()
  const packages = tasksApi.packages()

  const platformOptions = [{ value: 'all', label: 'All platforms' }, ...platforms.map((p) => ({ value: p.id, label: p.name }))]
  const storeOptions = [{ value: 'all', label: 'All stores' }, ...stores.map((s) => ({ value: s.id, label: `${s.name} (${s.platformName})` }))]

  const filters = { search, platform, store, type, status }

  const query = useQuery({
    queryKey: ['admin', 'tasks', 'list', filters],
    queryFn: () => tasksApi.list(filters),
  })

  const editingQuery = useQuery({
    queryKey: ['admin', 'tasks', 'detail', editingId],
    queryFn: () => tasksApi.get(editingId),
    enabled: Boolean(editingId),
  })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['admin', 'tasks'] })

  const createMutation = useMutation({
    mutationFn: (payload) => tasksApi.create(payload),
    onSuccess: () => { invalidate(); setDrawerOpen(false); toast.success('Task created') },
    onError: (e) => toast.error(e.message || 'Could not create task'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => tasksApi.update(id, payload),
    onSuccess: () => { invalidate(); setDrawerOpen(false); setEditingId(null); toast.success('Task updated') },
    onError: (e) => toast.error(e.message || 'Could not update task'),
  })

  const duplicateMutation = useMutation({
    mutationFn: (id) => tasksApi.duplicate(id),
    onSuccess: () => { invalidate(); toast.success('Task duplicated') },
    onError: (e) => toast.error(e.message || 'Could not duplicate task'),
  })

  const setStatusMutation = useMutation({
    mutationFn: ({ id, status }) => tasksApi.setStatus(id, status),
    onSuccess: () => { invalidate(); toast.success('Task status updated') },
    onError: (e) => toast.error(e.message || 'Could not update status'),
  })

  const bulkMutation = useMutation({
    mutationFn: ({ ids, status }) => tasksApi.bulkSetStatus(ids, status),
    onSuccess: (res) => { invalidate(); setSelectedIds([]); setBulkDeactivate(false); toast.success(`${res.count} tasks updated`) },
    onError: (e) => toast.error(e.message || 'Could not update tasks'),
  })

  const openCreate = () => { setEditingId(null); setDrawerOpen(true) }
  const openEdit = (task) => { setEditingId(task.id); setDrawerOpen(true) }

  const handleSubmit = (payload) => {
    if (editingId) updateMutation.mutate({ id: editingId, payload })
    else createMutation.mutate(payload)
  }

  const handleToggle = (task) => {
    const next = task.status === 'active' ? 'inactive' : 'active'
    if (next === 'inactive') setConfirmToggle({ task })
    else setStatusMutation.mutate({ id: task.id, status: next })
  }

  const confirmDeactivate = () => {
    if (!confirmToggle) return
    setStatusMutation.mutate({ id: confirmToggle.task.id, status: 'inactive' })
    setConfirmToggle(null)
  }

  const columns = [
    { key: 'storeName', label: 'Store', sortable: true, render: (t) => (
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-neutral-800">{t.storeName}</p>
        <p className="text-xs text-neutral-500">{t.platformName}</p>
      </div>
    ) },
    { key: 'type', label: 'Type', render: (t) => <TaskTypeIcon type={t.type} /> },
    { key: 'title', label: 'Title', sortable: true, render: (t) => <span className="text-sm text-neutral-700">{t.title}</span> },
    { key: 'payment', label: 'Payment', sortable: true, render: (t) => <span className="text-sm font-semibold text-neutral-800">{formatCurrency(t.payment)}</span> },
    { key: 'bonus', label: 'Bonus', render: (t) => <span className="text-sm text-neutral-600">{t.bonusEnabled ? formatCurrency(t.bonusAmount) : '—'}</span> },
    { key: 'minViewSeconds', label: 'Min time', render: (t) => <span className="text-xs text-neutral-500">{t.minViewSeconds}s</span> },
    { key: 'verificationRequired', label: 'Verification', render: (t) => (
      <span className={t.verificationRequired ? 'text-xs text-success-600' : 'text-xs text-neutral-400'}>{t.verificationRequired ? 'Required' : 'Auto'}</span>
    ) },
    { key: 'status', label: 'Status', render: (t) => <StatusBadge status={t.status === 'active' ? 'active' : t.status === 'draft' ? 'inactive' : 'inactive'} /> },
    { key: 'actions', label: 'Actions', render: (t) => (
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="sm" onClick={() => openEdit(t)}>Edit</Button>
        <Button variant="ghost" size="sm" onClick={() => duplicateMutation.mutate(t.id)} loading={duplicateMutation.isPending}><Copy size={13} /> Duplicate</Button>
        <Button variant="ghost" size="sm" onClick={() => handleToggle(t)} loading={setStatusMutation.isPending}>
          {t.status === 'active' ? <><PowerOff size={13} /> Deactivate</> : <><Power size={13} /> Activate</>}
        </Button>
      </div>
    ) },
  ]

  return (
    <div className="space-y-6">
      <PageHeader title="Tasks" subtitle="Create and edit the tasks users complete for rewards." />

      <div className="flex items-center justify-between">
        <Button onClick={openCreate} rightIcon={Plus}>Add task</Button>
        {selectedIds.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-neutral-500">{selectedIds.length} selected</span>
            <Button variant="outline" size="sm" onClick={() => bulkMutation.mutate({ ids: selectedIds, status: 'active' })} loading={bulkMutation.isPending}><Power size={13} /> Activate</Button>
            <Button variant="outline" size="sm" onClick={() => setBulkDeactivate(true)} loading={bulkMutation.isPending}><PowerOff size={13} /> Deactivate</Button>
          </div>
        )}
      </div>

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search title or store"
        filters={[
          { key: 'platform', label: 'Platform', value: platform, options: platformOptions, onChange: setPlatform },
          { key: 'store', label: 'Store', value: store, options: storeOptions, onChange: setStore },
          { key: 'type', label: 'Type', value: type, options: TYPE_OPTIONS, onChange: setType },
          { key: 'status', label: 'Status', value: status, options: STATUS_OPTIONS, onChange: setStatus },
        ]}
      />

      {query.isError && (
        <div className="flex flex-col items-start gap-3 rounded-2xl border border-error-200 bg-error-50 p-5">
          <p className="text-sm font-semibold text-error-700">Could not load tasks.</p>
          <Button variant="outline" size="sm" onClick={() => query.refetch()}>Try again</Button>
        </div>
      )}

      {!query.isError && (
        <>
          {query.isPending ? (
            <Skeleton className="h-96 w-full rounded-2xl" />
          ) : query.data?.length ? (
            <DataTable
              columns={columns}
              rows={query.data}
              rowKey="id"
              selectable
              selectedIds={selectedIds}
              onSelectionChange={setSelectedIds}
              pageSize={10}
              emptyTitle="No tasks"
              emptyDescription="No tasks match your filters."
            />
          ) : (
            <EmptyState title="No tasks" description="No tasks match your filters. Try adding one." action={<Button onClick={openCreate}>Add task</Button>} />
          )}
        </>
      )}

      <SideDrawer
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); setEditingId(null) }}
        title={editingId ? 'Edit task' : 'Add task'}
        wide
      >
        {editingId && editingQuery.isPending ? (
          <Skeleton className="h-96 w-full" />
        ) : (
          <TaskForm
            initial={editingId ? editingQuery.data : null}
            stores={stores}
            packages={packages}
            onSubmit={handleSubmit}
            loading={createMutation.isPending || updateMutation.isPending}
            submitLabel={editingId ? 'Save changes' : 'Create task'}
          />
        )}
      </SideDrawer>

      <ConfirmDialog
        open={Boolean(confirmToggle)}
        onClose={() => setConfirmToggle(null)}
        onConfirm={confirmDeactivate}
        loading={setStatusMutation.isPending}
        title="Deactivate task"
        message={confirmToggle ? `Deactivate "${confirmToggle.task.title}"? It will no longer appear for users.` : ''}
        confirmLabel="Deactivate"
        danger
      />

      <ConfirmDialog
        open={bulkDeactivate}
        onClose={() => setBulkDeactivate(false)}
        onConfirm={() => bulkMutation.mutate({ ids: selectedIds, status: 'inactive' })}
        loading={bulkMutation.isPending}
        title="Deactivate tasks"
        message={`Deactivate ${selectedIds.length} selected tasks?`}
        confirmLabel="Deactivate"
        danger
      />
    </div>
  )
}
