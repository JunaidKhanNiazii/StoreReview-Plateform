import { Headphones, MessageCircle } from 'lucide-react'

function Illustration() {
  return <svg viewBox="0 0 190 135" className="absolute -bottom-2 right-3 h-32 w-40 sm:right-8 sm:h-36 sm:w-44" aria-hidden="true"><path d="M42 74a53 53 0 0 1 106 0" fill="none" stroke="white" strokeWidth="10" strokeLinecap="round" /><rect x="27" y="65" width="28" height="45" rx="14" fill="white" /><rect x="135" y="65" width="28" height="45" rx="14" fill="white" /><path d="M55 108c8 15 23 20 40 20h15" fill="none" stroke="white" strokeWidth="7" strokeLinecap="round" /><rect x="99" y="110" width="36" height="13" rx="6.5" fill="white" /><circle cx="86" cy="70" r="5" fill="var(--color-primary-700)" /><circle cx="101" cy="70" r="5" fill="var(--color-primary-700)" /><circle cx="116" cy="70" r="5" fill="var(--color-primary-700)" /><MessageCircle x="122" y="12" size="34" fill="var(--color-accent-500)" color="white" /><Headphones x="72" y="33" size="48" color="var(--color-primary-700)" strokeWidth="1.5" /></svg>
}

export default function SupportBanner() {
  return <section className="relative overflow-hidden rounded-3xl bg-primary-gradient px-5 py-6 text-white shadow-[0_10px_30px_rgba(0,87,255,0.22)] sm:px-8 sm:py-7"><div className="relative z-10 max-w-[520px]"><h1 className="font-heading text-2xl font-bold leading-tight sm:text-3xl">Customer Support</h1><p className="mt-2 max-w-[430px] text-sm leading-relaxed text-white/90 sm:text-base">We are here to help you. Choose an option below to get support.</p></div><Illustration /></section>
}
