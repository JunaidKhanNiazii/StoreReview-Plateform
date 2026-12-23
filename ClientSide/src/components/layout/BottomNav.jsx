import { NavLink } from 'react-router-dom'
import navItems from '../../utils/navItems.js'

export default function BottomNav() {
  return (
    <nav
      className="fixed bottom-3 left-1/2 z-40 w-[min(100%-24px,456px)] -translate-x-1/2 md:w-[min(100%-24px,600px)] lg:hidden"
      aria-label="Primary"
    >
      <div className="flex items-center justify-around rounded-2xl border border-neutral-100 bg-white px-2 py-2 shadow-[0_8px_24px_rgba(0,87,255,0.18)]">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `relative flex flex-col items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                isActive ? 'text-primary-700' : 'text-neutral-400'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && <span className="absolute -top-0.5 h-1 w-6 rounded-full bg-primary-600" />}
                <item.icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                {item.label}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
