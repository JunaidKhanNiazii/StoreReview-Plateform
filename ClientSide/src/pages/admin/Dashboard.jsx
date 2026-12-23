import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { AlertTriangle, ArrowDownToLine, Banknote, FileCheck, Package, PackageCheck, UserCheck, Users, Wallet } from 'lucide-react'
import dashboardApi from '../../api/admin/dashboard.api.js'
import PageHeader from '../../components/admin/PageHeader.jsx'
import StatCard from '../../components/admin/StatCard.jsx'
import Button from '../../components/ui/Button.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import { formatRelativeTime } from '../../utils/formatRelativeTime.js'

const number = (value) => Number(value || 0).toLocaleString()

const STAT_CONFIG = [
  { key: 'totalUsers', label: 'Total users', icon: Users, format: number },
  { key: 'activePackages', label: 'Active packages', icon: Package, format: number },
  { key: 'todayTaskEarnings', label: "Today's task earnings", icon: Banknote, format: number },
  { key: 'todayWithdrawals', label: "Today's withdrawals", icon: ArrowDownToLine, format: number },
  { key: 'walletLiability', label: 'Wallet liability', icon: Wallet, format: number },
]

const PENDING_CONFIG = [
  { key: 'taskSubmissions', label: 'Task submissions', to: '/admin/submissions', icon: FileCheck },
  { key: 'packageRequests', label: 'Package requests', to: '/admin/package-requests', icon: PackageCheck },
  { key: 'withdrawals', label: 'Withdrawals', to: '/admin/withdrawals', icon: Wallet },
  { key: 'referralApprovals', label: 'Referral approvals', to: '/admin/referral-approvals', icon: UserCheck },
]

const ALERT_CONFIG = [
  { key: 'packagesExpiringSoon', label: 'Packages expiring soon', to: '/admin/packages' },
  { key: 'bonusesExpiringToday', label: 'Bonuses expiring today', to: '/admin/bonuses' },
  { key: 'openTicketsOver24h', label: 'Open tickets older than 24h', to: '/admin/tickets' },
]

function ageLabel(oldestAt) {
  return oldestAt ? `Oldest ${formatRelativeTime(oldestAt).toLowerCase()}` : 'Nothing waiting'
}

function WeeklyChart({ weekly }) {
  const maxValue = Math.max(1, ...weekly.flatMap((day) => [day.earnings, day.withdrawals]))
  return (
    <div className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-heading text-base font-bold text-neutral-800">Last 7 days</h2>
        <div className="flex items-center gap-4 text-xs text-neutral-500">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-primary-500" /> Earnings
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-accent-400" /> Withdrawals
          </span>
        </div>
      </div>
      <div className="mt-6 grid h-56 grid-cols-7 items-end gap-3">
        {weekly.map((day) => (
          <div key={day.date} className="flex h-full flex-col justify-end gap-2">
            <div className="flex h-full items-end justify-center gap-1">
              <div
                title={`Earnings ${number(day.earnings)}`}
                className="w-1/2 max-w-6 rounded-t-md bg-primary-500 transition-all duration-500"
                style={{ height: `${(day.earnings / maxValue) * 100}%` }}
              />
              <div
                title={`Withdrawals ${number(day.withdrawals)}`}
                className="w-1/2 max-w-6 rounded-t-md bg-accent-400 transition-all duration-500"
                style={{ height: `${(day.withdrawals / maxValue) * 100}%` }}
              />
            </div>
            <span className="text-center text-xs text-neutral-500">
              {new Date(day.date).toLocaleDateString(undefined, { weekday: 'short' })}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

function ActivityList({ activity }) {
  return (
    <div className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
      <h2 className="font-heading text-base font-bold text-neutral-800">Recent activity</h2>
      <ul className="mt-4 divide-y divide-neutral-100">
        {activity.map((entry) => (
          <li key={entry.id} className="flex items-start justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm text-neutral-800">{entry.action}</p>
              <p className="text-xs text-neutral-500">{entry.actor}</p>
            </div>
            <time dateTime={entry.createdAt} className="shrink-0 text-xs text-neutral-400">
              {formatRelativeTime(entry.createdAt)}
            </time>
          </li>
        ))}
      </ul>
    </div>
  )
}

function AlertsCard({ alerts }) {
  return (
    <div className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
      <h2 className="font-heading text-base font-bold text-neutral-800">Alerts</h2>
      <ul className="mt-4 space-y-3">
        {ALERT_CONFIG.map((alert) => {
          const count = alerts[alert.key] ?? 0
          return (
            <li key={alert.key} className="flex items-center justify-between gap-3 rounded-xl bg-neutral-50 px-3 py-2.5">
              <span className="flex items-center gap-2 text-sm text-neutral-700">
                <AlertTriangle size={16} className={count > 0 ? 'text-warning-600' : 'text-neutral-400'} />
                {alert.label}
              </span>
              <Link to={alert.to} className="text-sm font-semibold text-neutral-800 hover:text-primary-700">
                {count}
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {STAT_CONFIG.map((stat) => (
          <Skeleton key={stat.key} className="h-28 w-full rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {PENDING_CONFIG.map((item) => (
          <Skeleton key={item.key} className="h-32 w-full rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-80 w-full rounded-2xl" />
    </div>
  )
}

export default function Dashboard() {
  const { data, isPending, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: dashboardApi.getDashboard,
  })

  if (isPending) return <DashboardSkeleton />

  if (isError) {
    return (
      <div className="space-y-4">
        <PageHeader title="Dashboard" />
        <div className="flex flex-col items-start gap-3 rounded-2xl border border-error-200 bg-error-50 p-5">
          <p className="text-sm font-semibold text-error-700">Could not load the dashboard.</p>
          <p className="text-sm text-error-600">{error?.message || 'Please try again.'}</p>
          <Button variant="outline" size="sm" loading={isFetching} onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" subtitle="Today's platform health at a glance" />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {STAT_CONFIG.map((stat) => {
          const value = data.stats[stat.key]
          return (
            <StatCard
              key={stat.key}
              label={stat.label}
              value={stat.format(value.value)}
              icon={stat.icon}
              trend={value.trend}
            />
          )
        })}
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {PENDING_CONFIG.map((item) => {
          const Icon = item.icon
          const pending = data.pending[item.key]
          const needsAction = pending.count > 0
          return (
            <Link
              key={item.key}
              to={item.to}
              className={`group rounded-2xl border p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                needsAction ? 'border-warning-200 bg-warning-50' : 'border-neutral-100 bg-white'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  className={`grid h-10 w-10 place-items-center rounded-xl ${
                    needsAction ? 'bg-warning-100 text-warning-700' : 'bg-neutral-100 text-neutral-500'
                  }`}
                >
                  <Icon size={20} />
                </span>
                <span className="text-xs font-semibold text-primary-700 opacity-0 transition group-hover:opacity-100">
                  Review
                </span>
              </div>
              <p className="mt-4 text-sm font-medium text-neutral-600">{item.label}</p>
              <p className="font-heading text-3xl font-bold text-neutral-800">{number(pending.count)}</p>
              <p className="mt-1 text-xs text-neutral-500">{ageLabel(pending.oldestAt)}</p>
            </Link>
          )
        })}
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <WeeklyChart weekly={data.weekly} />
        </div>
        <AlertsCard alerts={data.alerts} />
      </section>

      <section>
        <ActivityList activity={data.activity} />
      </section>
    </div>
  )
}
