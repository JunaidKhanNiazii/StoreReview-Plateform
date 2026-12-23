/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react'
import Modal from '../ui/Modal.jsx'
import Button from '../ui/Button.jsx'
import AuditNote from './AuditNote.jsx'

const MIN_REASON_LENGTH = 5
const MAX_REASON_LENGTH = 300

export default function ReasonDialog({ open, onClose, onConfirm, title, message, confirmLabel = 'Reject', placeholder = 'Explain why this is being rejected', minLength = MIN_REASON_LENGTH, loading = false }) {
  const [reason, setReason] = useState('')

  useEffect(() => {
    if (open) setReason('')
  }, [open])

  const trimmed = reason.trim()

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <div className="flex gap-2">
          <Button variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button
            variant="danger"
            loading={loading}
            disabled={trimmed.length < minLength}
            onClick={() => onConfirm(trimmed)}
            className="flex-1"
          >
            {confirmLabel}
          </Button>
        </div>
      }
    >
      <div className="space-y-3">
        <p>{message}</p>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-neutral-800">Reason (required)</span>
          <textarea
            value={reason}
            onChange={(event) => setReason(event.target.value.slice(0, MAX_REASON_LENGTH))}
            rows={4}
            placeholder={placeholder}
            className="w-full rounded-xl border-2 border-neutral-200 p-3 text-sm text-neutral-800 outline-none transition placeholder:text-neutral-400 focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
          />
        </label>
        <p className="text-xs text-neutral-500">
          {trimmed.length < minLength
            ? `Enter at least ${minLength} characters.`
            : `${reason.length}/${MAX_REASON_LENGTH}`}
        </p>
        <AuditNote />
      </div>
    </Modal>
  )
}
