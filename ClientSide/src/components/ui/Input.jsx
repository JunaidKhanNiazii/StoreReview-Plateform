import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export default function Input({ label, error, icon: Icon, className = '', type = 'text', ...props }) {
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'
  const inputType = isPassword && visible ? 'text' : type

  return (
    <div className="w-full">
      {label && <label className="mb-1.5 block text-sm font-semibold text-neutral-800">{label}</label>}
      <div className="relative">
        {Icon && <Icon size={22} className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-primary-600" />}
        <input
          type={inputType}
          aria-invalid={Boolean(error)}
          className={`h-14 w-full rounded-xl border-2 border-neutral-200 bg-white px-5 text-base text-neutral-800 outline-none placeholder:text-neutral-400 transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100 ${Icon ? 'pl-14' : ''} ${isPassword ? 'pr-14' : ''} ${error ? 'border-error-500 focus:border-error-500 focus:ring-error-100' : ''} ${className}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            aria-label={visible ? 'Hide password' : 'Show password'}
            onClick={() => setVisible((current) => !current)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-primary-600"
          >
            {visible ? <EyeOff size={22} /> : <Eye size={22} />}
          </button>
        )}
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-error-600">{error}</p>}
    </div>
  )
}
