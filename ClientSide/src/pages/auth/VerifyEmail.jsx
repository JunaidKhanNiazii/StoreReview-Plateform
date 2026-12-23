import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import Button from '../../components/ui/Button.jsx'
import Input from '../../components/ui/Input.jsx'
import authApi from '../../api/auth.api.js'

export default function VerifyEmail() {
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: location.state?.email || '', code: '' })
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)

  const resendEmail = async () => {
    if (!form.email) {
      toast.error('Enter your email first')
      return
    }
    setResending(true)
    try {
      await authApi.resendVerification({ email: form.email })
      toast.success('Verification email resent')
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to resend email')
    } finally {
      setResending(false)
    }
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await authApi.verifyEmail(form)
      toast.success('Email verified')
      navigate('/login')
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Verification failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-6">
      <h1 className="text-xl font-semibold text-neutral-800">Verify email</h1>
      <p className="mt-1 text-sm text-neutral-500">Enter the code sent to your email.</p>
      <form onSubmit={onSubmit} className="mt-5 space-y-4">
        <Input
          label="Email"
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <Input
          label="Code"
          required
          value={form.code}
          onChange={(e) => setForm({ ...form, code: e.target.value })}
        />
        <Button type="submit" loading={loading} className="w-full">
          Verify
        </Button>
        {location.state?.canResend && (
          <Button type="button" variant="outline" loading={resending} onClick={resendEmail} className="w-full">
            Resend email
          </Button>
        )}
      </form>
      <p className="mt-4 text-sm text-neutral-500">
        <Link to="/login" className="text-primary-600 hover:underline">
          Back to login
        </Link>
      </p>
    </div>
  )
}
