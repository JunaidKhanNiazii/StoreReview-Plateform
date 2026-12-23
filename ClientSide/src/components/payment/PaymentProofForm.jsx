import { useState } from 'react'
import { ArrowRight, FileText, Image, Phone } from 'lucide-react'
import ImageUpload from '../common/ImageUpload.jsx'
import BonusRulesList from '../bonus/BonusRulesList.jsx'
import './payment.css'

export default function PaymentProofForm({ onSubmit, loading, disabled, rules = [] }) {
  const [transactionId, setTransactionId] = useState('')
  const [senderNumber, setSenderNumber] = useState('')
  const [screenshot, setScreenshot] = useState(null)
  const [error, setError] = useState('')

  const handleImage = (value) => {
    if (value.file.size > 5 * 1024 * 1024) {
      setError('Payment screenshot must be 5MB or smaller.')
      return
    }
    setError('')
    setScreenshot(value)
  }

  const submit = (event) => {
    event.preventDefault()
    if (!transactionId.trim()) return setError('Transaction ID is required.')
    if (!/^03\d{9}$/.test(senderNumber)) return setError('Enter a valid 11-digit sender number.')
    if (!screenshot) return setError('Payment screenshot is required.')
    setError('')
    onSubmit({ transactionId: transactionId.trim(), senderNumber, screenshot })
  }

  return <form onSubmit={submit} className="space-y-4"><div className="space-y-3"><Field icon={FileText} label="Transaction ID"><input value={transactionId} onChange={(event) => setTransactionId(event.target.value)} placeholder="Enter Transaction ID" className="payment-input" /></Field><Field icon={Phone} label="Sender Number"><input value={senderNumber} inputMode="numeric" onChange={(event) => setSenderNumber(event.target.value.replace(/\D/g, '').slice(0, 11))} placeholder="Enter Sender Number (e.g. 03XXXXXXXXX)" className="payment-input" /></Field><Field icon={Image} label="Payment Screenshot"><ImageUpload label="" accept="image/png,image/jpeg,image/webp" onChange={handleImage} />{screenshot && <div className="relative"><img src={screenshot.previewUrl} alt="Payment preview" className="mt-2 h-28 w-full rounded-xl object-cover" /><button type="button" onClick={() => setScreenshot(null)} className="absolute right-2 top-2 rounded-full bg-white px-2 py-1 text-xs font-bold text-error-600">Remove</button></div>}</Field></div>{error && <p className="text-xs font-medium text-error-600">{error}</p>}{rules.length > 0 && <div className="rounded-2xl bg-neutral-50 p-3"><p className="mb-2 text-xs font-bold text-neutral-700">Payment rules</p><BonusRulesList rules={rules} /></div>}<button type="submit" disabled={disabled || loading} className="flex w-full items-center justify-center gap-3 rounded-2xl bg-primary-gradient px-5 py-4 text-lg font-bold text-white shadow-md disabled:cursor-not-allowed disabled:opacity-60">{loading ? 'Submitting...' : 'Submit'}<ArrowRight size={23} /></button></form>
}

function Field({ icon: Icon, label, children }) { return <div><label className="mb-1.5 flex items-center gap-2 text-sm font-bold text-primary-900"><span className="grid h-8 w-8 place-items-center rounded-full bg-primary-50 text-primary-600"><Icon size={16} /></span>{label}</label>{children}</div> }
