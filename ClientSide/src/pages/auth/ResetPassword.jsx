import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import Button from '../../components/ui/Button.jsx'
import Input from '../../components/ui/Input.jsx'
import authApi from '../../api/auth.api.js'

export default function ResetPassword() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ token: '', password: '' })
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await authApi.resetPassword(form)
      toast.success('Password reset')
      navigate('/login')
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Reset failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-6">
      <h1 className="text-xl font-semibold text-neutral-800">Reset password</h1>
      <p className="mt-1 text-sm text-neutral-500">Choose a new password for your account.</p>
      <form onSubmit={onSubmit} className="mt-5 space-y-4">
        <Input
          label="Reset token"
          required
          value={form.token}
          onChange={(e) => setForm({ ...form, token: e.target.value })}
        />
        <Input
          label="New password"
          type="password"
          required
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <Button type="submit" loading={loading} className="w-full">
          Reset password
        </Button>
      </form>
      <p className="mt-4 text-sm text-neutral-500">
        <Link to="/login" className="text-primary-600 hover:underline">
          Back to login
        </Link>
      </p>
    </div>
  )
}
