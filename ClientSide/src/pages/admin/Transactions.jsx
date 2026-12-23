import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Download } from 'lucide-react'
import PageHeader from '../../components/admin/PageHeader.jsx'
import FilterBar from '../../components/admin/FilterBar.jsx'
import DataTable from '../../components/admin/DataTable.jsx'
import SideDrawer from '../../components/admin/SideDrawer.jsx'
import ReasonDialog from '../../components/admin/ReasonDialog.jsx'
import StatusBadge from '../../components/common/StatusBadge.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import Button from '../../components/ui/Button.jsx'
import TransactionSummary from '../../components/admin/transactions/TransactionSummary.jsx'
import TransactionDetail from '../../components/admin/transactions/TransactionDetail.jsx'
import transactionsApi from '../../api/admin/transactions.api.js'
import { TYPE_LABELS, TYPE_OPTIONS, referenceHref } from '../../utils/transactionOptions.js'
import { buildTransactionsCsv } from '../../utils/transactionsCsv.js'
import { formatCurrency } from '../../utils/formatCurrency.js'
import { formatDate } from '../../utils/formatDate.js'

const PAGE_SIZE = 15

const DIRECTION_OPTIONS = [
  { value: 'all', label: 'Both directions' },
  { value: 'credit', label: 'Credit (+)' },
  { value: 'debit', label: 'Debit (-)' },
]

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'credited', label: 'Credited' },
  { value: 'rejected', label: 'Rejected' },
]

const AMOUNT_RANGES = [
  { value: 'all', label: 'Any amount', min: null, max: null },
  { value: 'under_500', label: 'Under Rs. 500', min: 0, max: 499 },
  { value: '500_2000', label: 'Rs. 500 - 2,000', min: 500, max: 2000 },
  { value: 'over_2000', label: 'Over Rs. 2,000', min: 2001, max: null },
]

const EMPTY_DATE_RANGE = { from: '', to: '' }

