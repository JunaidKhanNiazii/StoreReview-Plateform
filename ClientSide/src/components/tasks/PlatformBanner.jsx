/* eslint-disable react/prop-types */
import { ArrowLeft, ShoppingBag } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

function PlatformMark({ platform }) {
  return platform.logo ? <img src={platform.logo} alt="" className="h-16 w-16 rounded-2xl object-contain" /> : <div className="grid h-16 w-16 place-items-center rounded-2xl border-2 border-white/80 bg-white/15 text-4xl font-black text-white">{platform.name.charAt(0)}</div>
}

export default function PlatformBanner({ platform }) {
  const navigate = useNavigate()
  const theme = platform.theme || { from: '#0754bc', to: '#168df2' }
  return <section className="relative min-h-[210px] overflow-hidden rounded-3xl px-5 py-6 text-white shadow-md sm:px-8 sm:py-7" style={{ background: `linear-gradient(120deg, ${theme.from}, ${theme.to})` }}><button type="button" onClick={() => window.history.length > 1 ? navigate(-1) : navigate('/tasks')} aria-label="Go back" className="absolute left-5 top-5 z-20 hidden h-11 w-11 place-items-center rounded-full bg-white/20 text-white transition hover:bg-white/30 lg:grid"><ArrowLeft size={22} /></button><div className="relative z-10 lg:pl-14"><PlatformMark platform={platform} /><h1 className="mt-4 font-heading text-2xl font-bold sm:text-3xl">Review {platform.name} Stores</h1><p className="mt-2 max-w-[520px] text-sm leading-6 text-white/90 sm:text-base">Choose a store below and give your rating and review.</p></div>{platform.bannerImage ? <img src={platform.bannerImage} alt="" className="absolute bottom-0 right-0 h-full max-w-[48%] object-contain" /> : <div className="absolute -bottom-16 right-4 text-white/15 sm:right-12"><ShoppingBag size={210} strokeWidth={1.1} /></div>}<div className="absolute -right-10 -top-16 h-52 w-52 rounded-full border-[20px] border-white/10" /></section>
}
