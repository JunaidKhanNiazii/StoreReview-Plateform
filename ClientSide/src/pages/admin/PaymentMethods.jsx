import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { ArrowDown, ArrowUp } from 'lucide-react'
import PageHeader from '../../components/admin/PageHeader.jsx'
import DataTable from '../../components/admin/DataTable.jsx'
import SideDrawer from '../../components/admin/SideDrawer.jsx'
import ReasonDialog from '../../components/admin/ReasonDialog.jsx'
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx'
import StatusBadge from '../../components/common/StatusBadge.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import Button from '../../components/ui/Button.jsx'
import paymentMethodsApi, { normalizeAccountNumber } from '../../api/admin/paymentMethods.api.js'
import MethodForm from '../../components/admin/paymentMethods/MethodForm.jsx'

export default function PaymentMethods() {
  const queryClient = useQueryClient()
  const [drawerMode, setDrawerMode] = useState(null)
  const [editInitial, setEditInitial] = useState(null)
  const [deactivateTarget, setDeactivateTarget] = useState(null)
  const [reasonTarget, setReasonTarget] = useState(null)
  const [pendingSave, setPendingSave] = useState(null)

  const query = useQuery({ queryKey: ['admin', 'payment-methods'], queryFn: paymentMethodsApi.list })

  const sorted = useMemo(() => (query.data || []).slice().sort((a, b) => (a.order ?? 99) - (b.order ?? 99)), [query.data])
  const activeCount = sorted.filter((entry) => entry.active).length

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'payment-methods'] })
    queryClient.invalidateQueries({ queryKey: ['payment-methods'] })
  }

  const createMutation = useMutation({
    mutationFn: paymentMethodsApi.create,
    onSuccess: () => { invalidateAll(); setDrawerMode(null); toast.success('Payment method created') },
    onError: (error) => toast.error(error.message || 'Unable to create method'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, values, reason }) => paymentMethodsApi.update(id, values, reason),
    onSuccess: () => { invalidateAll(); setDrawerMode(null); setReasonTarget(null); setPendingSave(null); toast.success('Payment method updated') },
    onError: (error) => toast.error(error.message || 'Unable to update method'),
  })

  const toggleMutation = useMutation({
    mutationFn: ({ id, status }) => paymentMethodsApi.setStatus(id, status),
    onSuccess: () => { invalidateAll(); setDeactivateTarget(null); toast.success('Status updated') },
    onError: (error) => toast.error(error.message || 'Unable to update status'),
  })

  const reorderMutation = useMutation({
    mutationFn: ({ id, direction }) => paymentMethodsApi.reorder(id, direction),
    onSuccess: () => invalidateAll(),
    onError: (error) => toast.error(error.message || 'Unable to reorder'),
  })

  const busy = createMutation.isPending || updateMutation.isPending || toggleMutation.isPending || reorderMutation.isPending

  const openCreate = () => { setEditInitial(null); setDrawerMode('create') }
  const openEdit = (row) => { setEditInitial(row); setDrawerMode('edit') }

  const handleDeactivateClick = (row) => {
    if (activeCount <= 1) {
      toast.error('Keep at least one payment method active. Users need one to send payments.')
      return
    }
    setDeactivateTarget(row)
  }

  const handleSave = (values) => {
    const accountChanged = drawerMode === 'edit' && values.receivingAccountNumber !== normalizeAccountNumber(editInitial.receivingAccountNumber)
    if (accountChanged) {
      setPendingSave(values)
      setReasonTarget(editInitial)
    } else if (drawerMode === 'edit') {
      updateMutation.mutate({ id: editInitial.id, values, reason: null })
    } else {
      createMutation.mutate(values)
    }
  }

  const handleReasonConfirm = (reason) => {
    if (pendingSave) updateMutation.mutate({ id: reasonTarget.id, values: pendingSave, reason })
  }

  const columns = [
    { key: 'logo', label: 'Logo', render: (row) => (
      row.logoImage
        ? <img src={row.logoImage} alt="" className="h-12 w-12 rounded-xl object-contain" />
        : <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary-50 text-sm font-bold text-primary-700">{row.logo}</div>
    ) },
    { key: 'name', label: 'Method', sortable: true, render: (row) => <span className="text-sm font-semibold text-neutral-800">{row.name}</span> },
    { key: 'receivingAccountTitle', label: 'Account title', render: (row) => <span className="text-sm text-neutral-700">{row.receivingAccountTitle}</span> },
    { key: 'receivingAccountNumber', label: 'Account number', render: (row) => <span className="font-mono text-xs text-neutral-700">{row.receivingAccountNumber}</span> },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.active ? 'active' : 'inactive'} /> },
    { key: 'pendingRequests', label: 'Usage', align: 'center', render: (row) => (
      <span className={`text-xs font-medium ${row.pendingRequests > 0 ? 'text-warning-700' : 'text-neutral-500'}`}>
        Used in {row.pendingRequests} pending {row.pendingRequests === 1 ? 'request' : 'requests'}
      </span>
    ) },
    { key: 'order', label: 'Order', align: 'center', render: (row) => (
      <div className="flex items-center justify-center gap-1">
        <button
          type="button"
          aria-label="Move up"
          disabled={busy || row === sorted[0]}
          onClick={() => reorderMutation.mutate({ id: row.id, direction: 'up' })}
          className="rounded-lg p-1 text-neutral-500 transition hover:bg-neutral-100 hover:text-primary-700 disabled:opacity-30"
        >
          <ArrowUp size={14} />
        </button>
        <button
          type="button"
          aria-label="Move down"
          disabled={busy || row === sorted[sorted.length - 1]}
          onClick={() => reorderMutation.mutate({ id: row.id, direction: 'down' })}
          className="rounded-lg p-1 text-neutral-500 transition hover:bg-neutral-100 hover:text-primary-700 disabled:opacity-30"
        >
          <ArrowDown size={14} />
        </button>
      </div>
    ) },
    { key: 'actions', label: 'Actions', render: (row) => (
      <div className="flex items-center gap-1.5">
        <Button variant="ghost" size="sm" onClick={() => openEdit(row)}>Edit</Button>
        {row.active ? (
          <Button
            variant="ghost"
            size="sm"
            className="text-error-600"
            disabled={busy}
            onClick={() => handleDeactivateClick(row)}
          >
            Deactivate
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled={busy} onClick={() => toggleMutation.mutate({ id: row.id, status: 'active' })}>
            Activate
          </Button>
        )}
      </div>
    ) },
  ]

  return (
    <div className="space-y-6">
      <PageHeader title="Payment Methods" subtitle="Manage the accounts users send package payments to." />

      <div className="flex justify-end">
        <Button variant="primary" onClick={openCreate}>New method</Button>
      </div>

      {query.isPending && <Skeleton className="h-96 w-full rounded-2xl" />}

      {query.isError && (
        <div className="flex flex-col items-start gap-3 rounded-2xl border border-error-200 bg-error-50 p-5">
          <p className="text-sm font-semibold text-error-700">Could not load payment methods.</p>
          <Button variant="outline" size="sm" onClick={() => query.refetch()}>Try again</Button>
        </div>
      )}

      {!query.isPending && !query.isError && (
        <DataTable
          columns={columns}
          rows={sorted}
          rowKey="id"
          emptyTitle="No payment methods"
          emptyDescription="Add a payment method so users can send package payments."
        />
      )}

      <SideDrawer
        open={drawerMode !== null}
        onClose={() => setDrawerMode(null)}
        title={drawerMode === 'edit' ? 'Edit payment method' : 'New payment method'}
      >
        {drawerMode !== null && (
          <MethodForm
            initial={drawerMode === 'edit' ? editInitial : null}
            loading={busy}
            submitLabel={drawerMode === 'edit' ? 'Save changes' : 'Create method'}
            onSave={handleSave}
            onCancel={() => setDrawerMode(null)}
          />
        )}
      </SideDrawer>

      <ConfirmDialog
        open={Boolean(deactivateTarget)}
        onClose={() => setDeactivateTarget(null)}
        onConfirm={() => deactivateTarget && toggleMutation.mutate({ id: deactivateTarget.id, status: 'inactive' })}
        loading={toggleMutation.isPending}
        title={`Deactivate ${deactivateTarget?.name}?`}
        message="Users will no longer see this method as a payment option. Pending requests keep their recorded account details."
      />

      <ReasonDialog
        open={Boolean(reasonTarget)}
        onClose={() => { setReasonTarget(null); setPendingSave(null) }}
        onConfirm={handleReasonConfirm}
        title="Reason required"
        message={(
          <>
            <span className="block rounded-xl bg-warning-50 p-3 text-warning-700">
              Pending package requests were paid to the old number. Keep the old account active until they are reviewed.
            </span>
            <span className="mt-2 block">Record a reason for changing the account number of {reasonTarget?.name}.</span>
          </>
        )}
        loading={updateMutation.isPending}
        confirmLabel="Save with reason"
      />
    </div>
  )
}
