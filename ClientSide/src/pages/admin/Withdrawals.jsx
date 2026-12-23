import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Copy } from 'lucide-react'
import PageHeader from '../../components/admin/PageHeader.jsx'
import FilterBar from '../../components/admin/FilterBar.jsx'
import DataTable from '../../components/admin/DataTable.jsx'
import SideDrawer from '../../components/admin/SideDrawer.jsx'
import ReasonDialog from '../../components/admin/ReasonDialog.jsx'
import ImageViewer from '../../components/admin/ImageViewer.jsx'
import StatusBadge from '../../components/common/StatusBadge.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import Button from '../../components/ui/Button.jsx'
import withdrawalsApi from '../../api/admin/withdrawals.api.js'
import WithdrawalDetail from '../../components/admin/withdrawals/WithdrawalDetail.jsx'
import MarkPaidDialog from '../../components/admin/withdrawals/MarkPaidDialog.jsx'
import { formatRelativeTime } from '../../utils/formatRelativeTime.js'
import { copyToClipboard } from '../../utils/copyToClipboard.js'

const STATUS_TABS = [
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'all', label: 'All' },
]

const AMOUNT_RANGES = [
  { value: 'all', label: 'Any amount' },
  { value: 'under_1000', label: 'Under Rs. 1,000', min: 0, max: 999 },
  { value: '1000_2000', label: 'Rs. 1,000 - 2,000', min: 1000, max: 2000 },
  { value: 'over_2000', label: 'Over Rs. 2,000', min: 2001, max: Infinity },
]

const METHOD_OPTIONS = [
  { value: 'all', label: 'All methods' },
  { value: 'JazzCash', label: 'JazzCash' },
  { value: 'EasyPaisa', label: 'EasyPaisa' },
  { value: 'Bank Transfer', label: 'Bank Transfer' },
]

const formatRs = (value) => `Rs. ${Number(value || 0).toLocaleString()}`

