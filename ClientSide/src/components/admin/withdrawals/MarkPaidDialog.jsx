/* eslint-disable react/prop-types */
import { useEffect, useMemo, useState } from 'react'
import Modal from '../../ui/Modal.jsx'
import Button from '../../ui/Button.jsx'
import Input from '../../ui/Input.jsx'
import AuditNote from '../AuditNote.jsx'

const MAX_PROOF_BYTES = 5 * 1024 * 1024

export default function MarkPaidDialog({ open, onClose, onConfirm, withdrawal, loading = false }) {
  const [transactionId, setTransactionId] = useState('')
  const [proof, setProof] = useState(null)
  const [proofError, setProofError] = useState('')
  const [note, setNote] = useState('')

  useEffect(() => {
    if (open) {
      setTransactionId('')
      setProof(null)
      setProofError('')
      setNote('')
    }
  }, [open])

  const previewUrl = useMemo(() => (proof ? URL.createObjectURL(proof) : null), [proof])
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl) }, [previewUrl])

  const handleFile = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setProof(null)
      setProofError('Upload an image file.')
      return
    }
    if (file.size > MAX_PROOF_BYTES) {
      setProof(null)
      setProofError('Image must be 5MB or smaller.')
      return
    }
    setProofError('')
    setProof(file)
  }

  const canConfirm = Boolean(transactionId.trim()) && Boolean(proof) && !loading

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Mark withdrawal as paid"
      footer={
        <div className="flex gap-2">
          <Button variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button
            variant="primary"
            loading={loading}
            disabled={!canConfirm}
            onClick={() => onConfirm({ transactionId, proof, note })}
            className="flex-1"
          >
            Confirm payment
          </Button>
        </div>
      }
    >
      {withdrawal && (
        <div className="space-y-4">
          <p className="text-sm text-neutral-700">
            Mark Rs. {withdrawal.amount.toLocaleString()} as paid to {withdrawal.accountTitle} ({withdrawal.accountNumber})?
          </p>

          <Input
            label="Payout transaction ID (required)"
            value={transactionId}
            onChange={(event) => setTransactionId(event.target.value)}
            placeholder="e.g. TXN-88421"
          />

          <div>
            <span className="mb-1.5 block text-sm font-semibold text-neutral-800">Proof screenshot (required, max 5MB)</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="block w-full text-sm text-neutral-600 file:mr-3 file:rounded-xl file:border-0 file:bg-primary-50 file:px-4 file:py-2 file:font-semibold file:text-primary-700"
            />
            {proofError && <p className="mt-1.5 text-xs font-medium text-error-600">{proofError}</p>}
            {previewUrl && (
              <img src={previewUrl} alt="Proof preview" className="mt-3 max-h-40 rounded-xl border border-neutral-100 object-contain" />
            )}
          </div>

          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-neutral-800">Note (optional)</span>
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={3}
              className="w-full rounded-xl border-2 border-neutral-200 p-3 text-sm text-neutral-800 outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
            />
          </label>

          <AuditNote />
        </div>
      )}
    </Modal>
  )
}
