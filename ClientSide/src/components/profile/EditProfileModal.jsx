/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react'
import { Lock, X } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import Modal from '../ui/Modal.jsx'
import Button from '../ui/Button.jsx'
import Input from '../ui/Input.jsx'
import ImageUpload from '../common/ImageUpload.jsx'
import userApi from '../../api/user.api.js'
import { useAuth } from '../../hooks/useAuth.js'
import toast from 'react-hot-toast'
import ProfileAvatar from './ProfileAvatar.jsx'

export default function EditProfileModal({ open, onClose, profile }) {
  const queryClient = useQueryClient()
  const { updateUser } = useAuth()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [avatar, setAvatar] = useState(null)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (!open) return
    setName(profile?.name || '')
    setPhone(profile?.phone || '')
    setAvatar(profile?.avatar ? { previewUrl: profile.avatar } : null)
    setErrors({})
  }, [open, profile])

  const mutation = useMutation({
    mutationFn: userApi.updateProfile,
    onSuccess: (updated) => {
      queryClient.setQueryData(['profile'], updated)
      updateUser({ name: updated.name, phone: updated.phone, avatar: updated.avatar })
      toast.success('Profile updated')
      onClose()
    },
    onError: () => toast.error('Unable to update profile'),
  })

  const handleAvatar = ({ file, previewUrl }) => {
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be 2MB or smaller')
      return
    }
    setAvatar({ file, previewUrl })
  }

  const submit = (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (name.trim().length < 3 || name.trim().length > 50) nextErrors.name = 'Name must be 3 to 50 characters'
    if (!/^03\d{9}$/.test(phone.trim())) nextErrors.phone = 'Use 03XXXXXXXXX (11 digits)'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    mutation.mutate({ name: name.trim(), phone: phone.trim(), avatar: avatar?.previewUrl || null })
  }

  return <Modal open={open} onClose={onClose} title="Edit Profile" footer={<Button className="w-full" loading={mutation.isPending} onClick={submit}>Save Changes</Button>}><form id="profile-edit-form" onSubmit={submit} className="space-y-4"><div className="flex flex-col items-center gap-3"><ProfileAvatar src={avatar?.previewUrl} size="sm" /><div className="w-full"><ImageUpload label="Profile photo" onChange={handleAvatar} /><div className="mt-2 flex items-center justify-between text-xs text-neutral-500"><span>Images only, max 2MB</span>{avatar && <button type="button" onClick={() => setAvatar(null)} className="inline-flex items-center gap-1 font-semibold text-error-600"><X size={14} /> Remove</button>}</div></div></div><Input label="Full Name" value={name} onChange={(event) => setName(event.target.value)} error={errors.name} minLength={3} maxLength={50} required /><Input label="Phone" value={phone} onChange={(event) => setPhone(event.target.value.replace(/\D/g, '').slice(0, 11))} error={errors.phone} inputMode="numeric" maxLength={11} required /><div><label className="mb-1.5 block text-sm font-semibold text-neutral-800">Email</label><div className="relative"><Lock size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" /><input value={profile?.email || ''} readOnly className="h-14 w-full rounded-xl border-2 border-neutral-200 bg-neutral-50 pl-11 pr-4 text-base text-neutral-500 outline-none" /></div><p className="mt-1.5 text-xs text-neutral-500">Email cannot be changed. Contact support if needed.</p></div></form></Modal>
}
