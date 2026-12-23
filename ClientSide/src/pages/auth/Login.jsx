import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight, LockKeyhole, Mail, UserPlus } from 'lucide-react'
import toast from 'react-hot-toast'
import Button from '../../components/ui/Button.jsx'
import Input from '../../components/ui/Input.jsx'
import { useAuth } from '../../hooks/useAuth.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Login() {
  const { login, isAuthenticated, role, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  // Pehle se login ho to role ke hisaab se seedha sahi jagah
  if (!authLoading && isAuthenticated) {
    return <Navigate to={role === 'admin' ? '/admin' : '/dashboard'} replace />
  }


  const validate = () => {
    const nextErrors = {}
    if (!form.email.trim()) nextErrors.email = 'Email is required.'
    else if (!EMAIL_PATTERN.test(form.email)) nextErrors.email = 'Enter a valid email address.'
    if (!form.password) nextErrors.password = 'Password is required.'
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      const user = await login(form)
      toast.success('Logged in successfully')
      navigate(user.role === 'admin' ? '/admin' : '/dashboard')
    } catch (error) {
      const code = error?.response?.data?.code
      if (code === 'EMAIL_NOT_VERIFIED') {
        navigate('/verify-email', { state: { email: form.email, canResend: true } })
      } else if (code === 'ACCOUNT_BLOCKED') {
        toast.error('Your account has been suspended. Contact support.')
      } else {
        toast.error(error?.response?.data?.message || 'Unable to log in. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <section>
      <div className="mt-2 text-center">
        <h1 className="font-heading text-[28px] font-bold leading-tight text-neutral-800">Welcome Back</h1>
        <p className="mt-2 text-sm text-neutral-500">Login to your account to continue</p>
      </div>

      <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
        <Input
          type="email"
          icon={Mail}
          placeholder="Email Address"
          value={form.email}
          error={errors.email}
          autoComplete="email"
          onChange={(event) => setForm({ ...form, email: event.target.value })}
        />
        <Input
          type="password"
          icon={LockKeyhole}
          placeholder="Password"
          value={form.password}
          error={errors.password}
          autoComplete="current-password"
          onChange={(event) => setForm({ ...form, password: event.target.value })}
        />
        <div className="flex justify-end pt-0.5">
          <Link to="/forgot-password" className="text-sm font-semibold text-primary-700 underline underline-offset-2 hover:text-primary-800">
            Forgot Password?
          </Link>
        </div>
        <Button type="submit" loading={loading} rightIcon={ArrowRight} size="lg" className="mt-1 w-full">
          Login
        </Button>
      </form>

      <div className="my-7 flex items-center gap-4 text-sm font-medium text-neutral-500">
        <span className="h-px flex-1 bg-neutral-200" />
        <span>OR</span>
        <span className="h-px flex-1 bg-neutral-200" />
      </div>

      <Link to="/register" className="block">
        <Button type="button" variant="outline" size="lg" className="w-full" rightIcon={UserPlus}>
          Create New Account
        </Button>
      </Link>

      {import.meta.env.VITE_USE_MOCK === 'true' && import.meta.env.DEV && (
        <button
          type="button"
          onClick={async () => {
            try {
              await login({ email: 'user@test.com', password: 'preview' })
              toast.success('Preview dashboard opened')
              navigate('/dashboard')
            } catch (error) {
              toast.error('Unable to open preview. Please try again.')
            }
          }}
          className="mt-3 block w-full text-center text-xs font-medium text-neutral-400 underline underline-offset-2 hover:text-neutral-600"
        >
          Preview Dashboard
        </button>
      )}
    </section>
  )
}
