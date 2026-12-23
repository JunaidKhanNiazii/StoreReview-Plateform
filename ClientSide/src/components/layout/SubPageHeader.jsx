/* eslint-disable react/prop-types */
import { Bell, ChevronLeft } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import Logo from '../common/Logo.jsx'

export default function SubPageHeader({ unreadCount = 0 }) {
  const navigate = useNavigate()
  const goBack = () => window.history.length > 1 ? navigate(-1) : navigate('/tasks')
  return <header className="flex items-center justify-between bg-primary-50 px-5 py-4 lg:hidden"><button type="button" onClick={goBack} aria-label="Go back" className="grid h-14 w-14 place-items-center rounded-full bg-primary-100 text-primary-700 transition hover:bg-primary-200"><ChevronLeft size={34} strokeWidth={2} /></button><Link to="/dashboard" className="flex flex-col items-center"><div className="flex items-center gap-2"><Logo size={48} className="shrink-0" /><div className="leading-tight"><p className="font-heading text-lg font-bold text-primary-950">StoresReviewer<span className="text-primary-700">.com</span></p><p className="text-center text-[10px] font-semibold text-primary-700">Review&nbsp; | &nbsp;Rate</p></div></div></Link><Link to="/notifications" aria-label="Notifications" className="relative grid h-14 w-14 place-items-center rounded-full bg-primary-100 text-primary-700 transition hover:bg-primary-200"><Bell size={28} />{unreadCount > 0 && <span className="absolute right-3 top-3 h-2.5 w-2.5 rounded-full bg-error-500 ring-2 ring-primary-100" />}</Link></header>
}
