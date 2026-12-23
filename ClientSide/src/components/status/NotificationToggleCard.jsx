import { Bell } from 'lucide-react'
import toast from 'react-hot-toast'

export default function NotificationToggleCard() {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-neutral-100 bg-white p-4 shadow-[0_4px_18px_rgba(0,87,255,0.06)]">
      <div className="flex items-center gap-3">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary-600">
          <Bell size={20} />
        </div>
        <div>
          <p className="text-sm font-bold text-neutral-800">Enable Notifications</p>
          <p className="text-xs text-neutral-500">Turn on notifications to get instant updates about your request approval.</p>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={false}
        onClick={() => toast('Coming soon')}
        className="relative h-7 w-12 shrink-0 rounded-full bg-neutral-200 transition-colors"
      >
        <span className="absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform" />
      </button>
    </div>
  )
}
