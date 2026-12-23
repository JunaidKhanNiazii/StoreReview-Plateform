import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { ImageOff, ZoomIn } from 'lucide-react'
import PageHeader from '../../components/admin/PageHeader.jsx'
import FilterBar from '../../components/admin/FilterBar.jsx'
import DataTable from '../../components/admin/DataTable.jsx'
import SideDrawer from '../../components/admin/SideDrawer.jsx'
import ReasonDialog from '../../components/admin/ReasonDialog.jsx'
import ImageViewer from '../../components/admin/ImageViewer.jsx'
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx'
import StatusBadge from '../../components/common/StatusBadge.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import Button from '../../components/ui/Button.jsx'
import packageRequestsApi from '../../api/admin/packageRequests.api.js'
import PackageRequestDetail from '../../components/admin/packageRequests/PackageRequestDetail.jsx'
import { formatRelativeTime } from '../../utils/formatRelativeTime.js'

const STATUS_TABS = [
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'all', label: 'All' },
]

const formatRs = (value) => `Rs. ${Number(value || 0).toLocaleString()}`

export default function PackageRequests() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [method, setMethod] = useState('all')
  const [dateRange, setDateRange] = useState({ from: '', to: '' })
  const [statusTab, setStatusTab] = useState('pending')
  const [drawerId, setDrawerId] = useState(null)
  const [rejectTarget, setRejectTarget] = useState(null)
  const [approveTarget, setApproveTarget] = useState(null)
  const [imageSrc, setImageSrc] = useState(null)

  const query = useQuery({ queryKey: ['admin', 'package-requests'], queryFn: packageRequestsApi.list })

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
        const matchSearch = entry.user.name.toLowerCase().includes(search.toLowerCase()) || entry.transactionId.toLowerCase().includes(search.toLowerCase()) || entry.senderNumber.includes(search)
        const matchMethod = method === 'all' || entry.method.id === method
        const matchStatus = statusTab === 'all' || entry.status === statusTab
        const entryDate = new Date(entry.createdAt).toISOString().slice(0, 10)
        const matchFrom = !dateRange.from || entryDate >= dateRange.from
        const matchTo = !dateRange.to || entryDate <= dateRange.to
        return matchSearch && matchMethod && matchStatus && matchFrom && matchTo
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }, [query.data, search, method, statusTab, dateRange])

  const drawerItem = query.data?.find((entry) => entry.id === drawerId) || null

  const duplicateTxn = useMemo(() => {
    if (!drawerItem) return false
    return (query.data || []).filter((entry) => entry.transactionId === drawerItem.transactionId && entry.id !== drawerItem.id).length > 0
  }, [drawerItem, query.data])

  const duplicateSender = useMemo(() => {
    if (!drawerItem) return false
    return (query.data || []).filter((entry) => entry.senderNumber === drawerItem.senderNumber && entry.user.id !== drawerItem.user.id).length > 0
  }, [drawerItem, query.data])

  const amountMatches = drawerItem ? drawerItem.amountToPay === drawerItem.requestedPackage.investment - (drawerItem.currentPackage?.investment || 0) : false

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'package-requests'] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'pending-counts'] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] })
    queryClient.invalidateQueries({ queryKey: ['packages'] })
  }

  const approveMutation = useMutation({
    mutationFn: packageRequestsApi.approve,
    onSuccess: () => { invalidateAll(); setDrawerId(null); setApproveTarget(null); toast.success('Package activated') },
    onError: (error) => toast.error(error.message || 'Unable to approve'),
  })

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }) => packageRequestsApi.reject(id, reason),
    onSuccess: () => { invalidateAll(); setRejectTarget(null); setDrawerId(null); toast.success('Request rejected') },
    onError: (error) => toast.error(error.message || 'Unable to reject'),
  })

  const columns = [
    { key: 'createdAt', label: 'Date', sortable: true, render: (row) => <span className="text-xs text-neutral-500">{formatRelativeTime(row.createdAt)}</span> },
    { key: 'user', label: 'User', render: (row) => (
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-neutral-800">{row.user.name}</p>
        <p className="truncate text-xs text-neutral-500">{row.user.email}</p>
      </div>
    ) },
    { key: 'package', label: 'Package', render: (row) => (
      <div className="min-w-0">
        <p className="truncate text-sm text-neutral-700">{row.requestedPackage.name}</p>
        {row.currentPackage && <p className="text-xs text-neutral-500">from {row.currentPackage.name}</p>}
      </div>
    ) },
    { key: 'amountToPay', label: 'Amount', align: 'right', render: (row) => formatRs(row.amountToPay) },
    { key: 'method', label: 'Method', render: (row) => row.method.name },
    { key: 'transactionId', label: 'Txn ID', render: (row) => <span className="font-mono text-xs">{row.transactionId}</span> },
    { key: 'senderNumber', label: 'Sender', render: (row) => <span className="font-mono text-xs">{row.senderNumber}</span> },
    { key: 'screenshot', label: 'Proof', render: (row) =>
      row.screenshot ? (
        <button type="button" onClick={() => setImageSrc(row.screenshot)} aria-label="View screenshot" className="relative">
          <img src={row.screenshot} alt="Thumbnail" className="h-10 w-14 rounded-lg object-cover" />
          <span className="absolute inset-0 grid place-items-center rounded-lg bg-neutral-900/20 opacity-0 transition hover:opacity-100">
            <ZoomIn size={16} className="text-white" />
          </span>
        </button>
      ) : (
        <span className="grid h-10 w-14 place-items-center rounded-lg bg-neutral-100 text-neutral-400"><ImageOff size={16} /></span>
      )
    },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    { key: 'actions', label: 'Actions', render: (row) => (
      <div className="flex items-center gap-1.5">
        <Button variant="ghost" size="sm" onClick={() => setDrawerId(row.id)}>Review</Button>
        {row.status === 'pending' && (
          <>
            <Button variant="outline" size="sm" disabled={approveMutation.isPending} onClick={() => setApproveTarget(row)}>Approve</Button>
            <Button variant="ghost" size="sm" className="text-error-600" onClick={() => setRejectTarget(row)}>Reject</Button>
          </>
        )}
      </div>
    ) },
  ]

  const resetFilters = () => {
    setSearch('')
    setMethod('all')
    setDateRange({ from: '', to: '' })
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Package Requests" subtitle="Review package purchase requests and confirm payments." />
      {import.meta.env.DEV && (
        <button
          type="button"
          onClick={async () => {
            const { resetMockSession } = await import('../../api/devReset.js')
            await resetMockSession()
            queryClient.invalidateQueries()
            toast.success('Mock session reset')
          }}
          className="text-xs text-neutral-400 underline hover:text-neutral-600"
        >
          Reset mock requests (dev)
        </button>
      )}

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
        searchPlaceholder="Search user, txn ID, sender"
        filters={[
          { key: 'method', label: 'Method', value: method, options: [{ value: 'all', label: 'All methods' }, { value: 'pm_1', label: 'JazzCash' }, { value: 'pm_2', label: 'EasyPaisa' }], onChange: setMethod },
        ]}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        onReset={resetFilters}
      />

      {query.isPending && <Skeleton className="h-96 w-full rounded-2xl" />}

      {query.isError && (
        <div className="flex flex-col items-start gap-3 rounded-2xl border border-error-200 bg-error-50 p-5">
          <p className="text-sm font-semibold text-error-700">Could not load package requests.</p>
          <Button variant="outline" size="sm" onClick={() => query.refetch()}>Try again</Button>
        </div>
      )}

      {!query.isPending && !query.isError && (
        <DataTable
          columns={columns}
          rows={filtered}
          rowKey="id"
          emptyTitle="No package requests"
          emptyDescription="No requests match your filters."
        />
      )}

      <SideDrawer open={Boolean(drawerId)} onClose={() => setDrawerId(null)} title="Package request detail">
        {drawerItem && (
          <PackageRequestDetail
            request={drawerItem}
            duplicateTxn={duplicateTxn}
            duplicateSender={duplicateSender}
            amountMatches={amountMatches}
            onApprove={() => setApproveTarget(drawerItem)}
            onReject={() => setRejectTarget(drawerItem)}
            loading={approveMutation.isPending || rejectMutation.isPending}
            onOpenImage={() => setImageSrc(drawerItem.screenshot)}
          />
        )}
      </SideDrawer>

      <ImageViewer open={Boolean(imageSrc)} src={imageSrc} onClose={() => setImageSrc(null)} alt="Payment proof" />

      <ConfirmDialog
        open={Boolean(approveTarget)}
        onClose={() => setApproveTarget(null)}
        onConfirm={() => approveTarget && approveMutation.mutate(approveTarget.id)}
        loading={approveMutation.isPending}
        title="Activate package?"
        message={approveTarget ? `Activate ${approveTarget.requestedPackage.name} for ${approveTarget.user.name}? It will start today and expire after ${approveTarget.requestedPackage.durationDays} days.` : ''}
      />

      <ReasonDialog
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        onConfirm={(reason) => rejectTarget && rejectMutation.mutate({ id: rejectTarget.id, reason })}
        title="Reject package request"
        message={rejectTarget ? `Reject ${rejectTarget.user.name}'s payment for ${rejectTarget.requestedPackage.name}? The reason will be shown to the user.` : ''}
        loading={rejectMutation.isPending}
      />
    </div>
  )
}
