import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import PageHeader from '../../components/admin/PageHeader.jsx'
import FilterBar from '../../components/admin/FilterBar.jsx'
import DataTable from '../../components/admin/DataTable.jsx'
import SideDrawer from '../../components/admin/SideDrawer.jsx'
import ReasonDialog from '../../components/admin/ReasonDialog.jsx'
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx'
import StatusBadge from '../../components/common/StatusBadge.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import Button from '../../components/ui/Button.jsx'
import referralsApi from '../../api/admin/referrals.api.js'
import ReferralDetail from '../../components/admin/referrals/ReferralDetail.jsx'
import ReferralSettingsStrip from '../../components/admin/referrals/ReferralSettingsStrip.jsx'
import { formatRelativeTime } from '../../utils/formatRelativeTime.js'

const STATUS_TABS = [
  { value: 'awaiting_approval', label: 'Awaiting Approval' },
  { value: 'pending', label: 'Pending' },
  { value: 'credited', label: 'Credited' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'all', label: 'All' },
]

const FLAG_OPTIONS = [
  { value: 'all', label: 'Any flag' },
  { value: 'same_ip', label: 'Same IP' },
  { value: 'same_device', label: 'Same device' },
  { value: 'many_signups', label: 'Many signups in 24h' },
]

const FLAG_CHIP_LABELS = {
  same_ip: 'Same IP',
  same_device: 'Same device',
  many_signups: 'Many signups',
}

const formatRs = (value) => `Rs. ${Number(value || 0).toLocaleString()}`

