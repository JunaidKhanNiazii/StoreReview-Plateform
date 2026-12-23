import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Download } from 'lucide-react'
import PageHeader from '../../components/admin/PageHeader.jsx'
import DataTable from '../../components/admin/DataTable.jsx'
import EmptyState from '../../components/common/EmptyState.jsx'
import StatusBadge from '../../components/common/StatusBadge.jsx'
import Button from '../../components/ui/Button.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import RangeBar from '../../components/admin/reports/RangeBar.jsx'
import ReportStatCards from '../../components/admin/reports/ReportStatCards.jsx'
import BarChart from '../../components/admin/reports/BarChart.jsx'
import ProfitCheck from '../../components/admin/reports/ProfitCheck.jsx'
import reportsApi from '../../api/admin/reports.api.js'
import { formatCurrency } from '../../utils/formatCurrency.js'
import { formatDate } from '../../utils/formatDate.js'

const TABS = [
  { key: 'earnings', label: 'Earnings', query: 'getEarningsReport' },
  { key: 'withdrawals', label: 'Withdrawals', query: 'getWithdrawalsReport' },
  { key: 'bonuses', label: 'Bonuses', query: 'getBonusReport' },
  { key: 'referrals', label: 'Referrals', query: 'getReferralReport' },
  { key: 'users', label: 'Users', query: 'getUserGrowth' },
  { key: 'packages', label: 'Packages', query: 'getPackageSalesReport' },
]

const STAT_CARDS = {
  earnings: (s) => [
    { label: 'Credited', value: s.creditedCount },
    { label: 'Pending', value: s.pendingCount },
    { label: 'Rejected', value: s.rejectedCount },
    { label: 'Total paid', value: s.totalPaid, currency: true },
  ],
  withdrawals: (s) => [
    { label: 'Requested', value: s.requested },
    { label: 'Approved', value: s.approved },
    { label: 'Rejected', value: s.rejected },
    { label: 'Avg amount', value: s.average, currency: true },
  ],
  bonuses: (s) => [
    { label: 'Grants', value: s.grantedCount },
    { label: 'Paid', value: s.paid, currency: true },
    { label: 'Expired', value: s.expiredCount },
    { label: 'Active bonuses', value: s.activeBonuses },
  ],
  referrals: (s) => [
    { label: 'Total', value: s.totalReferrals },
    { label: 'Credited', value: s.creditedCount },
    { label: 'Pending', value: s.pendingCount },
    { label: 'Commissions', value: s.totalCommission, currency: true },
  ],
  users: (s) => [
    { label: 'Signups', value: s.signups },
    { label: 'Verified', value: s.verified },
    { label: 'Unverified', value: s.unverified },
    { label: 'Blocked', value: s.blocked },
  ],
  packages: (s) => [
    { label: 'Total sales', value: s.totalSales },
    { label: 'Approved', value: s.approvedSales },
    { label: 'Revenue', value: s.totalRevenue, currency: true },
    { label: 'Active packages', value: s.activePackages },
  ],
}

