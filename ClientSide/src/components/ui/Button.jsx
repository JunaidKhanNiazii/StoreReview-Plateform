import { LoaderCircle } from 'lucide-react'

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  rightIcon: RightIcon,
  className = '',
  ...props
}) {
  const variants = {
    primary: 'bg-primary-gradient text-white shadow-md shadow-primary-700/20 hover:brightness-105',
    outline: 'border-2 border-primary-700 bg-white text-primary-700 hover:bg-primary-50',
    secondary: 'bg-secondary-500 text-white hover:bg-secondary-600',
    ghost: 'text-neutral-700 hover:bg-neutral-100',
    danger: 'bg-error-500 text-white hover:bg-error-600',
  }
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-5 py-3 text-base',
  }
  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-md font-semibold transition duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && <LoaderCircle size={18} className="animate-spin" />}
      {children}
      {!loading && RightIcon && <RightIcon size={22} strokeWidth={2.5} />}
    </button>
  )
}