export default function Withdrawals() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [method, setMethod] = useState('all')
  const [amountRange, setAmountRange] = useState('all')
  const [dateRange, setDateRange] = useState({ from: '', to: '' })
  const [statusTab, setStatusTab] = useState('pending')
  const [drawerId, setDrawerId] = useState(null)
  const [markId, setMarkId] = useState(null)
  const [rejectId, setRejectId] = useState(null)
  const [proofSrc, setProofSrc] = useState(null)

  const query = useQuery({ queryKey: ['admin', 'withdrawals'], queryFn: withdrawalsApi.list })

  const counts = useMemo(() => {
    const rows = query.data || []
    return {
      pending: rows.filter((r) => r.status === 'pending').length,
      completed: rows.filter((r) => r.status === 'completed').length,
      rejected: rows.filter((r) => r.status === 'rejected').length,
      all: rows.length,
    }
  }, [query.data])

  const filtered = useMemo(() => {
    const rows = query.data || []
    const term = search.trim().toLowerCase()
    const range = AMOUNT_RANGES.find((option) => option.value === amountRange)
    return rows.filter((entry) => {
      const matchSearch = !term
        || entry.user.name.toLowerCase().includes(term)
        || entry.accountNumber.toLowerCase().includes(term)
      const matchMethod = method === 'all' || entry.method === method
      const matchStatus = statusTab === 'all' || entry.status === statusTab
      const matchAmount = !range || range.value === 'all' || (entry.amount >= range.min && entry.amount <= range.max)
      const entryDate = new Date(entry.requestedAt).toISOString().slice(0, 10)
      const matchFrom = !dateRange.from || entryDate >= dateRange.from
      const matchTo = !dateRange.to || entryDate <= dateRange.to
      return matchSearch && matchMethod && matchStatus && matchAmount && matchFrom && matchTo
    })
  }, [query.data, search, method, amountRange, dateRange, statusTab])

  const drawerItem = query.data?.find((entry) => entry.id === drawerId) || null
  const markItem = query.data?.find((entry) => entry.id === markId) || null
  const rejectItem = query.data?.find((entry) => entry.id === rejectId) || null

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'withdrawals'] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'pending-counts'] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] })
  }

  const markPaidMutation = useMutation({
    mutationFn: ({ id, ...payload }) => withdrawalsApi.markPaid(id, payload),
    onSuccess: () => {
      invalidateAll()
      setMarkId(null)
      setDrawerId(null)
      toast.success('Withdrawal marked as paid')
    },
    onError: (error) => toast.error(error.message || 'Unable to mark as paid'),
  })

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }) => withdrawalsApi.reject(id, reason),
    onSuccess: () => {
      invalidateAll()
      setRejectId(null)
      setDrawerId(null)
      toast.success('Withdrawal rejected and refunded')
    },
    onError: (error) => toast.error(error.message || 'Unable to reject'),
  })

  const busy = markPaidMutation.isPending || rejectMutation.isPending

  const columns = [
    { key: 'requestedAt', label: 'Date', sortable: true, render: (row) => <span className="text-xs text-neutral-500">{formatRelativeTime(row.requestedAt)}</span> },
    { key: 'user', label: 'User', render: (row) => (
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-neutral-800">{row.user.name}</p>
        <p className="truncate text-xs text-neutral-500">{row.user.email}</p>
      </div>
    ) },
    { key: 'amount', label: 'Amount', align: 'right', sortable: true, render: (row) => <span className="font-semibold text-neutral-800">{formatRs(row.amount)}</span> },
    { key: 'method', label: 'Method', render: (row) => <span className="text-sm text-neutral-700">{row.method}</span> },
    { key: 'accountTitle', label: 'Account title', render: (row) => <span className="text-sm text-neutral-700">{row.accountTitle}</span> },
    { key: 'accountNumber', label: 'Account number', render: (row) => (
      <div className="flex items-center gap-1.5">
        <span className="font-mono text-xs text-neutral-700">{row.accountNumber}</span>
        <button
          type="button"
          aria-label="Copy account number"
          onClick={() => copyToClipboard(row.accountNumber, 'Account number')}
          className="rounded-lg p-1 text-neutral-500 transition hover:bg-neutral-100 hover:text-primary-700"
        >
          <Copy size={14} />
        </button>
      </div>
    ) },
    { key: 'currentBalance', label: 'Current balance', align: 'right', render: (row) => <span className="text-sm text-neutral-700">{formatRs(row.currentBalance)}</span> },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    { key: 'actions', label: 'Actions', render: (row) => (
      <div className="flex items-center gap-1.5">
        <Button variant="ghost" size="sm" onClick={() => setDrawerId(row.id)}>Review</Button>
        {row.status === 'pending' && (
          <>
            <Button variant="outline" size="sm" disabled={busy} onClick={() => setMarkId(row.id)}>Mark paid</Button>
            <Button variant="ghost" size="sm" className="text-error-600" disabled={busy} onClick={() => setRejectId(row.id)}>Reject</Button>
          </>
        )}
      </div>
    ) },
  ]

  const resetFilters = () => {
    setSearch('')
    setMethod('all')
    setAmountRange('all')
    setDateRange({ from: '', to: '' })
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Withdrawals" subtitle="Pay out withdrawal requests and record the payout proof." />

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
        searchPlaceholder="Search user or account number"
        filters={[
          { key: 'method', label: 'Method', value: method, options: METHOD_OPTIONS, onChange: setMethod },
          { key: 'amount', label: 'Amount', value: amountRange, options: AMOUNT_RANGES.map(({ value, label }) => ({ value, label })), onChange: setAmountRange },
        ]}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        onReset={resetFilters}
      />

      {query.isPending && <Skeleton className="h-96 w-full rounded-2xl" />}

      {query.isError && (
        <div className="flex flex-col items-start gap-3 rounded-2xl border border-error-200 bg-error-50 p-5">
          <p className="text-sm font-semibold text-error-700">Could not load withdrawals.</p>
          <Button variant="outline" size="sm" onClick={() => query.refetch()}>Try again</Button>
        </div>
      )}

      {!query.isPending && !query.isError && (
        <DataTable
          columns={columns}
          rows={filtered}
          rowKey="id"
          emptyTitle="No withdrawals"
          emptyDescription="No withdrawals match your filters."
        />
      )}

      <SideDrawer open={Boolean(drawerItem)} onClose={() => setDrawerId(null)} title="Withdrawal detail">
        {drawerItem && (
          <WithdrawalDetail
            withdrawal={drawerItem}
            loading={busy}
            onApprove={() => setMarkId(drawerItem.id)}
            onReject={() => setRejectId(drawerItem.id)}
            onOpenProof={() => setProofSrc(drawerItem.proof)}
          />
        )}
      </SideDrawer>

      <MarkPaidDialog
        open={Boolean(markItem)}
        onClose={() => setMarkId(null)}
        withdrawal={markItem}
        loading={markPaidMutation.isPending}
        onConfirm={(payload) => markItem && markPaidMutation.mutate({ id: markItem.id, ...payload })}
      />

      <ReasonDialog
        open={Boolean(rejectItem)}
        onClose={() => setRejectId(null)}
        onConfirm={(reason) => rejectItem && rejectMutation.mutate({ id: rejectItem.id, reason })}
        title="Reject withdrawal"
        message={`Reject ${rejectItem?.user.name}'s withdrawal of ${formatRs(rejectItem?.amount)}? The amount returns to their balance.`}
        loading={rejectMutation.isPending}
      />

      <ImageViewer open={Boolean(proofSrc)} onClose={() => setProofSrc(null)} src={proofSrc} alt="Payout proof" />
    </div>
  )
}
