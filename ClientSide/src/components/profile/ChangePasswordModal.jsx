/* eslint-disable react/prop-types */
import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import Modal from '../ui/Modal.jsx'
import Button from '../ui/Button.jsx'
import Input from '../ui/Input.jsx'
import userApi from '../../api/user.api.js'
import toast from 'react-hot-toast'

export default function ChangePasswordModal({ open, onClose }) {
  const [values, setValues] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const mutation = useMutation({ mutationFn: userApi.changePassword, onSuccess: () => { toast.success('Password changed'); setValues({ currentPassword: '', newPassword: '', confirmPassword: '' }); onClose() }, onError: (error) => setErrors({ currentPassword: error.message || 'Unable to change password' }) })
  const update = (key) => (event) => setValues((current) => ({ ...current, [key]: event.target.value }))
  const submit = (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!values.currentPassword) nextErrors.currentPassword = 'Enter your current password'
    if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(values.newPassword)) nextErrors.newPassword = 'Use at least 8 characters with a letter and number'
    if (values.newPassword !== values.confirmPassword) nextErrors.confirmPassword = 'Passwords do not match'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    mutation.mutate({ currentPassword: values.currentPassword, newPassword: values.newPassword })
  }
  const strength = values.newPassword.length === 0 ? '' : values.newPassword.length >= 12 && /[A-Z]/.test(values.newPassword) ? 'Strong password' : /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(values.newPassword) ? 'Good password' : 'Add a letter and number'
  return <Modal open={open} onClose={onClose} title="Change Password" footer={<Button className="w-full" loading={mutation.isPending} onClick={submit}>Update Password</Button>}><form onSubmit={submit} className="space-y-4"><Input label="Current Password" type="password" value={values.currentPassword} onChange={update('currentPassword')} error={errors.currentPassword} autoComplete="current-password" /><Input label="New Password" type="password" value={values.newPassword} onChange={update('newPassword')} error={errors.newPassword} autoComplete="new-password" /><p className={`-mt-2 text-xs ${strength === 'Strong password' ? 'text-success-600' : 'text-neutral-500'}`}>{strength || 'At least 8 characters, including a letter and number'}</p><Input label="Confirm Password" type="password" value={values.confirmPassword} onChange={update('confirmPassword')} error={errors.confirmPassword} autoComplete="new-password" /></form></Modal>
}
