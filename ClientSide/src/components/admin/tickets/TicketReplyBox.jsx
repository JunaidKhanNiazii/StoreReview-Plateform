/* eslint-disable react/prop-types */
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Send, CheckCircle2 } from 'lucide-react'
import ImageUpload from '../../common/ImageUpload.jsx'
import Button from '../../ui/Button.jsx'

export default function TicketReplyBox({ onReply, loading, disabled, cannedReplies = [] }) {
  const [message, setMessage] = useState('')
  const [image, setImage] = useState(null)

  const send = (resolve = false) => {
    if (message.trim().length < 2) {
      toast.error('Write a reply first.')
      return
    }
    onReply({ message: message.trim(), image: image?.previewUrl ?? null, resolve })
    setMessage('')
    setImage(null)
  }

  return (
    <div className="space-y-3 border-t border-neutral-100 pt-4">
      <div className="flex flex-wrap items-center gap-2">
        <label className="text-xs font-semibold text-neutral-600">Canned reply</label>
        <select
          value=""
          onChange={(event) => {
            const found = cannedReplies.find((r) => r.id === event.target.value)
            if (found) setMessage((current) => (current ? `${current}\n\n${found.body}` : found.body))
          }}
          className="h-9 rounded-xl border border-neutral-200 bg-white px-2 text-xs text-neutral-700 outline-none focus:border-primary-500"
        >
          <option value="">Choose a saved reply...</option>
          {cannedReplies.map((r) => (
            <option key={r.id} value={r.id}>{r.title}</option>
          ))}
        </select>
      </div>

      <textarea
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        disabled={disabled}
        className="min-h-24 w-full resize-y rounded-xl border border-neutral-200 bg-white p-3 text-sm text-neutral-800 outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
        placeholder={disabled ? 'This ticket is closed. Reopen it to reply.' : 'Write your reply...'}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1">
          <ImageUpload
            label=""
            accept="image/png,image/jpeg,image/webp"
            onChange={(value) => {
              if (value.file.size > 5 * 1024 * 1024) toast.error('Image must be 5MB or smaller.')
              else setImage(value)
            }}
          />
          {image && <span className="mt-1 block text-xs text-success-700">Attachment ready</span>}
        </div>
        <div className="flex gap-2">
          <Button type="button" disabled={disabled} loading={loading} onClick={() => send(false)} rightIcon={Send}>
            Send reply
          </Button>
          <Button type="button" variant="secondary" disabled={disabled} loading={loading} onClick={() => send(true)} rightIcon={CheckCircle2}>
            Send and resolve
          </Button>
        </div>
      </div>
    </div>
  )
}
