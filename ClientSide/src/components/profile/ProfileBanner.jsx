/* eslint-disable react/prop-types */
import { Edit3 } from 'lucide-react'

export default function ProfileBanner({ onEdit }) {
  return <section className="relative overflow-hidden rounded-3xl bg-primary-gradient px-6 py-6 text-white shadow-md sm:px-8 sm:py-7"><div className="relative z-10 max-w-[520px]"><h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">Profile</h1><p className="mt-2 text-sm leading-6 text-white/90 sm:text-base">Your account information and details are shown below.</p></div><div className="absolute -right-10 -top-16 h-48 w-48 rounded-full border-[18px] border-white/10" /><button type="button" onClick={onEdit} className="absolute bottom-5 right-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-primary-700 shadow-sm transition hover:bg-primary-50 sm:right-8"><Edit3 size={16} /> Edit Profile</button></section>
}
