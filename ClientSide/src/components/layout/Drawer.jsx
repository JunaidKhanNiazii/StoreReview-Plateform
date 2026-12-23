import { NavLink, useNavigate } from 'react-router-dom'
import {
  Package,
  ReceiptText,
  Gift,
  CreditCard,
  Bell,
  LifeBuoy,
  User,
  LogOut,
  X,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth.js'

const menuItems = [
  { to: '/packages', label: 'Packages', icon: Package },
  { to: '/transactions', label: 'Transactions', icon: ReceiptText },
  { to: '/bonuses', label: 'Bonuses', icon: Gift },
  { to: '/payment-method', label: 'Payment Method', icon: CreditCard },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/support', label: 'Support', icon: LifeBuoy },
  { to: '/profile', label: 'Profile', icon: User },
]

export default function Drawer({ open, onClose, unreadCount = 0 }) {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    onClose()
    logout()
    navigate('/login')
  }

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-primary-50 text-primary-700'
        : 'text-neutral-600 hover:bg-neutral-100'
    }`

  return (
    <div
      className={`fixed inset-0 z-40 transition ${open ? 'pointer-events-auto' : 'pointer-events-none'}`}
      aria-hidden={!open}
    >
      <div
        className={`absolute inset-0 bg-neutral-900/40 transition-opacity ${open ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
      />
      <aside
        className={`absolute right-0 top-0 flex h-full w-[78%] max-w-[320px] flex-col bg-white shadow-2xl transition-transform duration-300 ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
          <span className="font-heading text-base font-bold text-neutral-800">Menu</span>
          <button
            type="button"
            aria-label="Close menu"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-full text-neutral-500 transition hover:bg-neutral-100"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {menuItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={`${linkClass} ${item.to === '/profile' ? 'lg:hidden' : ''}`}
              onClick={onClose}
            >
              <item.icon size={18} />
              <span className="flex-1">{item.label}</span>
              {item.to === '/notifications' && unreadCount > 0 && <span className="rounded-full bg-error-500 px-1.5 py-0.5 text-[10px] font-bold text-white">{unreadCount > 9 ? '9+' : unreadCount}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-neutral-100 p-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-semibold text-error-600 transition hover:bg-error-50"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>
    </div>
  )
}
