/* eslint-disable react/prop-types */
import { NavLink } from 'react-router-dom'
import { Bell, Menu } from 'lucide-react'
import Logo from '../common/Logo.jsx'
import navItems from '../../utils/navItems.js'

export default function Header({ unreadCount = 0, onOpenDrawer, subPage = false }) {
  return (
    <header className={`sticky top-0 z-20 bg-primary-50 px-5 py-4 lg:bg-white lg:px-0 lg:py-3 lg:shadow-md ${subPage ? 'hidden lg:block' : ''}`}>
      <div className="mx-auto flex max-w-[1100px] items-center justify-between gap-6">
        <div className="flex shrink-0 items-center gap-2.5">
          <Logo size={48} className="shrink-0" />
          <div className="leading-tight">
            <p className="font-heading text-sm font-bold text-neutral-800 lg:text-base">
              StoresReviewer<span className="text-primary-700">.com</span>
            </p>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-primary-700">
              Review | Rate
            </p>
          </div>
        </div>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-neutral-600 hover:bg-primary-50 hover:text-primary-700'
                }`
              }
            >
              <item.icon size={17} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          <NavLink
            to="/notifications"
            aria-label="Notifications"
            className="relative grid h-10 w-10 place-items-center rounded-full bg-primary-100 text-primary-700 transition hover:bg-primary-200"
          >
            <Bell size={18} />
            {unreadCount > 0 && <span className="absolute -right-1 -top-1 min-w-4 rounded-full bg-error-500 px-1 text-center text-[9px] font-bold leading-4 text-white ring-2 ring-white">{unreadCount > 9 ? '9+' : unreadCount}</span>}
          </NavLink>

          <button
            type="button"
            aria-label="Open menu"
            onClick={onOpenDrawer}
            className="grid h-10 w-10 place-items-center rounded-full bg-primary-100 text-primary-700 transition hover:bg-primary-200"
          >
            <Menu size={18} />
          </button>
        </div>
      </div>
    </header>
  )
}
