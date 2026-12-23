import { useMemo, useState } from 'react'
import { ArrowLeft, Plus } from 'lucide-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import paymentApi from '../../api/payment.api.js'
import walletApi from '../../api/wallet.api.js'
import QueryState from '../../components/common/QueryState.jsx'
import Input from '../../components/ui/Input.jsx'
import Button from '../../components/ui/Button.jsx'
import Modal from '../../components/ui/Modal.jsx'
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx'
import EmptyState from '../../components/common/EmptyState.jsx'
import PaymentMethodCard from '../../components/payment/PaymentMethodCard.jsx'
import MethodChips from '../../components/payment/MethodChips.jsx'

const MAX_ACCOUNTS = 3

export default function PaymentMethod() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [methodId, setMethodId] = useState('')
  const [accountTitle, setAccountTitle] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const [isDefault, setIsDefault] = useState(true)
  const [formError, setFormError] = useState('')
  const [deleting, setDeleting] = useState(null)

  const methodsQ = useQuery({ queryKey: ['payment-methods'], queryFn: paymentApi.getMethods })
  const accountsQ = useQuery({ queryKey: ['user-payment-accounts'], queryFn: paymentApi.getUserAccounts })
  const withdrawalsQ = useQuery({ queryKey: ['withdrawals'], queryFn: walletApi.getTransactions })
  const methods = methodsQ.data || []
  const accounts = accountsQ.data || []
  const defaultId = useMemo(() => accounts.find((account) => account.isDefault)?.id || accounts[0]?.id, [accounts])
  const pendingForDeleting = deleting && (withdrawalsQ.data || []).some((item) => item.status === 'pending' && (item.userAccountId === deleting.id || item.methodId === deleting.methodId))

  const closeModal = () => { setModalOpen(false); setEditing(null); setFormError('') }
  const openAdd = () => { setEditing(null); setMethodId(methods[0]?.id || ''); setAccountTitle(''); setAccountNumber(''); setIsDefault(accounts.length === 0); setFormError(''); setModalOpen(true) }
  const openEdit = (account) => { setEditing(account); setMethodId(account.methodId); setAccountTitle(account.accountTitle || ''); setAccountNumber(account.accountNumber || ''); setIsDefault(account.id === defaultId); setFormError(''); setModalOpen(true) }

  const saveMut = useMutation({ mutationFn: async (payload) => { const saved = await paymentApi.saveUserAccount(payload); if (payload.isDefault) await Promise.all(accounts.filter((account) => account.id !== saved.id).map((account) => paymentApi.saveUserAccount({ ...account, isDefault: false }))); return saved }, onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['user-payment-accounts'] }); toast.success('Payment account saved'); closeModal() }, onError: () => setFormError('Unable to save this account.') })
  const deleteMut = useMutation({ mutationFn: paymentApi.deleteUserAccount, onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['user-payment-accounts'] }); toast.success('Payment account deleted'); setDeleting(null) }, onError: () => toast.error('Unable to delete this account.') })
  const defaultMut = useMutation({ mutationFn: async (account) => { await Promise.all(accounts.map((item) => paymentApi.saveUserAccount({ ...item, isDefault: item.id === account.id }))) }, onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['user-payment-accounts'] }); toast.success('Default account updated') }, onError: () => toast.error('Unable to update the default account.') })

  const submit = (event) => {
    event.preventDefault()
    const title = accountTitle.trim()
    if (!methodId) return setFormError('Select a payment method.')
    if (title.length < 3 || title.length > 50) return setFormError('Account title must be 3 to 50 characters.')
    if (!/^03\d{9}$/.test(accountNumber)) return setFormError('Enter a valid 11-digit account number.')
    const duplicate = accounts.some((account) => account.id !== editing?.id && account.methodId === methodId && account.accountNumber === accountNumber)
    if (duplicate) return setFormError('This payment account is already saved.')
    if (!editing && accounts.length >= MAX_ACCOUNTS) return setFormError(`You can save up to ${MAX_ACCOUNTS} accounts.`)
    saveMut.mutate({ id: editing?.id, methodId, accountTitle: title, accountNumber, isDefault })
  }

  const warning = editing && (editing.accountNumber !== accountNumber || (isDefault && editing.id !== defaultId))

  return <div className="mx-auto max-w-[900px] space-y-4"><section className="relative overflow-hidden rounded-3xl bg-primary-gradient p-5 text-white shadow-[0_8px_24px_rgba(25,104,220,0.2)] sm:p-6"><button type="button" onClick={() => navigate(-1)} aria-label="Go back" className="grid h-11 w-11 place-items-center rounded-full bg-white/20 text-white transition hover:bg-white/30"><ArrowLeft size={22} /></button><div className="relative z-10 mt-4 max-w-[70%]"><h1 className="font-heading text-2xl font-bold">Payment Method</h1><p className="mt-1 text-sm leading-5 text-white/85">Add your JazzCash or EasyPaisa account to receive withdrawals.</p></div><svg aria-hidden="true" viewBox="0 0 160 120" className="absolute -right-2 bottom-0 h-32 w-40 text-white/80"><rect x="25" y="28" width="102" height="66" rx="10" fill="currentColor" opacity=".25" /><rect x="38" y="16" width="102" height="66" rx="10" fill="currentColor" opacity=".55" /><path d="M55 39h38M55 52h22" stroke="#1668dc" strokeWidth="7" strokeLinecap="round" /><circle cx="117" cy="70" r="18" fill="#fff" opacity=".9" /><path d="m109 70 6 6 11-13" fill="none" stroke="#1668dc" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg></section><section className="rounded-3xl border border-neutral-100 bg-white p-4 shadow-[0_4px_18px_rgba(0,87,255,0.06)] sm:p-5"><div className="mb-4 flex items-center justify-between gap-3"><div><h2 className="font-heading text-lg font-bold text-neutral-800">Saved accounts</h2><p className="mt-1 text-xs text-neutral-500">Your withdrawal accounts</p></div><Button size="sm" onClick={openAdd} leftIcon={Plus} disabled={accounts.length >= MAX_ACCOUNTS}>Add Account</Button></div><QueryState isLoading={methodsQ.isLoading || accountsQ.isLoading} isError={methodsQ.isError || accountsQ.isError} error={methodsQ.error || accountsQ.error}><>{accounts.length === 0 ? <EmptyState title="No payment account added yet" action={<Button size="sm" onClick={openAdd}>Add Account</Button>} /> : <div className="space-y-3">{accounts.map((account) => { const method = methods.find((item) => item.id === account.methodId); if (!method) return null; const defaultAccount = account.id === defaultId; return <div key={account.id} className="rounded-3xl border border-neutral-100 bg-neutral-50/50 p-3 sm:p-4"><div className="mb-2 flex items-center justify-between"><div className="flex items-center gap-2">{defaultAccount && <span className="rounded-full bg-primary-100 px-2.5 py-1 text-[10px] font-bold text-primary-700">Default</span>}</div><span className="text-xs text-neutral-500">{accounts.indexOf(account) + 1} of {MAX_ACCOUNTS}</span></div><PaymentMethodCard method={method} accountTitle={account.accountTitle} accountNumber={account.accountNumber} showCopy={false} onEdit={() => openEdit(account)} /><div className="mt-3 flex items-center gap-4 text-xs font-semibold"><button type="button" onClick={() => openEdit(account)} className="text-primary-700">Edit</button><button type="button" onClick={() => setDeleting(account)} className="text-error-600">Delete</button>{!defaultAccount && <button type="button" onClick={() => { toast('Pending withdrawals keep their original payment details.'); defaultMut.mutate(account) }} className="text-neutral-600">Set as default</button>}</div></div>})}</div>}</></QueryState></section><section className="rounded-2xl border border-warning-200 bg-warning-50 p-4 text-sm leading-6 text-warning-800"><p className="font-semibold">Make sure the account title and number are correct.</p><p>Withdrawals are sent to this account and cannot be recovered if the details are wrong.</p></section><Modal open={modalOpen} onClose={closeModal} title={editing ? 'Edit payment account' : 'Add payment account'} footer={<Button type="submit" form="payment-account-form" loading={saveMut.isPending} className="w-full">Save account</Button>}><form id="payment-account-form" onSubmit={submit} className="space-y-4"><div><p className="mb-2 text-xs font-semibold text-neutral-700">Method</p><MethodChips methods={methods} selectedId={methodId} onChange={setMethodId} />{methods.length === 1 && <span className="inline-flex rounded-full bg-primary-600 px-4 py-2 text-xs font-bold text-white">{methods[0].name}</span>}</div><Input label="Account Title" value={accountTitle} onChange={(event) => { setAccountTitle(event.target.value); setFormError('') }} placeholder="Enter account title" maxLength={50} error={formError && (accountTitle.trim().length < 3 || accountTitle.trim().length > 50) ? formError : ''} /><Input label="Account Number" value={accountNumber} inputMode="numeric" onChange={(event) => { setAccountNumber(event.target.value.replace(/\D/g, '').slice(0, 11)); setFormError('') }} placeholder="03XXXXXXXXX" error={formError && accountNumber.length !== 11 ? formError : ''} /><label className="flex items-center gap-2 text-sm text-neutral-700"><input type="checkbox" checked={isDefault} onChange={(event) => setIsDefault(event.target.checked)} className="h-4 w-4 accent-primary-600" />Set as default</label>{warning && <p className="rounded-xl bg-warning-50 p-3 text-xs leading-5 text-warning-800">Pending withdrawals keep the payment details they were requested with.</p>}{formError && !((accountTitle.trim().length < 3 || accountTitle.trim().length > 50) || accountNumber.length !== 11) && <p className="text-xs font-medium text-error-600">{formError}</p>}</form></Modal><ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={() => { if (!pendingForDeleting) deleteMut.mutate(deleting.methodId) }} loading={deleteMut.isPending} title="Delete payment account" message={pendingForDeleting ? 'This account is used by a pending withdrawal and cannot be deleted.' : 'Are you sure you want to delete this account?'} /></div>
}
