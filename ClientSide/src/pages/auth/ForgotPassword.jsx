import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import Button from '../../components/ui/Button.jsx'
import Input from '../../components/ui/Input.jsx'
import authApi from '../../api/auth.api.js'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await authApi.forgotPassword({ email })
      setSent(true)
      toast.success('Reset link sent')
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to send link')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-6">
      <h1 className="text-xl font-semibold text-neutral-800">Forgot password</h1>
      <p className="mt-1 text-sm text-neutral-500">We will send a reset link to your email.</p>
      {sent ? (
        <p className="mt-5 rounded-md bg-success-50 px-4 py-3 text-sm text-success-700">
          If the email exists, a reset link has been sent.
        </p>
      ) : (
        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <Input
            label="Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button type="submit" loading={loading} className="w-full">
            Send reset link
          </Button>
        </form>
      )}
      <p className="mt-4 text-sm text-neutral-500">
        <Link to="/login" className="text-primary-600 hover:underline">
          Back to login
        </Link>
      </p>
    </div>
  )
}
