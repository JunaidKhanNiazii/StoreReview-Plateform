import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { Plus, Power, PowerOff, ExternalLink } from 'lucide-react'
import PageHeader from '../../components/admin/PageHeader.jsx'
import FilterBar from '../../components/admin/FilterBar.jsx'
import DataTable from '../../components/admin/DataTable.jsx'
import SideDrawer from '../../components/admin/SideDrawer.jsx'
import ReasonDialog from '../../components/admin/ReasonDialog.jsx'
import StatusBadge from '../../components/common/StatusBadge.jsx'
import EmptyState from '../../components/common/EmptyState.jsx'
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import Button from '../../components/ui/Button.jsx'
import StoreLogoCell, { StoreRating } from '../../components/admin/stores/StoreLogoCell.jsx'
import StoreForm from '../../components/admin/stores/StoreForm.jsx'
import StoreLivePreview from '../../components/admin/stores/StoreLivePreview.jsx'
import storesApi from '../../api/admin/stores.api.js'

const PLATFORM_OPTIONS_BASE = [{ value: 'all', label: 'All platforms' }]
const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
]

export default function Stores() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [platform, setPlatform] = useState('all')
  const [status, setStatus] = useState('all')
  const [selectedIds, setSelectedIds] = useState([])
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [confirmToggle, setConfirmToggle] = useState(null)
  const [bulkStatus, setBulkStatus] = useState(null)

  const platforms = storesApi.platforms()
  const platformOptions = [...PLATFORM_OPTIONS_BASE, ...platforms.map((p) => ({ value: p.id, label: p.name }))]

  const filters = { search, platform, status }

  const query = useQuery({
    queryKey: ['admin', 'stores', 'list', filters],
    queryFn: () => storesApi.list(filters),
  })

  const editingQuery = useQuery({
    queryKey: ['admin', 'stores', 'detail', editingId],
    queryFn: () => storesApi.get(editingId),
    enabled: Boolean(editingId),
  })

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'stores'] })
  }

  const createMutation = useMutation({
    mutationFn: (payload) => storesApi.create(payload),
    onSuccess: () => { invalidate(); setDrawerOpen(false); toast.success('Store created') },
    onError: (e) => toast.error(e.message || 'Could not create store'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => storesApi.update(id, payload),
    onSuccess: () => { invalidate(); setDrawerOpen(false); setEditingId(null); toast.success('Store updated') },
    onError: (e) => toast.error(e.message || 'Could not update store'),
  })

  const setStatusMutation = useMutation({
    mutationFn: ({ id, status }) => storesApi.setStatus(id, status),
    onSuccess: () => { invalidate(); toast.success('Store status updated') },
    onError: (e) => toast.error(e.message || 'Could not update status'),
  })

  const bulkMutation = useMutation({
    mutationFn: ({ ids, status }) => storesApi.bulkSetStatus(ids, status),
    onSuccess: (res) => { invalidate(); setSelectedIds([]); setBulkStatus(null); toast.success(`${res.count} stores updated`) },
    onError: (e) => toast.error(e.message || 'Could not update stores'),
  })

  const openCreate = () => { setEditingId(null); setDrawerOpen(true) }
  const openEdit = (store) => { setEditingId(store.id); setDrawerOpen(true) }

  const handleSubmit = (payload) => {
    if (editingId) updateMutation.mutate({ id: editingId, payload })
    else createMutation.mutate(payload)
  }

  const handleToggle = (store) => {
    const next = store.status === 'active' ? 'inactive' : 'active'
    if (next === 'inactive') setConfirmToggle({ store })
    else setStatusMutation.mutate({ id: store.id, status: next })
  }

  const confirmDeactivate = () => {
    if (!confirmToggle) return
    setStatusMutation.mutate({ id: confirmToggle.store.id, status: 'inactive' })
    setConfirmToggle(null)
  }

  const handleBulk = (nextStatus) => {
    if (nextStatus === 'inactive') {
      setBulkStatus('inactive')
    } else {
      bulkMutation.mutate({ ids: selectedIds, status: 'active' })
    }
  }

  const columns = [
    {
      key: 'name',
      label: 'Store',
      sortable: true,
      render: (s) => <StoreLogoCell store={s} />,
    },
    { key: 'platformName', label: 'Platform', sortable: true, render: (s) => <span className="text-xs text-neutral-600">{s.platformName}</span> },
    {
      key: 'rating',
      label: 'Rating',
      sortable: true,
      render: (s) => <StoreRating rating={s.rating} reviewsCount={s.reviewsCount} />,
    },
    { key: 'productsCount', label: 'Products', render: (s) => <span className="text-xs text-neutral-600">{s.productsCount || '—'}</span> },
    {
      key: 'tasks',
      label: 'Tasks',
      render: (s) => <span className="text-xs text-neutral-600">{s.task ? 1 : 0}</span>,
    },
    { key: 'status', label: 'Status', render: (s) => <StatusBadge status={s.status === 'active' ? 'active' : 'inactive'} /> },
    {
      key: 'actions',
      label: 'Actions',
      render: (s) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={() => openEdit(s)}>Edit</Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleToggle(s)}
            loading={setStatusMutation.isPending}
          >
            {s.status === 'active' ? <><PowerOff size={13} /> Deactivate</> : <><Power size={13} /> Activate</>}
          </Button>
          <Link to={`/admin/tasks?store=${s.id}`}>
            <Button variant="ghost" size="sm" rightIcon={ExternalLink}>Manage Task</Button>
          </Link>
        </div>
      ),
    },
  ]

  const selectedStores = query.data?.filter((s) => selectedIds.includes(s.id)) || []
  const previewStore = editingQuery.data || null
  const isLoading = query.isPending
  const isError = query.isError

  return (
    <div className="space-y-6">
      <PageHeader title="Stores" subtitle="Manage the stores that appear inside each platform." />

      <div className="flex items-center justify-between">
        <Button onClick={openCreate} rightIcon={Plus}>Add store</Button>
        {selectedIds.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-neutral-500">{selectedIds.length} selected</span>
            <Button variant="outline" size="sm" onClick={() => handleBulk('active')} loading={bulkMutation.isPending}><Power size={13} /> Activate</Button>
            <Button variant="outline" size="sm" onClick={() => handleBulk('inactive')} loading={bulkMutation.isPending}><PowerOff size={13} /> Deactivate</Button>
          </div>
        )}
      </div>

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search store name or category"
        filters={[
          { key: 'platform', label: 'Platform', value: platform, options: platformOptions, onChange: setPlatform },
          { key: 'status', label: 'Status', value: status, options: STATUS_OPTIONS, onChange: setStatus },
        ]}
      />

      {isError && (
        <div className="flex flex-col items-start gap-3 rounded-2xl border border-error-200 bg-error-50 p-5">
          <p className="text-sm font-semibold text-error-700">Could not load stores.</p>
          <Button variant="outline" size="sm" onClick={() => query.refetch()}>Try again</Button>
        </div>
      )}

      {!isError && (
        <>
          {isLoading ? (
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
              emptyTitle="No stores"
              emptyDescription="No stores match your filters."
            />
          ) : (
            <EmptyState title="No stores" description="No stores match your filters. Try adding one." action={<Button onClick={openCreate}>Add store</Button>} />
          )}
        </>
      )}

      <SideDrawer
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); setEditingId(null) }}
        title={editingId ? 'Edit store' : 'Add store'}
        wide
      >
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div>
            {editingId && editingQuery.isPending ? (
              <Skeleton className="h-96 w-full" />
            ) : (
              <StoreForm
                initial={editingId ? editingQuery.data : null}
                platforms={platforms}
                onSubmit={handleSubmit}
                loading={createMutation.isPending || updateMutation.isPending}
                submitLabel={editingId ? 'Save changes' : 'Create store'}
              />
            )}
          </div>
          <div>
            {editingId ? <StoreLivePreview store={editingQuery.data} /> : <StoreLivePreview store={null} />}
          </div>
        </div>
      </SideDrawer>

      <ConfirmDialog
        open={Boolean(confirmToggle)}
        onClose={() => setConfirmToggle(null)}
        onConfirm={confirmDeactivate}
        loading={setStatusMutation.isPending}
        title="Deactivate store"
        message={confirmToggle ? `Deactivate "${confirmToggle.store.name}"? It will no longer appear for users.` : ''}
        confirmLabel="Deactivate"
        danger
      />

      <ConfirmDialog
        open={Boolean(bulkStatus)}
        onClose={() => setBulkStatus(null)}
        onConfirm={() => bulkMutation.mutate({ ids: selectedIds, status: 'inactive' })}
        loading={bulkMutation.isPending}
        title="Deactivate stores"
        message={`Deactivate ${selectedIds.length} selected stores? They will no longer appear for users.`}
        confirmLabel="Deactivate"
        danger
      />
    </div>
  )
}
