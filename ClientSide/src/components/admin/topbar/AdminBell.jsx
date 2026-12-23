/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bell, ChevronRight, FileCheck, PackageCheck, UserCheck, Wallet } from 'lucide-react'
import useAdminPendingCounts from '../../../hooks/useAdminPendingCounts.js'

const ROWS = [
  { key: 'taskSubmissions', label: 'Task Submissions', to: '/admin/submissions', icon: FileCheck },
  { key: 'packageRequests', label: 'Package Requests', to: '/admin/package-requests', icon: PackageCheck },
  { key: 'withdrawals', label: 'Withdrawals', to: '/admin/withdrawals', icon: Wallet },
  { key: 'referralApprovals', label: 'Referral Approvals', to: '/admin/referral-approvals', icon: UserCheck },
]

const totalBadge = (total) => (total > 99 ? '99+' : total)

export default function AdminBell() {
  const navigate = useNavigate()
  const { data: pending } = useAdminPendingCounts()
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)

  const total = ROWS.reduce((sum, row) => sum + (pending?.[row.key] || 0), 0)

  useEffect(() => {
    if (!open) return undefined
    const onPointerDown = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) setOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const go = (to) => {
    setOpen(false)
    navigate(to)
  }

  return (
    <div ref={wrapRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={total ? `Notifications, ${total} pending approvals` : 'Notifications'}
        aria-haspopup="menu"
        aria-expanded={open}
        className="relative grid h-10 w-10 place-items-center rounded-xl bg-primary-50 text-primary-700 transition hover:bg-primary-100"
      >
        <Bell size={20} />
        {total > 0 && (
          <span className="absolute -right-1 -top-1 min-w-[20px] rounded-full bg-error-500 px-1.5 py-0.5 text-center text-[10px] font-bold leading-none text-white ring-2 ring-white">
            {totalBadge(total)}
          </span>
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-80 max-w-[calc(100vw-24px)] overflow-hidden rounded-2xl border border-neutral-100 bg-white shadow-xl"
        >
          <div className="border-b border-neutral-100 px-4 py-3">
            <p className="text-sm font-bold text-neutral-800">Pending approvals</p>
          </div>
          <div className="py-1">
            {ROWS.map((row) => {
              const Icon = row.icon
              const count = pending?.[row.key] || 0
              return (
                <button
                  key={row.key}
                  type="button"
                  role="menuitem"
                  onClick={() => go(row.to)}
                  className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-neutral-50 ${count ? 'text-neutral-800' : 'text-neutral-400'}`}
                >
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${count ? 'bg-primary-50 text-primary-700' : 'bg-neutral-100 text-neutral-400'}`}>
                    <Icon size={16} />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{row.label}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${count ? 'bg-error-50 text-error-700' : 'bg-neutral-100 text-neutral-400'}`}>
                    {totalBadge(count)}
                  </span>
                </button>
              )
            })}
          </div>
          <div className="border-t border-neutral-100 px-4 py-2.5">
            <Link
              to="/admin/audit-logs"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between text-sm font-semibold text-primary-700 hover:text-primary-800"
            >
              View all activity
              <ChevronRight size={16} />
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
