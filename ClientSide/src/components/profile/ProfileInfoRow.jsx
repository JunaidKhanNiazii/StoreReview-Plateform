/* eslint-disable react/prop-types */
export default function ProfileInfoRow({ icon: Icon, label, children, onClick, className = '' }) {
  const content = <div className={`flex min-h-[74px] items-center gap-3 rounded-2xl border border-primary-50 bg-white px-3 py-3 shadow-[0_3px_14px_rgba(25,104,220,0.06)] sm:px-4 ${className}`}><div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary-50 text-primary-600"><Icon size={22} strokeWidth={2.2} /></div><div className="min-w-0 flex-1"><p className="text-xs font-medium text-neutral-500">{label}</p><div className="mt-1 text-sm font-bold leading-5 text-primary-950 sm:text-base">{children}</div></div></div>
  return onClick ? <button type="button" onClick={onClick} className="block w-full text-left transition hover:-translate-y-0.5">{content}</button> : content
}
