import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Image as ImageIcon, Link2, Video } from 'lucide-react'
import PageHeader from '../../components/admin/PageHeader.jsx'
import FilterBar from '../../components/admin/FilterBar.jsx'
import DataTable from '../../components/admin/DataTable.jsx'
import SideDrawer from '../../components/admin/SideDrawer.jsx'
import ReasonDialog from '../../components/admin/ReasonDialog.jsx'
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx'
import StatusBadge from '../../components/common/StatusBadge.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import Button from '../../components/ui/Button.jsx'
import submissionsApi from '../../api/admin/submissions.api.js'
import SubmissionDetail from '../../components/admin/submissions/SubmissionDetail.jsx'
import { formatRelativeTime } from '../../utils/formatRelativeTime.js'

const STATUS_TABS = [
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'all', label: 'All' },
]

const TYPE_ICONS = { image: ImageIcon, video: Video, link: Link2 }

const formatRs = (value) => `Rs. ${Number(value || 0).toLocaleString()}`

export default function Submissions() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [platform, setPlatform] = useState('all')
  const [taskType, setTaskType] = useState('all')
  const [dateRange, setDateRange] = useState({ from: '', to: '' })
  const [statusTab, setStatusTab] = useState('pending')
  const [selectedIds, setSelectedIds] = useState([])
  const [drawerId, setDrawerId] = useState(null)
  const [rejectTarget, setRejectTarget] = useState(null)
  const [bulkRejectOpen, setBulkRejectOpen] = useState(false)
  const [bulkApproveOpen, setBulkApproveOpen] = useState(false)

  const query = useQuery({ queryKey: ['admin', 'submissions'], queryFn: submissionsApi.list })

  const platforms = useMemo(() => {
    const set = new Map()
    ;(query.data || []).forEach((entry) => set.set(entry.store.platformId, entry.store.platformName))
    return Array.from(set, ([id, name]) => ({ id, name }))
  }, [query.data])

  const counts = useMemo(() => {
    const rows = query.data || []
    return {
      pending: rows.filter((r) => r.status === 'pending').length,
      approved: rows.filter((r) => r.status === 'approved').length,
      rejected: rows.filter((r) => r.status === 'rejected').length,
      all: rows.length,
    }
  }, [query.data])

  const filtered = useMemo(() => {
    const rows = query.data || []
    return rows
      .filter((entry) => {
        const matchSearch = entry.user.name.toLowerCase().includes(search.toLowerCase()) || entry.store.name.toLowerCase().includes(search.toLowerCase())
        const matchPlatform = platform === 'all' || entry.store.platformId === platform
        const matchType = taskType === 'all' || entry.taskType === taskType
        const matchStatus = statusTab === 'all' || entry.status === statusTab
        const entryDate = new Date(entry.createdAt).toISOString().slice(0, 10)
        const matchFrom = !dateRange.from || entryDate >= dateRange.from
        const matchTo = !dateRange.to || entryDate <= dateRange.to
        return matchSearch && matchPlatform && matchType && matchStatus && matchFrom && matchTo
      })
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
  }, [query.data, search, platform, taskType, statusTab, dateRange])

  const selectedRows = filtered.filter((row) => selectedIds.includes(row.id))

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'submissions'] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'pending-counts'] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] })
  }

  const approveMutation = useMutation({
    mutationFn: submissionsApi.approve,
    onSuccess: () => { invalidateAll(); setDrawerId(null); toast.success('Submission approved') },
    onError: (error) => toast.error(error.message || 'Unable to approve'),
  })

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }) => submissionsApi.reject(id, reason),
    onSuccess: () => { invalidateAll(); setRejectTarget(null); setDrawerId(null); toast.success('Submission rejected') },
    onError: (error) => toast.error(error.message || 'Unable to reject'),
  })

  const bulkApproveMutation = useMutation({
    mutationFn: submissionsApi.bulkApprove,
    onSuccess: (result) => {
      invalidateAll()
      setSelectedIds([])
      setBulkApproveOpen(false)
      toast.success(`${result.approved} approved, ${result.skipped} skipped`)
    },
    onError: (error) => toast.error(error.message || 'Unable to bulk approve'),
  })

  const bulkRejectMutation = useMutation({
    mutationFn: ({ ids, reason }) => submissionsApi.bulkReject(ids, reason),
    onSuccess: (result) => {
      invalidateAll()
      setSelectedIds([])
      setBulkRejectOpen(false)
      toast.success(`${result.rejected} rejected, ${result.skipped} skipped`)
    },
    onError: (error) => toast.error(error.message || 'Unable to bulk reject'),
  })

  const drawerItem = query.data?.find((entry) => entry.id === drawerId) || null
  const otherToday = drawerItem
    ? (query.data || []).filter((entry) => entry.user.id === drawerItem.user.id && entry.id !== drawerItem.id && new Date(entry.createdAt).toDateString() === new Date(drawerItem.createdAt).toDateString())
    : []

  const columns = [
    { key: 'createdAt', label: 'Date', sortable: true, render: (row) => <span className="text-xs text-neutral-500">{formatRelativeTime(row.createdAt)}</span> },
    { key: 'user', label: 'User', render: (row) => (
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-neutral-800">{row.user.name}</p>
        <p className="truncate text-xs text-neutral-500">{row.user.email}</p>
      </div>
    ) },
    { key: 'store', label: 'Store', render: (row) => (
      <div className="min-w-0">
        <p className="truncate text-sm text-neutral-700">{row.store.name}</p>
        <p className="text-xs text-neutral-500">{row.store.platformName}</p>
      </div>
    ) },
    { key: 'taskType', label: 'Type', render: (row) => {
      const Icon = TYPE_ICONS[row.taskType] || ImageIcon
      return <Icon size={16} className="text-neutral-500" />
    } },
    { key: 'rating', label: 'Rating', align: 'right', render: (row) => <span className="text-warning-500">{'★'.repeat(row.rating)}</span> },
    { key: 'payment', label: 'Payment', align: 'right', render: (row) => formatRs(row.payment) },
    { key: 'bonus', label: 'Bonus', align: 'right', render: (row) => formatRs(row.bonus) },
    { key: 'total', label: 'Total', align: 'right', render: (row) => <span className="font-semibold text-neutral-800">{formatRs(row.total)}</span> },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    { key: 'actions', label: 'Actions', render: (row) => (
      <div className="flex items-center gap-1.5">
        <Button variant="ghost" size="sm" onClick={() => setDrawerId(row.id)}>Review</Button>
        {row.status === 'pending' && (
          <>
            <Button variant="outline" size="sm" disabled={approveMutation.isPending} onClick={() => approveMutation.mutate(row.id)}>Approve</Button>
            <Button variant="ghost" size="sm" className="text-error-600" onClick={() => setRejectTarget(row)}>Reject</Button>
          </>
        )}
      </div>
    ) },
  ]

  const resetFilters = () => {
    setSearch('')
    setPlatform('all')
    setTaskType('all')
    setDateRange({ from: '', to: '' })
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Task Submissions" subtitle="Review submitted task proofs and approve or reject them." />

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
        searchPlaceholder="Search user or store"
        filters={[
          { key: 'platform', label: 'Platform', value: platform, options: [{ value: 'all', label: 'All platforms' }, ...platforms.map((p) => ({ value: p.id, label: p.name }))], onChange: setPlatform },
          { key: 'taskType', label: 'Type', value: taskType, options: [{ value: 'all', label: 'All types' }, { value: 'image', label: 'Image' }, { value: 'video', label: 'Video' }, { value: 'link', label: 'Link' }], onChange: setTaskType },
        ]}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        onReset={resetFilters}
      />

      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary-200 bg-primary-50 p-3">
          <span className="text-sm font-semibold text-primary-800">{selectedIds.length} selected</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setBulkApproveOpen(true)}>Approve selected</Button>
            <Button variant="ghost" size="sm" className="text-error-600" onClick={() => setBulkRejectOpen(true)}>Reject selected</Button>
            <Button variant="ghost" size="sm" onClick={() => setSelectedIds([])}>Clear</Button>
          </div>
        </div>
      )}

      {query.isPending && <Skeleton className="h-96 w-full rounded-2xl" />}

      {query.isError && (
        <div className="flex flex-col items-start gap-3 rounded-2xl border border-error-200 bg-error-50 p-5">
          <p className="text-sm font-semibold text-error-700">Could not load submissions.</p>
          <Button variant="outline" size="sm" onClick={() => query.refetch()}>Try again</Button>
        </div>
      )}

      {!query.isPending && !query.isError && (
        <DataTable
          columns={columns}
          rows={filtered}
          rowKey="id"
          selectable={Boolean(statusTab === 'pending')}
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
          emptyTitle="No submissions"
          emptyDescription="No submissions match your filters."
        />
      )}

      <SideDrawer open={Boolean(drawerId)} onClose={() => setDrawerId(null)} title="Submission detail">
        {drawerItem && (
          <SubmissionDetail
            submission={drawerItem}
            otherSubmissions={otherToday}
            onApprove={() => approveMutation.mutate(drawerItem.id)}
            onReject={() => setRejectTarget(drawerItem)}
            loading={approveMutation.isPending || rejectMutation.isPending}
          />
        )}
      </SideDrawer>

      <ReasonDialog
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        onConfirm={(reason) => rejectTarget && rejectMutation.mutate({ id: rejectTarget.id, reason })}
        title="Reject submission"
        message={`Reject ${rejectTarget?.user.name}'s review for ${rejectTarget?.store.name}?`}
        loading={rejectMutation.isPending}
      />

      <ConfirmDialog
        open={bulkApproveOpen}
        onClose={() => setBulkApproveOpen(false)}
        onConfirm={() => bulkApproveMutation.mutate(selectedIds)}
        loading={bulkApproveMutation.isPending}
        title="Approve selected submissions?"
        message={`${selectedRows.length} submissions totaling Rs. ${selectedRows.reduce((sum, row) => sum + row.total, 0).toLocaleString()} will be approved and credited.`}
      />

      <ReasonDialog
        open={bulkRejectOpen}
        onClose={() => setBulkRejectOpen(false)}
        onConfirm={(reason) => bulkRejectMutation.mutate({ ids: selectedIds, reason })}
        title="Reject selected submissions"
        message={`${selectedIds.length} submissions will be rejected with this reason.`}
        loading={bulkRejectMutation.isPending}
      />
    </div>
  )
}
