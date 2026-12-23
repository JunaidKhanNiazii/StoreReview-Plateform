/* eslint-disable react/prop-types */
import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { CheckCircle2 } from 'lucide-react'
import supportApi from '../../api/support.api.js'
import Modal from '../ui/Modal.jsx'
import Button from '../ui/Button.jsx'
import ImageUpload from '../common/ImageUpload.jsx'
import './support.css'

const categories = ['Payment', 'Withdrawal', 'Task', 'Package', 'Other']

export default function SupportTicketModal({ open, onClose, maxOpenTickets, openTickets }) {
  const queryClient = useQueryClient()
  const [form, setForm] = useState({ category: 'Payment', subject: '', message: '', reference: '' })
  const [screenshot, setScreenshot] = useState(null)
  const [errors, setErrors] = useState({})
  const [created, setCreated] = useState(null)
  const blocked = openTickets >= maxOpenTickets
  const mutation = useMutation({
    mutationFn: (payload) => supportApi.createTicket(payload),
    onSuccess: (ticket) => { queryClient.invalidateQueries({ queryKey: ['support-tickets'] }); setCreated(ticket); toast.success('Ticket submitted') },
    onError: () => toast.error('Unable to submit your ticket.'),
  })

  const close = () => { setForm({ category: 'Payment', subject: '', message: '', reference: '' }); setScreenshot(null); setErrors({}); setCreated(null); onClose() }
  const validate = () => {
    const next = {}
    if (!form.subject.trim()) next.subject = 'Subject is required.'
    else if (form.subject.length > 100) next.subject = 'Subject cannot exceed 100 characters.'
    if (!form.message.trim()) next.message = 'Message is required.'
    else if (form.message.trim().length < 20) next.message = 'Message must be at least 20 characters.'
    else if (form.message.length > 1000) next.message = 'Message cannot exceed 1000 characters.'
    setErrors(next)
    return Object.keys(next).length === 0
  }
  const submit = (event) => { event.preventDefault(); if (!blocked && validate()) mutation.mutate({ ...form, subject: form.subject.trim(), message: form.message.trim(), screenshot }) }
  const update = (key, value) => { setForm((current) => ({ ...current, [key]: value })); setErrors((current) => ({ ...current, [key]: '' })) }

  return <Modal open={open} onClose={close} title={created ? 'Ticket submitted' : 'Submit a Ticket'} footer={!created && <Button type="submit" form="support-ticket-form" loading={mutation.isPending} disabled={blocked} className="w-full">Submit Ticket</Button>}>
    {created ? <div className="py-8 text-center"><CheckCircle2 size={52} className="mx-auto text-success-600" /><h3 className="mt-4 font-heading text-xl font-bold text-neutral-800">Your ticket is submitted</h3><p className="mt-2 text-sm text-neutral-600">Ticket <strong className="text-primary-700">{created.ticketNo}</strong> has been sent to our team.</p><Button onClick={close} className="mt-6">Done</Button></div> : blocked ? <div className="rounded-2xl bg-warning-50 p-4 text-sm font-medium text-warning-700">You already have {openTickets} open tickets. Please wait for a reply.</div> : <form id="support-ticket-form" onSubmit={submit} className="space-y-4"><Field label="Category"><select value={form.category} onChange={(event) => update('category', event.target.value)} className="support-field">{categories.map((category) => <option key={category}>{category}</option>)}</select></Field><Field label="Subject" error={errors.subject}><input maxLength={100} value={form.subject} onChange={(event) => update('subject', event.target.value)} className="support-field" placeholder="What do you need help with?" /></Field><Field label="Message" error={errors.message}><textarea maxLength={1000} value={form.message} onChange={(event) => update('message', event.target.value)} className="support-field min-h-28 resize-y" placeholder="Tell us how we can help..." /><span className="mt-1 block text-right text-[11px] text-neutral-400">{form.message.length}/1000</span></Field><Field label="Reference / Transaction ID"><input value={form.reference} onChange={(event) => update('reference', event.target.value)} className="support-field" placeholder="Optional" /></Field><Field label="Screenshot (optional)"><ImageUpload label="" accept="image/png,image/jpeg,image/webp" onChange={(value) => { if (value.file.size > 5 * 1024 * 1024) setErrors((current) => ({ ...current, screenshot: 'Image must be 5MB or smaller.' })); else { setScreenshot(value); setErrors((current) => ({ ...current, screenshot: '' })) } }} />{screenshot && <p className="mt-1 text-xs text-success-700">Screenshot attached</p>}{errors.screenshot && <p className="mt-1 text-xs text-error-600">{errors.screenshot}</p>}</Field></form>}
  </Modal>
}

function Field({ label, error, children }) { return <label className="block"><span className="mb-1.5 block text-xs font-bold text-neutral-700">{label}</span>{children}{error && <span className="mt-1 block text-xs text-error-600">{error}</span>}</label> }
