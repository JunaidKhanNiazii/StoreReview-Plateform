import { useEffect, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Camera, Lock, Trash2 } from 'lucide-react'
import accountApi from '../../../api/admin/account.api.js'
import Button from '../../ui/Button.jsx'
import Input from '../../ui/Input.jsx'
import AuditNote from '../AuditNote.jsx'
import { useAuth } from '../../../hooks/useAuth.js'
import api from '../../../api/axios.js'

const MAX_AVATAR_BYTES = 2 * 1024 * 1024
const PHONE_PATTERN = /^03\d{9}$/

function validate({ name, phone }) {
  const errors = {}
  const trimmedName = name.trim()
  if (trimmedName.length < 3 || trimmedName.length > 50) errors.name = 'Name must be 3 to 50 characters'
  if (phone && !PHONE_PATTERN.test(phone)) errors.phone = 'Use the format 03XXXXXXXXX'
  return errors
}

export default function ProfileCard({ account }) {
  const queryClient = useQueryClient()
  const [name, setName] = useState(account.name)
  const [phone, setPhone] = useState(account.phone || '')
  const [avatar, setAvatar] = useState(account.avatar)
  const [avatarFile, setAvatarFile] = useState(null)
  const [errors, setErrors] = useState({})
  const [avatarError, setAvatarError] = useState('')
  const { updateUser } = useAuth()

  useEffect(() => {
    setName(account.name)
    setPhone(account.phone || '')
    setAvatar(account.avatar)
  }, [account])

  const mutation = useMutation({
    mutationFn: async (payload) => {
      let url = payload.avatar
      if (payload.avatarFile) {
        const form = new FormData()
        form.append('file', payload.avatarFile)
        const up = await api.post('/admin/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } })
        url = up.data.url
      }
      return accountApi.updateProfile({ name: payload.name, phone: payload.phone, avatar: url })
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'account'] })
      updateUser({ name: updated.name, avatar: updated.avatar })
      setAvatarFile(null)
      toast.success('Profile updated')
    },
    onError: (e) => toast.error(e?.message || 'Unable to update profile'),
  })

  const handleAvatar = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setAvatarError('Please choose an image file')
      return
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setAvatarError('Image must be 2MB or smaller')
      return
    }
    setAvatarError('')
    setAvatar(URL.createObjectURL(file))
    setAvatarFile(file)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = validate({ name, phone })
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    mutation.mutate({ name: name.trim(), phone, avatar, avatarFile })
  }

  const initial = (name || 'A').charAt(0).toUpperCase()

  return (
    <section className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-heading text-base font-bold text-neutral-800">Profile</h2>
        <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold capitalize text-primary-700">
          {account.role}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-5">
        <div className="flex items-center gap-4">
          <div className="relative">
            {avatar ? (
              <img src={avatar} alt="Profile" className="h-20 w-20 rounded-full object-cover" />
            ) : (
              <span className="grid h-20 w-20 place-items-center rounded-full bg-primary-gradient text-2xl font-bold text-white">
                {initial}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-primary-700 px-3 py-2 text-sm font-semibold text-primary-700 transition hover:bg-primary-50">
              <Camera size={16} />
              Change photo
              <input type="file" accept="image/*" onChange={handleAvatar} className="sr-only" />
            </label>
            {avatar && (
              <Button variant="ghost" size="sm" onClick={() => { setAvatar(null); setAvatarFile(null) }} rightIcon={Trash2}>
                Remove
              </Button>
            )}
          </div>
        </div>
        {avatarError && <p className="-mt-3 text-xs font-medium text-error-600">{avatarError}</p>}

        <Input
          label="Full name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={errors.name}
          maxLength={50}
        />

        <Input
          label="Phone"
          inputMode="numeric"
          placeholder="03XXXXXXXXX"
          value={phone}
          onChange={(event) => setPhone(event.target.value.replace(/\D/g, '').slice(0, 11))}
          error={errors.phone}
        />

        <div>
          <p className="mb-1.5 text-sm font-semibold text-neutral-800">Email</p>
          <div className="flex items-center gap-2 rounded-xl border-2 border-neutral-200 bg-neutral-50 px-4 py-3 text-sm text-neutral-600">
            <Lock size={16} className="shrink-0 text-neutral-400" />
            <span className="truncate">{account.email}</span>
          </div>
          <p className="mt-1.5 text-xs text-neutral-500">Email can only be changed by a super admin</p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <Button type="submit" loading={mutation.isPending}>
            Save profile
          </Button>
          <AuditNote text="This action will be logged." />
        </div>
      </form>
    </section>
  )
}