const COLUMNS = {
  earnings: [
    { key: 'date', label: 'Date', sortable: true, render: (r) => <span className="text-xs text-neutral-500">{formatDate(r.date, { hour: 'numeric', minute: '2-digit' })}</span> },
    { key: 'user', label: 'User', render: (r) => <span className="text-sm text-neutral-700">{r.user}</span> },
    { key: 'platform', label: 'Platform', render: (r) => <span className="text-xs text-neutral-600">{r.platform}</span> },
    { key: 'store', label: 'Store', render: (r) => <span className="text-xs text-neutral-600">{r.store}</span> },
    { key: 'amount', label: 'Amount', align: 'right', sortable: true, render: (r) => <span className="text-sm font-semibold text-neutral-800">{formatCurrency(r.amount)}</span> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ],
  withdrawals: [
    { key: 'date', label: 'Date', sortable: true, render: (r) => <span className="text-xs text-neutral-500">{formatDate(r.date, { hour: 'numeric', minute: '2-digit' })}</span> },
    { key: 'user', label: 'User', render: (r) => <span className="text-sm text-neutral-700">{r.user}</span> },
    { key: 'method', label: 'Method', render: (r) => <span className="text-xs text-neutral-600">{r.method}</span> },
    { key: 'amount', label: 'Amount', align: 'right', sortable: true, render: (r) => <span className="text-sm font-semibold text-neutral-800">{formatCurrency(r.amount)}</span> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ],
  bonuses: [
    { key: 'date', label: 'Date', sortable: true, render: (r) => <span className="text-xs text-neutral-500">{formatDate(r.date)}</span> },
    { key: 'bonus', label: 'Bonus', render: (r) => <span className="text-sm text-neutral-700">{r.bonus}</span> },
    { key: 'user', label: 'User', render: (r) => <span className="text-sm text-neutral-600">{r.user}</span> },
    { key: 'amount', label: 'Amount', align: 'right', sortable: true, render: (r) => <span className="text-sm font-semibold text-neutral-800">{formatCurrency(r.amount)}</span> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ],
  referrals: [
    { key: 'date', label: 'Date', sortable: true, render: (r) => <span className="text-xs text-neutral-500">{formatDate(r.date, { hour: 'numeric', minute: '2-digit' })}</span> },
    { key: 'referrer', label: 'Referrer', render: (r) => <span className="text-sm text-neutral-700">{r.referrer}</span> },
    { key: 'newUser', label: 'New user', render: (r) => <span className="text-sm text-neutral-600">{r.newUser}</span> },
    { key: 'level', label: 'Level', align: 'center', sortable: true, render: (r) => <span className="text-xs text-neutral-600">L{r.level}</span> },
    { key: 'commission', label: 'Commission', align: 'right', sortable: true, render: (r) => <span className="text-sm font-semibold text-neutral-800">{formatCurrency(r.commission)}</span> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ],
  users: [
    { key: 'date', label: 'Joined', sortable: true, render: (r) => <span className="text-xs text-neutral-500">{formatDate(r.date)}</span> },
    { key: 'name', label: 'Name', sortable: true, render: (r) => <span className="text-sm font-medium text-neutral-700">{r.name}</span> },
    { key: 'email', label: 'Email', render: (r) => <span className="text-xs text-neutral-500">{r.email}</span> },
    { key: 'verified', label: 'Verified', render: (r) => <span className={r.verified ? 'text-success-600' : 'text-neutral-400'}>{r.verified ? 'Yes' : 'No'}</span> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ],
  packages: [
    { key: 'date', label: 'Date', sortable: true, render: (r) => <span className="text-xs text-neutral-500">{formatDate(r.date, { hour: 'numeric', minute: '2-digit' })}</span> },
    { key: 'user', label: 'User', render: (r) => <span className="text-sm text-neutral-700">{r.user}</span> },
    { key: 'package', label: 'Package', render: (r) => <span className="text-sm text-neutral-600">{r.package}</span> },
    { key: 'amount', label: 'Amount', align: 'right', sortable: true, render: (r) => <span className="text-sm font-semibold text-neutral-800">{formatCurrency(r.amount)}</span> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ],
}

const buildCsv = (rows, tab) => {
  if (!rows.length) return ''
  const headers = Object.keys(rows[0])
  const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  return [headers.map(escape).join(','), ...rows.map((r) => headers.map((h) => escape(r[h])).join(','))].join('\n')
}

export default function Reports() {
  const [tab, setTab] = useState('earnings')
  const [preset, setPreset] = useState('30d')
  const [custom, setCustom] = useState({ from: '', to: '' })

  const activeTab = TABS.find((t) => t.key === tab)
  const range = { preset, custom }

  const query = useQuery({
    queryKey: ['admin', 'reports', tab, range],
    queryFn: () => reportsApi[activeTab.query](range),
  })

  const handleExport = () => {
    if (!query.data?.rows?.length) {
      toast.error('Nothing to export')
      return
    }
    const blob = new Blob([buildCsv(query.data.rows, tab)], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${tab}-report-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
    toast.success('CSV exported')
  }

  const cards = query.data?.summary ? STAT_CARDS[tab](query.data.summary) : []

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" subtitle="Earnings, withdrawals, bonuses, referrals, users, and packages over any date range." />

      <RangeBar preset={preset} custom={custom} onPresetChange={setPreset} onCustomChange={setCustom} />

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
              tab === t.key ? 'bg-primary-600 text-white' : 'bg-primary-50 text-primary-700 hover:bg-primary-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {query.isError && (
        <div className="flex flex-col items-start gap-3 rounded-2xl border border-error-200 bg-error-50 p-5">
          <p className="text-sm font-semibold text-error-700">Could not load this report.</p>
          <Button variant="outline" size="sm" onClick={() => query.refetch()}>Try again</Button>
        </div>
      )}

      {!query.isError && (
        <>
          <ReportStatCards cards={cards} loading={query.isPending} />

          {query.isPending ? (
            <Skeleton className="h-48 w-full rounded-2xl" />
          ) : query.data?.chart?.length ? (
            <BarChart data={query.data.chart} />
          ) : (
            !query.isPending && <EmptyState title="No data" description="No records in this date range." />
          )}

          {tab === 'packages' && query.data?.profitCheck && <ProfitCheck profitCheck={query.data.profitCheck} />}

          <div className="flex justify-end">
            <Button variant="outline" size="sm" onClick={handleExport} disabled={query.isPending || !query.data?.rows?.length}>
              <Download size={14} /> Export CSV
            </Button>
          </div>

          {query.isPending ? (
            <Skeleton className="h-64 w-full rounded-2xl" />
          ) : query.data?.rows?.length ? (
            <DataTable
              columns={COLUMNS[tab]}
              rows={query.data.rows}
              rowKey="id"
              pageSize={10}
              emptyTitle="No data"
              emptyDescription="No records in this date range."
            />
          ) : (
            <EmptyState title="No data" description="No records in this date range." />
          )}
        </>
      )}
    </div>
  )
}
