import { useEffect, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import Modal from '../ui/Modal.jsx'
import Button from '../ui/Button.jsx'
import { formatCurrency } from '../../utils/formatCurrency.js'
import BonusRulesList from '../bonus/BonusRulesList.jsx'
import walletApi from '../../api/wallet.api.js'
import paymentApi from '../../api/payment.api.js'

export default function WithdrawModal({ open, onClose, balance, methods = [], accounts = [], minWithdrawal, rules }) {
  const lastAccount = accounts[accounts.length - 1]
  const [amount, setAmount] = useState('')
  const [methodId, setMethodId] = useState(lastAccount?.methodId || methods[0]?.id || '')
  const [accountTitle, setAccountTitle] = useState(lastAccount?.accountTitle || '')
  const [accountNumber, setAccountNumber] = useState(lastAccount?.accountNumber || '')
  const [saveDetails, setSaveDetails] = useState(true)
  const [error, setError] = useState('')
  const [rulesOpen, setRulesOpen] = useState(false)
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  useEffect(() => {
    if (!open) return
    const saved = accounts[accounts.length - 1]
    setMethodId(saved?.methodId || methods[0]?.id || '')
    setAccountTitle(saved?.accountTitle || '')
    setAccountNumber(saved?.accountNumber || '')
    setError('')
  }, [open, accounts, methods])

  const mutation = useMutation({
    mutationFn: async (payload) => {
      let savedAccount = accounts.find((account) => account.methodId === payload.methodId)
      if (payload.saveDetails) {
        savedAccount = await paymentApi.saveUserAccount({
          id: savedAccount?.id,
          methodId: payload.methodId,
          accountTitle: payload.accountTitle,
          accountNumber: payload.accountNumber,
        })
      }
      return walletApi.requestWithdrawal({
        amount: payload.amount,
        paymentMethodId: payload.methodId,
        userAccountId: savedAccount?.id,
        method: payload.method,
        accountTitle: payload.accountTitle,
        accountNumber: payload.accountNumber,
      })
    },
    onSuccess: (withdrawal) => {
      queryClient.invalidateQueries({ queryKey: ['wallet'] })
      queryClient.invalidateQueries({ queryKey: ['withdrawals'] })
      queryClient.invalidateQueries({ queryKey: ['user-payment-accounts'] })
      toast.success('Withdrawal request submitted')
      setAmount('')
      onClose()
      if (withdrawal?.id) navigate(`/request-status/withdrawal/${withdrawal.id}`)
    },
        onError: (error) => setError(error?.message || 'Unable to submit withdrawal.'),
  })

  const submit = (event) => {
    event.preventDefault()
    const value = Number(amount)
    if (!amount || !Number.isInteger(value)) return setError('Enter a whole rupee amount.')
    if (value < minWithdrawal) return setError(`Minimum withdrawal is ${formatCurrency(minWithdrawal)}.`)
    if (value > balance) return setError('Amount cannot exceed your available balance.')
    if (!accountTitle.trim()) return setError('Account title is required.')
    if (!/^03\d{9}$/.test(accountNumber)) return setError('Enter a valid 11-digit account number.')
    const method = methods.find((item) => item.id === methodId)
    setError('')
    mutation.mutate({ amount: value, methodId, method: method?.name, accountTitle: accountTitle.trim(), accountNumber, saveDetails })
  }

  return <Modal open={open} onClose={onClose} title="Withdraw" footer={<Button type="submit" form="withdraw-form" disabled={mutation.isPending} loading={mutation.isPending} className="w-full">Confirm withdrawal</Button>}><form id="withdraw-form" onSubmit={submit} className="space-y-3"><div className="rounded-2xl bg-primary-50 p-3"><p className="text-xs font-medium text-neutral-500">Available Balance</p><p className="mt-0.5 font-heading text-xl font-bold text-primary-700">{formatCurrency(balance)}</p></div><div><div className="flex items-center justify-between"><label htmlFor="withdraw-amount" className="text-xs font-semibold text-neutral-700">Amount</label><button type="button" onClick={() => setAmount(String(Math.floor(balance)))} className="text-xs font-semibold text-primary-700">Withdraw all</button></div><input id="withdraw-amount" value={amount} inputMode="numeric" onChange={(event) => { setAmount(event.target.value.replace(/\D/g, '')); setError('') }} className="mt-1.5 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100" placeholder="Enter amount in rupees" /></div><div><p className="text-xs font-semibold text-neutral-700">Payment method</p><div className="mt-1.5 flex gap-2">{methods.filter((method) => method.active !== false).map((method) => <button type="button" key={method.id} onClick={() => setMethodId(method.id)} className={`rounded-full px-3 py-1.5 text-xs font-bold ${methodId === method.id ? 'bg-primary-600 text-white' : 'bg-primary-50 text-primary-700'}`}>{method.name}</button>)}</div></div><label className="block"><span className="text-xs font-semibold text-neutral-700">Account Title</span><input value={accountTitle} onChange={(event) => setAccountTitle(event.target.value)} className="mt-1.5 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100" placeholder="Enter account title" /></label><label className="block"><span className="text-xs font-semibold text-neutral-700">Account Number</span><input value={accountNumber} inputMode="numeric" onChange={(event) => setAccountNumber(event.target.value.replace(/\D/g, '').slice(0, 11))} className="mt-1.5 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100" placeholder="03XXXXXXXXX" /></label>{error && <p className="flex items-center gap-1 text-xs text-error-600"><AlertCircle size={13} />{error}</p>}<label className="flex items-center gap-2 text-xs text-neutral-600"><input type="checkbox" checked={saveDetails} onChange={(event) => setSaveDetails(event.target.checked)} className="h-4 w-4 accent-primary-600" />Save these details for next time</label><p className="text-[11px] leading-relaxed text-neutral-500">Amount is held until admin reviews your request. If rejected, it returns to your balance.</p><div className="rounded-xl border border-neutral-100 bg-neutral-50"><button type="button" onClick={() => setRulesOpen((value) => !value)} className="flex w-full items-center justify-between px-3 py-2.5 text-xs font-semibold text-neutral-700">Withdrawal rules<span>{rulesOpen ? '−' : '+'}</span></button>{rulesOpen && <div className="border-t border-neutral-100 px-3 py-2.5"><BonusRulesList rules={rules} /></div>}</div><Link to="/payment-method" onClick={onClose} className="text-[11px] font-semibold text-primary-700">Manage saved accounts</Link></form></Modal>
}
