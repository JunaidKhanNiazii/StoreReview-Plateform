import { useEffect, useRef, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, ArrowUp, ChevronDown, CreditCard } from 'lucide-react'
import toast from 'react-hot-toast'
import packageApi from '../../api/package.api.js'
import walletApi from '../../api/wallet.api.js'
import paymentApi from '../../api/payment.api.js'
import QueryState from '../../components/common/QueryState.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import Badge from '../../components/ui/Badge.jsx'
import MethodChips from '../../components/payment/MethodChips.jsx'
import PaymentMethodCard from '../../components/payment/PaymentMethodCard.jsx'
import PaymentProofForm from '../../components/payment/PaymentProofForm.jsx'
import BonusRulesList from '../../components/bonus/BonusRulesList.jsx'
import { formatCurrency } from '../../utils/formatCurrency.js'

export default function BuyPackage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [selectedMethodId, setSelectedMethodId] = useState('')
  const [rulesOpen, setRulesOpen] = useState(false)
  const hasRedirected = useRef(false)

  const pkgQ = useQuery({ queryKey: ['package', id], queryFn: () => packageApi.get(id) })
  const methodsQ = useQuery({ queryKey: ['payment-methods'], queryFn: paymentApi.getMethods })
  const walletQ = useQuery({ queryKey: ['wallet'], queryFn: walletApi.get })
  const requestsQ = useQuery({ queryKey: ['payment-requests', id], queryFn: () => packageApi.getPaymentRequests(id) })
  const selectedMethod = methodsQ.data?.find((method) => method.id === (selectedMethodId || methodsQ.data?.[0]?.id))
  const upgradeClosed = walletQ.data?.upgradeDaysLeft === 0
  const pendingRequest = requestsQ.data?.some((r) => r.status === 'pending')

  useEffect(() => {
    if (hasRedirected.current) return
    if (requestsQ.data?.some((r) => r.status === 'pending')) {
      const pending = requestsQ.data.find((r) => r.status === 'pending')
      hasRedirected.current = true
      navigate(`/request-status/package/${pending.id}`, { replace: true })
    }
  }, [requestsQ.data, navigate])

  const submitMut = useMutation({
    mutationFn: (payload) => packageApi.submitPaymentProof(payload),
    onSuccess: (request) => {
      hasRedirected.current = true
      queryClient.invalidateQueries({ queryKey: ['payment-requests', id] })
      queryClient.invalidateQueries({ queryKey: ['wallet'] })
      toast.success('Request submitted')
      navigate(`/request-status/package/${request.id}`, { replace: true })
    },
    onError: (error) => toast.error(error.message || 'Unable to submit request'),
  })

  return <div className="mx-auto max-w-[900px] space-y-4">
    <div className="relative overflow-hidden rounded-3xl bg-primary-gradient p-5 text-white shadow-[0_10px_30px_rgba(0,87,255,0.22)]"><Link to="/packages" className="relative z-10 grid h-10 w-10 place-items-center rounded-full bg-white/20"><ArrowLeft size={22} /></Link><div className="relative z-10 mt-4"><h1 className="font-heading text-2xl font-bold">Package Upgrade</h1><p className="mt-1 max-w-[270px] text-sm text-white/85">Complete your payment to upgrade your package.</p></div><div className="absolute right-7 top-8 grid h-24 w-24 place-items-center rounded-3xl border-2 border-white/60 bg-white/20"><CreditCard size={42} /><span className="absolute -right-2 -bottom-2 grid h-12 w-12 place-items-center rounded-full bg-primary-500 ring-4 ring-white/30"><ArrowUp size={28} /></span></div></div>

    <QueryState isLoading={pkgQ.isLoading} isError={pkgQ.isError} error={pkgQ.error} isEmpty={!pkgQ.data}>
      <section className="rounded-3xl border border-neutral-100 bg-white p-5 shadow-[0_4px_18px_rgba(0,87,255,0.06)]"><div className="flex items-start justify-between"><div><p className="text-xs text-neutral-500">Selected Package</p><h2 className="font-heading text-xl font-bold text-primary-900">{pkgQ.data?.name}</h2></div><Badge color="primary">{pkgQ.data?.durationDays} days</Badge></div><div className="mt-4 grid grid-cols-2 gap-3 text-sm"><Info label="Investment" value={formatCurrency(pkgQ.data?.investment)} /><Info label="Daily Earning" value={formatCurrency(pkgQ.data?.dailyEarning)} /></div><div className="mt-4 rounded-2xl bg-primary-50 p-4"><p className="text-xs font-semibold text-primary-700">Amount to pay</p><p className="mt-1 font-heading text-2xl font-bold text-primary-900">{formatCurrency(pkgQ.data?.amountToPay)}</p></div></section>
    </QueryState>

    <QueryState isLoading={methodsQ.isLoading} isError={methodsQ.isError} error={methodsQ.error} isEmpty={!methodsQ.data?.length} emptyTitle="No active payment methods">
      <section className="rounded-3xl border border-neutral-100 bg-white p-5 shadow-[0_4px_18px_rgba(0,87,255,0.06)]"><h2 className="font-heading text-xl font-bold text-primary-900">Payment Method</h2><p className="mt-1 text-sm text-neutral-500">Send the payment to the following {selectedMethod?.name} account.</p><div className="mt-4"><MethodChips methods={methodsQ.data} selectedId={selectedMethod?.id} onChange={setSelectedMethodId} /></div><div className="mt-3"><PaymentMethodCard method={selectedMethod} accountTitle={selectedMethod?.receivingAccountTitle} accountNumber={selectedMethod?.receivingAccountNumber} /></div></section>
    </QueryState>

    <div className="rounded-2xl border border-warning-200 bg-warning-50 p-4 text-sm font-medium text-warning-700">Send the exact amount shown. Wrong or fake transaction details will be rejected.</div>

    <section className="rounded-3xl border border-neutral-100 bg-white p-5 shadow-[0_4px_18px_rgba(0,87,255,0.06)]"><h2 className="font-heading text-xl font-bold text-primary-900">Payment Details</h2><p className="mt-1 text-sm text-neutral-500">After making the payment, please enter the details below.</p>{pendingRequest ? <div className="mt-5 rounded-2xl bg-warning-50 p-4 text-sm font-semibold text-warning-700">You already have a pending request for this package.</div> : upgradeClosed ? <div className="mt-5 rounded-2xl bg-neutral-100 p-4 text-sm font-semibold text-neutral-500">Upgrade window closed</div> : <div className="mt-5"><PaymentProofForm loading={submitMut.isPending} disabled={!selectedMethod} rules={walletQ.data?.paymentRules} onSubmit={(proof) => submitMut.mutate({ packageId: id, methodId: selectedMethod.id, amount: pkgQ.data.amountToPay, ...proof })} /></div>}</section>

    <section className="rounded-3xl border border-neutral-100 bg-white shadow-[0_4px_18px_rgba(0,87,255,0.06)]"><button type="button" onClick={() => setRulesOpen((open) => !open)} className="flex w-full items-center justify-between p-5 text-left font-heading font-bold text-primary-900">Payment rules<ChevronDown size={18} className={rulesOpen ? 'rotate-180' : ''} /></button>{rulesOpen && <div className="border-t border-neutral-100 p-5"><BonusRulesList rules={walletQ.data?.paymentRules || []} /></div>}</section>
  </div>
}

function Info({ label, value }) { return <div><p className="text-xs text-neutral-500">{label}</p><p className="mt-1 font-semibold text-neutral-800">{value}</p></div> }
