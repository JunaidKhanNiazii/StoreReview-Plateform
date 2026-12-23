import { CalendarClock, ShieldCheck } from 'lucide-react'

export default function InfoSplitCard({ approvalTimeText }) {
  return (
    <div className="flex items-stretch rounded-2xl border border-neutral-100 bg-white p-4 shadow-[0_4px_18px_rgba(0,87,255,0.06)]">
      <div className="flex flex-1 items-center gap-3 pr-3">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary-600">
          <CalendarClock size={22} />
        </div>
        <div>
          <p className="text-xs text-neutral-500">Estimated Approval</p>
          <p className="font-heading text-sm font-bold text-neutral-800">Within {approvalTimeText}</p>
        </div>
      </div>

      <div className="w-px bg-neutral-100" />

      <div className="flex flex-1 items-center gap-3 pl-3">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-success-50 text-success-600">
          <ShieldCheck size={22} />
        </div>
        <p className="text-xs font-semibold leading-snug text-neutral-700">
          You'll Receive a Notification Once Approved
        </p>
      </div>
    </div>
  )
}
