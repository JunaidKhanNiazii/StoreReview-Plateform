import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Headphones } from 'lucide-react'
import toast from 'react-hot-toast'
import requestStatusApi from '../../api/requestStatus.api.js'
import StatusHero from '../../components/status/StatusHero.jsx'
import InfoSplitCard from '../../components/status/InfoSplitCard.jsx'
import NotificationToggleCard from '../../components/status/NotificationToggleCard.jsx'
import EmptyState from '../../components/common/EmptyState.jsx'
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import { formatCurrency } from '../../utils/formatCurrency.js'

const TITLES = {
  package: {
    pending: 'Payment Request Pending',
    approved: 'Request Approved',
    rejected: 'Request Rejected',
  },
  withdrawal: {
    pending: 'Withdrawal Request Pending',
    approved: 'Request Approved',
    rejected: 'Request Rejected',
  },
}

const MESSAGES = {
  package: {
    pending: 'Your payment has been submitted successfully and is currently under review.',
    approved: (data) => `Your ${data.packageName} is now active.`,
    rejected: 'Your payment request was rejected. See the reason below.',
  },
  withdrawal: {
    pending: 'Your withdrawal request has been submitted and is currently under review.',
    approved: (data) => `Rs. ${formatCurrency(data.amount)} has been sent to your account.`,
    rejected: 'Your withdrawal request was rejected. See the reason below.',
  },
}

export default function RequestStatus() {
  const { type, id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [cancelOpen, setCancelOpen] = useState(false)
  const validType = type === 'package' || type === 'withdrawal'

  const statusQ = useQuery({
    queryKey: ['request-status', type, id],
    queryFn: () => requestStatusApi.getRequestStatus(type, id),
    enabled: validType,
    refetchInterval: (query) => (query.state.data?.status === 'pending' ? 15000 : false),
  })

  const settingsQ = useQuery({
    queryKey: ['approval-time', type],
    queryFn: () => requestStatusApi.getApprovalTimeText(type),
    enabled: validType,
  })

  const cancelMut = useMutation({
    mutationFn: () => requestStatusApi.cancelRequest(type, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['request-status', type, id] })
      queryClient.invalidateQueries({ queryKey: ['payment-requests'] })
      queryClient.invalidateQueries({ queryKey: ['wallet'] })
      queryClient.invalidateQueries({ queryKey: ['withdrawals'] })
      setCancelOpen(false)
      toast.success('Request cancelled')
    },
    onError: (error) => {
      setCancelOpen(false)
      toast.error(error.message || 'Unable to cancel request')
    },
  })

  if (!validType) {
    return (
      <div className="mx-auto max-w-[560px]">
        <EmptyState title="Request not found" description="This request link is invalid." action={<Link to="/dashboard" className="text-sm font-bold text-primary-700">Back to Dashboard</Link>} />
      </div>
    )
  }

  if (statusQ.isLoading) {
    return (
      <div className="mx-auto max-w-[560px] space-y-4">
        <Skeleton className="mx-auto h-36 w-36 rounded-full" />
        <Skeleton className="mx-auto h-5 w-24 rounded-full" />
        <Skeleton className="mx-auto h-6 w-56" />
        <Skeleton className="h-20 w-full rounded-2xl" />
        <Skeleton className="h-16 w-full rounded-2xl" />
      </div>
    )
  }

  if (statusQ.isError || !statusQ.data) {
    return (
      <div className="mx-auto max-w-[560px]">
        <EmptyState
          title="Request not found"
          description="We couldn't find this request, or it doesn't belong to your account."
          action={<Link to="/dashboard" className="text-sm font-bold text-primary-700">Back to Dashboard</Link>}
        />
      </div>
    )
  }

  const data = statusQ.data
  const { status } = data
  const title = TITLES[type]?.[status] || 'Request Status'
  const message =
    status === 'approved' && typeof MESSAGES[type].approved === 'function'
      ? MESSAGES[type].approved(data)
      : MESSAGES[type]?.[status] || ''

  return (
    <div className="mx-auto max-w-[560px] space-y-5">
      <StatusHero status={status} title={title} message={message} />

      {status === 'pending' && (
        <>
          <InfoSplitCard approvalTimeText={settingsQ.data || '24 Hours'} />
          <NotificationToggleCard />
        </>
      )}

      {status === 'rejected' && data.rejectReason && (
        <div className="rounded-2xl border border-error-200 bg-error-50 p-4">
          <p className="text-xs font-semibold text-error-700">Reason</p>
          <p className="mt-1 text-sm text-error-600">{data.rejectReason}</p>
        </div>
      )}

      <div className="space-y-3">
        {status === 'approved' ? (
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="w-full rounded-2xl bg-primary-gradient px-5 py-3.5 font-heading text-base font-bold text-white shadow-[0_8px_20px_rgba(0,87,255,0.25)] transition hover:brightness-105"
          >
            Go to Dashboard
          </button>
        ) : status === 'rejected' ? (
          <button
            type="button"
            onClick={() => navigate(type === 'package' ? `/packages/buy/${id}` : '/wallet')}
            className="w-full rounded-2xl bg-primary-gradient px-5 py-3.5 font-heading text-base font-bold text-white shadow-[0_8px_20px_rgba(0,87,255,0.25)] transition hover:brightness-105"
          >
            Submit Again
          </button>
        ) : null}

        {status === 'pending' && (
          <button
            type="button"
            onClick={() => setCancelOpen(true)}
            className="w-full rounded-2xl border-2 border-error-200 bg-white px-5 py-3.5 font-heading text-base font-bold text-error-600 transition hover:bg-error-50"
          >
            Cancel Request
          </button>
        )}

        <button
          type="button"
          onClick={() => navigate('/support')}
          className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-success-600 px-5 py-3.5 font-heading text-base font-bold text-white shadow-[0_8px_20px_rgba(22,163,74,0.25)] transition hover:bg-success-700"
        >
          <Headphones size={22} />
          Customer Support
        </button>
      </div>

      <div className="text-center">
        <Link
          to={type === 'package' ? '/packages' : '/wallet'}
          className="text-sm font-semibold text-primary-700 hover:text-primary-800"
        >
          View my requests
        </Link>
      </div>

      <ConfirmDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={() => cancelMut.mutate()}
        loading={cancelMut.isPending}
        title="Cancel this request?"
        message="Are you sure you want to cancel this request? This action cannot be undone."
      />
    </div>
  )
}
