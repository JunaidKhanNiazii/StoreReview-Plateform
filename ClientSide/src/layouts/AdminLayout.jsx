import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight, LogOut, Menu, ShieldCheck, UserCog, X } from 'lucide-react'
import { useAuth } from '../hooks/useAuth.js'
import useAdminPendingCounts from '../hooks/useAdminPendingCounts.js'
import accountApi from '../api/admin/account.api.js'
import { adminNavGroups, getAdminPageTitle } from '../utils/adminNavItems.js'
import Modal from '../components/ui/Modal.jsx'
import Button from '../components/ui/Button.jsx'
import AdminBell from '../components/admin/topbar/AdminBell.jsx'
import AdminSearch from '../components/admin/topbar/AdminSearch.jsx'

const navLinkClass = ({ isActive }) =>
  `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-primary-50 text-primary-700' : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-800'
  }`

function PendingBadge({ count }) {
  if (!count) return null
  return (
    <span className="ml-auto rounded-full bg-error-500 px-2 py-0.5 text-xs font-semibold text-white">
      {count > 99 ? '99+' : count}
    </span>
  )
}

function SidebarContent({ collapsed, onNavigate, pending }) {
  return (
    <div className="flex h-full flex-col">
      <div className={`flex h-16 items-center gap-2 px-4 ${collapsed ? 'justify-center' : ''}`}>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary-gradient text-white">
          <ShieldCheck size={18} />
        </span>
        {!collapsed && (
          <>
            <span className="font-heading text-base font-bold text-neutral-800">SR</span>
            <span className="rounded-full bg-primary-50 px-2 py-0.5 text-xs font-semibold text-primary-700">Admin</span>
          </>
        )}
      </div>

      <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-2">
        {adminNavGroups.map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <p className="mb-1.5 px-3 text-xs font-semibold uppercase tracking-wide text-neutral-400">{group.label}</p>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon
                const count = item.pendingKey ? pending?.[item.pendingKey] : 0
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/admin'}
                    title={collapsed ? item.label : undefined}
                    onClick={onNavigate}
                    className={navLinkClass}
                  >
                    <Icon size={18} className="shrink-0" />
                    {!collapsed && (
                      <>
                        <span className="truncate">{item.label}</span>
                        <PendingBadge count={count} />
                      </>
                    )}
                  </NavLink>
                )
              })}
            </div>
          </div>
        ))}
      </nav>
    </div>
  )
}

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { data: pending } = useAdminPendingCounts()
  const { data: account } = useQuery({ queryKey: ['admin', 'account'], queryFn: accountApi.getAccount })
  const [collapsed, setCollapsed] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const displayName = account?.name || user?.name || 'Admin'
  const initial = displayName.charAt(0).toUpperCase()

  return (
    <div className="min-h-screen bg-primary-50/40">
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden border-r border-neutral-200 bg-white transition-[width] duration-200 lg:block ${collapsed ? 'w-20' : 'w-[260px]'
          }`}
      >
        <SidebarContent collapsed={collapsed} pending={pending} />
        <button
          type="button"
          onClick={() => setCollapsed((value) => !value)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="absolute -right-3 top-20 grid h-6 w-6 place-items-center rounded-full border border-neutral-200 bg-white text-neutral-600 shadow-sm transition hover:text-primary-700"
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-40 bg-neutral-900/40 lg:hidden" onMouseDown={() => setDrawerOpen(false)}>
          <aside
            className="flex h-full w-[260px] max-w-[85vw] flex-col bg-white shadow-2xl"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-end p-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="grid h-9 w-9 place-items-center rounded-full text-neutral-500 hover:bg-neutral-100"
              >
                <X size={20} />
              </button>
            </div>
            <SidebarContent collapsed={false} pending={pending} onNavigate={() => setDrawerOpen(false)} />
          </aside>
        </div>
      )}

      <div className={`flex min-h-screen flex-col transition-[padding] duration-200 ${collapsed ? 'lg:pl-20' : 'lg:pl-[260px]'}`}>
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-neutral-200 bg-white/95 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            className="grid h-10 w-10 place-items-center rounded-xl text-neutral-600 hover:bg-neutral-100 lg:hidden"
          >
            <Menu size={20} />
          </button>
          <h1 className="font-heading text-lg font-bold text-neutral-800">{getAdminPageTitle(pathname)}</h1>

          <AdminSearch />

          <AdminBell />

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              className="flex items-center gap-2 rounded-xl p-1 pr-2 transition hover:bg-neutral-100"
            >
              {(account?.avatar || user?.avatar) ? (
                <img src={account?.avatar || user?.avatar} alt="" className="h-8 w-8 rounded-full object-cover" />
              ) : (
                <span className="grid h-8 w-8 place-items-center rounded-full bg-primary-gradient text-sm font-semibold text-white">
                  {initial}
                </span>
              )}
              <span className="hidden text-sm font-semibold text-neutral-800 sm:inline">{displayName}</span>
            </button>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setMenuOpen(false)} />
                <div role="menu" className="absolute right-0 z-40 mt-2 w-56 overflow-hidden rounded-2xl border border-neutral-100 bg-white py-2 shadow-xl">
                  <div className="px-4 py-2">
                    <p className="text-sm font-semibold text-neutral-800">{displayName}</p>
                    <p className="truncate text-xs text-neutral-500">{account?.email || user?.email}</p>
                  </div>
                  <div className="my-1 border-t border-neutral-100" />
                  <Link
                    to="/admin/account"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                  >
                    <UserCog size={16} />
                    My Account
                  </Link>
                  <Link
                    to="/dashboard"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                  >
                    Back to user site
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false)
                      setLogoutOpen(true)
                    }}
                    className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-error-600 hover:bg-error-50"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </header>

        <main className="w-full flex-1 px-4 py-6 sm:px-6">
          <div className="mx-auto w-full max-w-[1400px]">
            <Outlet />
          </div>
        </main>
      </div>

      <Modal
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        title="Log out of admin?"
        footer={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setLogoutOpen(false)} className="flex-1">
              Cancel
            </Button>
            <Button variant="danger" onClick={handleLogout} className="flex-1">
              Logout
            </Button>
          </div>
        }
      >
        <p className="text-sm text-neutral-600">You will need to sign in again to access the admin panel.</p>
      </Modal>
    </div>
  )
}
