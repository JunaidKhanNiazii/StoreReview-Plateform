import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { ArrowDown, ArrowUp, Pencil, Plus } from 'lucide-react'
import PageHeader from '../../components/admin/PageHeader.jsx'
import FilterBar from '../../components/admin/FilterBar.jsx'
import StatusBadge from '../../components/common/StatusBadge.jsx'
import SideDrawer from '../../components/admin/SideDrawer.jsx'
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx'
import Button from '../../components/ui/Button.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import platformsApi from '../../api/admin/platforms.api.js'
import packagesApi from '../../api/admin/packages.api.js'
import PlatformForm from '../../components/admin/platforms/PlatformForm.jsx'
import PlatformPreview from '../../components/admin/platforms/PlatformPreview.jsx'

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'coming_soon', label: 'Coming soon' },
  { value: 'inactive', label: 'Inactive' },
]

export default function Platforms() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [confirmTarget, setConfirmTarget] = useState(null)

  const platformsQuery = useQuery({ queryKey: ['admin', 'platforms'], queryFn: platformsApi.list })
  const packagesQuery = useQuery({ queryKey: ['admin', 'packages'], queryFn: packagesApi.list })

  const packages = packagesQuery.data || []
  const platforms = platformsQuery.data || []

  const createMutation = useMutation({
    mutationFn: platformsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'platforms'] })
      setDrawerOpen(false)
      toast.success('Platform created')
    },
    onError: () => toast.error('Unable to create platform'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, input }) => platformsApi.update(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'platforms'] })
      setDrawerOpen(false)
      setEditing(null)
      toast.success('Platform updated')
    },
    onError: () => toast.error('Unable to update platform'),
  })

  const reorderMutation = useMutation({
    mutationFn: ({ id, direction }) => platformsApi.reorder(id, direction),
    onError: (error) => toast.error(error.message || 'Unable to reorder'),
  })

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => platformsApi.setStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'platforms'] })
      setConfirmTarget(null)
      toast.success('Platform status updated')
    },
    onError: () => toast.error('Unable to update status'),
  })

  const filtered = platforms.filter((entry) => {
    const matchSearch = entry.name.toLowerCase().includes(search.toLowerCase())
    const matchStatus = status === 'all' || entry.status === status
    return matchSearch && matchStatus
  })

  const packageNames = (ids) =>
    ids
      .map((id) => packages.find((pkg) => pkg.id === id)?.name)
      .filter(Boolean)
      .join(', ') || 'None'

  const handleReset = () => {
    setSearch('')
    setStatus('all')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platforms"
        subtitle="Manage the platforms that tasks are grouped under."
        actions={
          <Button onClick={() => { setEditing(null); setDrawerOpen(true) }} rightIcon={Plus}>
            New platform
          </Button>
        }
      />

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search platforms"
        filters={[{ key: 'status', label: 'Status', value: status, options: STATUS_OPTIONS, onChange: setStatus }]}
        onReset={handleReset}
      />

      {platformsQuery.isPending && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-72 w-full rounded-2xl" />
          ))}
        </div>
      )}

      {platformsQuery.isError && (
        <div className="flex flex-col items-start gap-3 rounded-2xl border border-error-200 bg-error-50 p-5">
          <p className="text-sm font-semibold text-error-700">Could not load platforms.</p>
          <Button variant="outline" size="sm" onClick={() => platformsQuery.refetch()}>
            Try again
          </Button>
        </div>
      )}

      {!platformsQuery.isPending && !platformsQuery.isError && filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-10 text-center text-sm text-neutral-500">
          No platforms match your filters.
        </div>
      )}

      {!platformsQuery.isPending && !platformsQuery.isError && filtered.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {filtered.map((platform, index) => (
            <div key={platform.id} className="space-y-2">
              <div className="relative">
                <PlatformPreview platform={platform} />
                <div className="absolute right-3 top-3 flex gap-1">
                  <button
                    type="button"
                    onClick={() => reorderMutation.mutate({ id: platform.id, direction: 'up' })}
                    disabled={index === 0}
                    aria-label="Move up"
                    className="grid h-8 w-8 place-items-center rounded-lg bg-white/90 text-neutral-700 shadow-sm transition hover:bg-white disabled:opacity-40"
                  >
                    <ArrowUp size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => reorderMutation.mutate({ id: platform.id, direction: 'down' })}
                    disabled={index === filtered.length - 1}
                    aria-label="Move down"
                    className="grid h-8 w-8 place-items-center rounded-lg bg-white/90 text-neutral-700 shadow-sm transition hover:bg-white disabled:opacity-40"
                  >
                    <ArrowDown size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => { setEditing(platform); setDrawerOpen(true) }}
                    aria-label="Edit platform"
                    className="grid h-8 w-8 place-items-center rounded-lg bg-white/90 text-primary-700 shadow-sm transition hover:bg-white"
                  >
                    <Pencil size={16} />
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-neutral-100 bg-white p-3 text-sm">
                <div>
                  <p className="text-xs text-neutral-500">Order {platform.order}</p>
                  <StatusBadge status={platform.status} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-neutral-700">Allowed packages</p>
                  <p className="truncate text-xs text-neutral-500">{packageNames(platform.allowedPackageIds)}</p>
                </div>
                <Button
                  variant={platform.status === 'inactive' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setConfirmTarget(platform)}
                >
                  {platform.status === 'inactive' ? 'Activate' : 'Deactivate'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <SideDrawer
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); setEditing(null) }}
        title={editing ? 'Edit platform' : 'New platform'}
      >
        <PlatformForm
          initial={editing}
          packages={packages}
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
        onConfirm={() => statusMutation.mutate({ id: confirmTarget.id, status: confirmTarget.status === 'inactive' ? 'active' : 'inactive' })}
        loading={statusMutation.isPending}
        title={confirmTarget?.status === 'inactive' ? 'Activate platform?' : 'Deactivate platform?'}
        message={
          confirmTarget?.status === 'inactive'
            ? 'Activating makes this platform visible to eligible users.'
            : 'Deactivating hides this platform from users. Existing reviews are unaffected.'
        }
      />
    </div>
  )
}