export default function Transactions() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [directionFilter, setDirectionFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [dateRange, setDateRange] = useState(EMPTY_DATE_RANGE)
  const [amountRange, setAmountRange] = useState('all')
  const [sort, setSort] = useState({ key: 'date', dir: 'desc' })
  const [page, setPage] = useState(1)
  const [drawerId, setDrawerId] = useState(null)
  const [reverseOpen, setReverseOpen] = useState(false)

  const range = AMOUNT_RANGES.find((r) => r.value === amountRange) ?? AMOUNT_RANGES[0]
  const filters = {
    search,
    type: typeFilter,
    direction: directionFilter,
    status: statusFilter,
    amountMin: range.min,
    amountMax: range.max,
    dateFrom: dateRange.from,
    dateTo: dateRange.to,
    sortKey: sort.key,
    sortDir: sort.dir,
  }

  const query = useQuery({
    queryKey: ['admin', 'transactions', 'list', filters, page],
    queryFn: () => transactionsApi.listTransactions(filters, { page, pageSize: PAGE_SIZE }),
  })

  const detailQuery = useQuery({
    queryKey: ['admin', 'transactions', 'detail', drawerId],
    queryFn: () => transactionsApi.getTransaction(drawerId),
    enabled: Boolean(drawerId),
  })

  const reverseMutation = useMutation({
    mutationFn: ({ id, reason }) => transactionsApi.createReversal(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'transactions'] })
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] })
      setReverseOpen(false)
      toast.success('Reversing entry created')
    },
    onError: (error) => toast.error(error.message || 'Unable to create reversing entry'),
  })

  const changeFilter = (setter) => (value) => {
    setter(value)
    setPage(1)
  }

  const handleExport = async () => {
    try {
      const { rows } = await transactionsApi.listTransactions(filters, { page: 1, pageSize: Number.MAX_SAFE_INTEGER })
      const blob = new Blob([buildTransactionsCsv(rows, TYPE_LABELS)], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `transactions-${new Date().toISOString().slice(0, 10)}.csv`
      link.click()
      URL.revokeObjectURL(url)
      toast.success('CSV exported')
    } catch (error) {
      toast.error(error.message || 'Could not export CSV')
    }
  }

  const tx = detailQuery.data
  const reversalMessage = tx ? (
    <>
      <span className="mb-2 block">The original entry stays unchanged. A new reversing entry is recorded and linked to it.</span>
      <span className="block font-semibold text-neutral-800">
        {tx.direction === 'credit' ? 'Debit' : 'Credit'} {formatCurrency(tx.amount)} {tx.direction === 'credit' ? 'from' : 'to'} {tx.userName}
      </span>
    </>
  ) : null

  const columns = [
    { key: 'date', label: 'Date', sortable: true, render: (r) => <span className="text-xs text-neutral-500">{formatDate(r.date, { hour: '2-digit', minute: '2-digit' })}</span> },
    { key: 'id', label: 'Transaction ID', sortable: true, render: (r) => <span className="font-mono text-xs text-neutral-600">{r.id}</span> },
    { key: 'userName', label: 'User', sortable: true, render: (r) => (
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-neutral-800">{r.userName}</p>
        <p className="truncate text-xs text-neutral-500">{r.userEmail}</p>
      </div>
    ) },
    { key: 'type', label: 'Type', sortable: true, render: (r) => <span className="text-sm text-neutral-700">{TYPE_LABELS[r.type] || r.type}</span> },
    { key: 'direction', label: 'Direction', render: (r) => (
      <span className={`text-sm font-semibold ${r.direction === 'credit' ? 'text-success-600' : 'text-error-600'}`}>
        {r.direction === 'credit' ? '+ Credit' : '- Debit'}
      </span>
    ) },
    { key: 'amount', label: 'Amount', align: 'right', sortable: true, render: (r) => <span className="text-sm font-semibold text-neutral-800">{formatCurrency(r.amount)}</span> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'reference', label: 'Reference', render: (r) => {
      const href = referenceHref(r)
      return href
        ? <Link to={href} className="font-mono text-xs text-primary-700 hover:underline">{r.reference}</Link>
        : <span className="font-mono text-xs text-neutral-500">{r.reference}</span>
    } },
    { key: 'actions', label: 'Actions', render: (r) => (
      <Button variant="ghost" size="sm" onClick={() => setDrawerId(r.id)}>View</Button>
    ) },
  ]

  const resetFilters = () => {
    setSearch('')
    setTypeFilter('all')
    setDirectionFilter('all')
    setStatusFilter('all')
    setAmountRange('all')
    setDateRange(EMPTY_DATE_RANGE)
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Transactions" subtitle="The full ledger. Transactions are never edited or deleted. Mistakes are fixed with a reversing entry." />

      <TransactionSummary summary={query.data?.summary} loading={query.isPending} />

      <FilterBar
        search={search}
        onSearchChange={changeFilter(setSearch)}
        searchPlaceholder="Search user, reference, or transaction ID"
        filters={[
          { key: 'type', label: 'Type', value: typeFilter, options: TYPE_OPTIONS, onChange: changeFilter(setTypeFilter) },
          { key: 'direction', label: 'Direction', value: directionFilter, options: DIRECTION_OPTIONS, onChange: changeFilter(setDirectionFilter) },
          { key: 'status', label: 'Status', value: statusFilter, options: STATUS_OPTIONS, onChange: changeFilter(setStatusFilter) },
          { key: 'amount', label: 'Amount', value: amountRange, options: AMOUNT_RANGES.map((r) => ({ value: r.value, label: r.label })), onChange: changeFilter(setAmountRange) },
        ]}
        dateRange={dateRange}
        onDateRangeChange={changeFilter(setDateRange)}
        onReset={resetFilters}
      />

      <div className="flex justify-end">
        <Button variant="outline" size="sm" onClick={handleExport} disabled={query.isPending}>
          <Download size={14} /> Export CSV
        </Button>
      </div>

      {query.isError && (
        <div className="flex flex-col items-start gap-3 rounded-2xl border border-error-200 bg-error-50 p-5">
          <p className="text-sm font-semibold text-error-700">Could not load transactions.</p>
          <Button variant="outline" size="sm" onClick={() => query.refetch()}>Try again</Button>
        </div>
      )}

      {!query.isError && (
        <DataTable
          columns={columns}
          rows={query.data?.rows ?? []}
          rowKey="id"
          loading={query.isPending}
          emptyTitle="No transactions"
          emptyDescription="No transactions match your filters."
          pageSize={PAGE_SIZE}
          serverPaging={{
            page: query.data?.page ?? page,
            pageCount: query.data?.pageCount ?? 1,
            total: query.data?.total ?? 0,
            sort,
            onPageChange: setPage,
            onSortChange: setSort,
          }}
        />
      )}

      <SideDrawer open={Boolean(drawerId)} onClose={() => setDrawerId(null)} title="Transaction detail">
        {detailQuery.isPending && <Skeleton className="h-96 w-full rounded-2xl" />}
        {detailQuery.isError && (
          <div className="flex flex-col items-start gap-3 rounded-2xl border border-error-200 bg-error-50 p-4">
            <p className="text-sm font-semibold text-error-700">Could not load this transaction.</p>
            <Button variant="outline" size="sm" onClick={() => detailQuery.refetch()}>Try again</Button>
          </div>
        )}
        {tx && (
          <TransactionDetail
            tx={tx}
            onReverse={() => setReverseOpen(true)}
            onOpenTransaction={setDrawerId}
            loading={reverseMutation.isPending}
          />
        )}
      </SideDrawer>

      <ReasonDialog
        open={reverseOpen && Boolean(tx)}
        onClose={() => setReverseOpen(false)}
        onConfirm={(reason) => reverseMutation.mutate({ id: drawerId, reason })}
        title="Create reversing entry"
        message={reversalMessage}
        confirmLabel="Create reversing entry"
        placeholder="Explain why this reversal is needed"
        minLength={10}
        loading={reverseMutation.isPending}
      />
    </div>
  )
}
