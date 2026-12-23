/* eslint-disable react/prop-types */
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import Button from '../../ui/Button.jsx'
import Modal from '../../ui/Modal.jsx'
import ConfirmDialog from '../../common/ConfirmDialog.jsx'

export default function CannedRepliesManager({ replies = [], onSave, onDelete, loading }) {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ title: '', body: '' })
  const [confirmDelete, setConfirmDelete] = useState(null)

  const startNew = () => { setEditing(null); setForm({ title: '', body: '' }); setOpen(true) }
  const startEdit = (reply) => { setEditing(reply); setForm({ title: reply.title, body: reply.body }); setOpen(true) }

  const submit = () => {
    if (!form.title.trim() || !form.body.trim()) {
      toast.error('Title and body are required.')
      return
    }
    onSave({ id: editing?.id, title: form.title.trim(), body: form.body.trim() })
    setOpen(false)
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-neutral-500">Saved replies</p>
        <Button variant="ghost" size="sm" onClick={startNew} rightIcon={Plus}>New</Button>
      </div>
      {replies.length === 0 ? (
        <p className="text-xs text-neutral-400">No saved replies yet.</p>
      ) : (
        <ul className="divide-y divide-neutral-100 rounded-xl border border-neutral-100">
          {replies.map((reply) => (
            <li key={reply.id} className="flex items-start justify-between gap-2 p-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-neutral-700">{reply.title}</p>
                <p className="truncate text-xs text-neutral-500">{reply.body}</p>
              </div>
              <div className="flex shrink-0 gap-1">
                <button type="button" onClick={() => startEdit(reply)} className="grid h-7 w-7 place-items-center rounded-md text-neutral-500 hover:bg-neutral-100">
                  <Pencil size={13} />
                </button>
                <button type="button" onClick={() => setConfirmDelete(reply)} className="grid h-7 w-7 place-items-center rounded-md text-error-500 hover:bg-error-50">
                  <Trash2 size={13} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit saved reply' : 'New saved reply'}
        footer={<Button className="w-full" onClick={submit} loading={loading}>{editing ? 'Save changes' : 'Create reply'}</Button>}>
        <div className="space-y-3">
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-neutral-700">Title</span>
            <input
              value={form.title}
              onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
              className="h-10 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-primary-500"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-neutral-700">Body</span>
            <textarea
              value={form.body}
              onChange={(event) => setForm((current) => ({ ...current, body: event.target.value }))}
              className="min-h-28 w-full resize-y rounded-xl border border-neutral-200 p-3 text-sm outline-none focus:border-primary-500"
            />
          </label>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => { if (confirmDelete) onDelete(confirmDelete.id); setConfirmDelete(null) }}
        title="Delete saved reply"
        message={`Delete "${confirmDelete?.title ?? ''}"? This cannot be undone.`}
        loading={loading}
      />
    </div>
  )
}
