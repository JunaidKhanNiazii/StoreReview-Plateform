import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { LockKeyhole, Mail, Phone, User, UserPlus } from 'lucide-react'
import toast from 'react-hot-toast'
import Button from '../../components/ui/Button.jsx'
import Input from '../../components/ui/Input.jsx'
import { useAuth } from '../../hooks/useAuth.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Register() {
  const { register } = useAuth()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    referralCode: searchParams.get('ref') || '',
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const nextErrors = {}
    if (!form.name.trim()) nextErrors.name = 'Full name is required.'
    else if (form.name.trim().length < 3) nextErrors.name = 'Name must be at least 3 characters.'
    if (!form.email.trim()) nextErrors.email = 'Email is required.'
    else if (!EMAIL_PATTERN.test(form.email)) nextErrors.email = 'Enter a valid email address.'
    if (form.phone && !/^03\d{9}$/.test(form.phone)) nextErrors.phone = 'Phone must be 03XXXXXXXXX.'
    if (!form.password) nextErrors.password = 'Password is required.'
    else if (form.password.length < 8) nextErrors.password = 'Password must be at least 8 characters.'
    else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
      nextErrors.password = 'Password must include a letter and a number.'
    }
    if (!form.confirmPassword) nextErrors.confirmPassword = 'Please confirm your password.'
    else if (form.password !== form.confirmPassword) nextErrors.confirmPassword = 'Passwords do not match.'
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone,
        referralCode: form.referralCode,
      })
      toast.success('Account created. Verify your email from Profile.')
      navigate('/dashboard')
    } catch (error) {
      const data = error?.response?.data
      const first = data?.details && Object.values(data.details)[0]?.[0]
      toast.error(first || data?.message || 'Unable to create your account. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section>
      <div className="mt-2 text-center">
        <h1 className="font-heading text-[28px] font-bold leading-tight text-neutral-800">Create Account</h1>
        <p className="mt-2 text-sm text-neutral-500">Join StoresReviewer and start earning</p>
      </div>

      <form onSubmit={onSubmit} className="mt-7 space-y-3.5" noValidate>
        <Input
          icon={User}
          placeholder="Full Name"
          value={form.name}
          error={errors.name}
          autoComplete="name"
          onChange={(event) => setForm({ ...form, name: event.target.value })}
        />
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
          icon={Phone}
          placeholder="Phone Number (Optional, 03XXXXXXXXX)"
          value={form.phone}
          error={errors.phone}
          autoComplete="tel"
          onChange={(event) => setForm({ ...form, phone: event.target.value })}
        />
        <Input
          type="password"
          icon={LockKeyhole}
          placeholder="Password"
          value={form.password}
          error={errors.password}
          autoComplete="new-password"
          onChange={(event) => setForm({ ...form, password: event.target.value })}
        />
        <Input
          type="password"
          icon={LockKeyhole}
          placeholder="Confirm Password"
          value={form.confirmPassword}
          error={errors.confirmPassword}
          autoComplete="new-password"
          onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })}
        />
        <Input
          icon={UserPlus}
          placeholder="Referral Code (Optional)"
          value={form.referralCode}
          onChange={(event) => setForm({ ...form, referralCode: event.target.value })}
        />
        <Button type="submit" loading={loading} size="lg" className="mt-2 w-full">
          Create Account
        </Button>
        <p className="px-2 text-center text-[11px] leading-relaxed text-neutral-500">
          By registering you agree to the payment rules and bonus conditions.
        </p>
      </form>

      <p className="mt-5 text-center text-sm text-neutral-500">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-primary-700 underline underline-offset-2">
          Login
        </Link>
      </p>
    </section>
  )
}