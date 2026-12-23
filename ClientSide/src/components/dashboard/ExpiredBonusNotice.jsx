import { useState } from 'react'
import { AlertTriangle, X } from 'lucide-react'

export default function ExpiredBonusNotice({ name, onClose }) {
  const [dismissed, setDismissed] = useState(false)
  if (dismissed) return null

  const handleClose = () => {
    setDismissed(true)
    onClose?.()
  }

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-error-200 bg-error-50 px-4 py-3.5">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-error-100 text-error-600">
        <AlertTriangle size={16} />
      </span>
      <p className="flex-1 text-xs font-medium text-error-700">
        Your bonus <span className="font-bold">&lsquo;{name}&rsquo;</span> has expired.
      </p>
      <button
        type="button"
        aria-label="Dismiss"
        onClick={handleClose}
        className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-error-600 transition hover:bg-error-100"
      >
        <X size={15} />
      </button>
    </div>
  )
}