export default function ReferralApprovals() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [level, setLevel] = useState('all')
  const [packageFilter, setPackageFilter] = useState('all')
  const [flagFilter, setFlagFilter] = useState('all')
  const [dateRange, setDateRange] = useState({ from: '', to: '' })
  const [statusTab, setStatusTab] = useState('awaiting_approval')
  const [selectedIds, setSelectedIds] = useState([])
  const [drawerId, setDrawerId] = useState(null)
  const [rejectTarget, setRejectTarget] = useState(null)
  const [bulkApproveOpen, setBulkApproveOpen] = useState(false)
  const [bulkRejectOpen, setBulkRejectOpen] = useState(false)

  const query = useQuery({ queryKey: ['admin', 'referrals'], queryFn: referralsApi.list })
  const settingsQuery = useQuery({ queryKey: ['admin', 'referral-settings'], queryFn: referralsApi.getSettings })

  const packages = useMemo(() => {
    const set = new Set((query.data || []).map((entry) => entry.referrer.package))
    return Array.from(set)
  }, [query.data])

  const counts = useMemo(() => {
    const rows = query.data || []
    return {
      awaiting_approval: rows.filter((r) => r.status === 'awaiting_approval').length,
      pending: rows.filter((r) => r.status === 'pending').length,
      credited: rows.filter((r) => r.status === 'credited').length,
      rejected: rows.filter((r) => r.status === 'rejected').length,
      all: rows.length,
    }
  }, [query.data])

  const filtered = useMemo(() => {
    const rows = query.data || []
    const term = search.trim().toLowerCase()
    return rows.filter((entry) => {
      const matchSearch = !term
        || entry.referrer.name.toLowerCase().includes(term)
        || entry.newUser.name.toLowerCase().includes(term)
      const matchLevel = level === 'all' || String(entry.level) === level
      const matchPackage = packageFilter === 'all' || entry.referrer.package === packageFilter
      const matchFlag = flagFilter === 'all' || entry.flags.includes(flagFilter)
      const matchStatus = statusTab === 'all' || entry.status === statusTab
      const entryDate = new Date(entry.createdAt).toISOString().slice(0, 10)
      const matchFrom = !dateRange.from || entryDate >= dateRange.from
      const matchTo = !dateRange.to || entryDate <= dateRange.to
      return matchSearch && matchLevel && matchPackage && matchFlag && matchStatus && matchFrom && matchTo
    })
  }, [query.data, search, level, packageFilter, flagFilter, statusTab, dateRange])

  const selectedRows = filtered.filter((row) => selectedIds.includes(row.id))
  const drawerItem = query.data?.find((entry) => entry.id === drawerId) || null
  const cleanAwaitingIds = filtered
    .filter((row) => row.status === 'awaiting_approval' && row.flags.length === 0)
    .map((row) => row.id)

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'referrals'] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'pending-counts'] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] })
  }

  const approveMutation = useMutation({
    mutationFn: referralsApi.approve,
    onSuccess: () => { invalidateAll(); setDrawerId(null); toast.success('Referral commission credited') },
    onError: (error) => toast.error(error.message || 'Unable to approve'),
  })

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }) => referralsApi.reject(id, reason),
    onSuccess: () => { invalidateAll(); setRejectTarget(null); setDrawerId(null); toast.success('Referral rejected') },
    onError: (error) => toast.error(error.message || 'Unable to reject'),
  })

  const bulkApproveMutation = useMutation({
    mutationFn: referralsApi.bulkApprove,
    onSuccess: (result) => {
      invalidateAll()
      setSelectedIds([])
      setBulkApproveOpen(false)
      toast.success(`${result.approved} credited (Rs. ${result.totalAmount.toLocaleString()}), ${result.skipped} skipped`)
    },
    onError: (error) => toast.error(error.message || 'Unable to bulk approve'),
  })

  const bulkRejectMutation = useMutation({
    mutationFn: ({ ids, reason }) => referralsApi.bulkReject(ids, reason),
    onSuccess: (result) => {
      invalidateAll()
      setSelectedIds([])
      setBulkRejectOpen(false)
      toast.success(`${result.rejected} rejected, ${result.skipped} skipped`)
    },
    onError: (error) => toast.error(error.message || 'Unable to bulk reject'),
  })

  const busy = approveMutation.isPending || rejectMutation.isPending || bulkApproveMutation.isPending || bulkRejectMutation.isPending

  const columns = [
    { key: 'createdAt', label: 'Date', sortable: true, render: (row) => <span className="text-xs text-neutral-500">{formatRelativeTime(row.createdAt)}</span> },
    { key: 'referrer', label: 'Referrer', render: (row) => (
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-neutral-800">{row.referrer.name}</p>
        <p className="text-xs text-neutral-500">{row.referrer.package}</p>
      </div>
    ) },
    { key: 'newUser', label: 'New user', render: (row) => (
      <div className="min-w-0">
        <p className="truncate text-sm text-neutral-800">{row.newUser.name}</p>
        <p className="truncate text-xs text-neutral-500">
          {row.newUser.email} · {row.newUser.emailVerified ? 'Verified' : 'Not verified'}
        </p>
      </div>
    ) },
    { key: 'level', label: 'Level', align: 'center', render: (row) => <span className="text-sm text-neutral-700">{row.level}</span> },
    { key: 'commission', label: 'Commission', align: 'right', sortable: true, render: (row) => <span className="font-semibold text-neutral-800">{formatRs(row.commission)}</span> },
    { key: 'flags', label: 'Flags', render: (row) => (
      <div className="flex flex-wrap gap-1">
        {row.flags.map((flag) => (
          <span key={flag} className="rounded-full bg-warning-50 px-2 py-0.5 text-[11px] font-semibold text-warning-700">
            {FLAG_CHIP_LABELS[flag] || flag}
          </span>
        ))}
        {row.flags.length === 0 && <span className="text-xs text-neutral-400">None</span>}
      </div>
    ) },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    { key: 'actions', label: 'Actions', render: (row) => {
      if (row.status === 'pending') {
        return <span className="text-xs font-medium text-neutral-500">Waiting for email verification</span>
      }
      const awaiting = row.status === 'awaiting_approval'
      return (
        <div className="flex items-center gap-1.5">
          <Button variant="ghost" size="sm" onClick={() => setDrawerId(row.id)}>Review</Button>
          {awaiting && (
            <>
              <Button variant="outline" size="sm" disabled={busy} onClick={() => approveMutation.mutate(row.id)}>Approve</Button>
              <Button variant="ghost" size="sm" className="text-error-600" disabled={busy} onClick={() => setRejectTarget(row)}>Reject</Button>
            </>
          )}
        </div>
      )
    } },
  ]

  const resetFilters = () => {
    setSearch('')
    setLevel('all')
    setPackageFilter('all')
    setFlagFilter('all')
    setDateRange({ from: '', to: '' })
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Referral Approvals" subtitle="Review referral commissions before they are credited." />

      <ReferralSettingsStrip autoApproveClean={Boolean(settingsQuery.data?.autoApproveClean)} />

      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => { setStatusTab(tab.value); setSelectedIds([]) }}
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
        searchPlaceholder="Search referrer or new user"
        filters={[
          { key: 'level', label: 'Level', value: level, options: [{ value: 'all', label: 'All levels' }, { value: '1', label: 'Level 1' }, { value: '2', label: 'Level 2' }, { value: '3', label: 'Level 3' }], onChange: setLevel },
          { key: 'package', label: 'Referrer package', value: packageFilter, options: [{ value: 'all', label: 'All packages' }, ...packages.map((p) => ({ value: p, label: p }))], onChange: setPackageFilter },
          { key: 'flag', label: 'Flag', value: flagFilter, options: FLAG_OPTIONS, onChange: setFlagFilter },
        ]}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        onReset={resetFilters}
      />

      {statusTab === 'awaiting_approval' && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-neutral-500">{cleanAwaitingIds.length} clean referrals in view (no flags)</p>
          <Button variant="outline" size="sm" disabled={cleanAwaitingIds.length === 0} onClick={() => setSelectedIds(cleanAwaitingIds)}>
            Select all clean (no flags)
          </Button>
        </div>
      )}

      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary-200 bg-primary-50 p-3">
          <span className="text-sm font-semibold text-primary-800">{selectedIds.length} selected</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={busy} onClick={() => setBulkApproveOpen(true)}>Approve selected</Button>
            <Button variant="ghost" size="sm" className="text-error-600" disabled={busy} onClick={() => setBulkRejectOpen(true)}>Reject selected</Button>
            <Button variant="ghost" size="sm" onClick={() => setSelectedIds([])}>Clear</Button>
          </div>
        </div>
      )}

      {query.isPending && <Skeleton className="h-96 w-full rounded-2xl" />}

      {query.isError && (
        <div className="flex flex-col items-start gap-3 rounded-2xl border border-error-200 bg-error-50 p-5">
          <p className="text-sm font-semibold text-error-700">Could not load referrals.</p>
          <Button variant="outline" size="sm" onClick={() => query.refetch()}>Try again</Button>
        </div>
      )}

      {!query.isPending && !query.isError && (
        <DataTable
          columns={columns}
          rows={filtered}
          rowKey="id"
          selectable={statusTab === 'awaiting_approval' || statusTab === 'all'}
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
          emptyTitle="No referrals"
          emptyDescription="No referrals match your filters."
        />
      )}

      <SideDrawer open={Boolean(drawerItem)} onClose={() => setDrawerId(null)} title="Referral detail">
        {drawerItem && (
          <ReferralDetail
            referral={drawerItem}
            loading={busy}
            onApprove={() => approveMutation.mutate(drawerItem.id)}
            onReject={() => setRejectTarget(drawerItem)}
          />
        )}
      </SideDrawer>

      <ReasonDialog
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        onConfirm={(reason) => rejectTarget && rejectMutation.mutate({ id: rejectTarget.id, reason })}
        title="Reject referral"
        message={`Reject ${rejectTarget?.referrer.name}'s level ${rejectTarget?.level} referral ${rejectTarget?.newUser.name}?`}
        loading={rejectMutation.isPending}
      />

      <ConfirmDialog
        open={bulkApproveOpen}
        onClose={() => setBulkApproveOpen(false)}
        onConfirm={() => bulkApproveMutation.mutate(selectedIds)}
        loading={bulkApproveMutation.isPending}
        title="Approve selected referrals?"
        message={`${selectedRows.length} referrals totaling ${formatRs(selectedRows.reduce((sum, row) => sum + row.commission, 0))} will be credited. Pending or already processed rows are skipped.`}
      />

      <ReasonDialog
        open={bulkRejectOpen}
        onClose={() => setBulkRejectOpen(false)}
        onConfirm={(reason) => bulkRejectMutation.mutate({ ids: selectedIds, reason })}
        title="Reject selected referrals"
        message={`${selectedIds.length} referrals will be rejected with this reason.`}
        loading={bulkRejectMutation.isPending}
      />
    </div>
  )
}
