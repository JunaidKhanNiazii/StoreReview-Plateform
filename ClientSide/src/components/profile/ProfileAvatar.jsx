/* eslint-disable react/prop-types */
import { Camera, UserRound } from 'lucide-react'

export default function ProfileAvatar({ src, size = 'lg', onCamera }) {
  const sizes = size === 'lg' ? 'h-32 w-32' : 'h-24 w-24'
  return (
    <div className={`relative ${sizes}`}>
      {src ? <img src={src} alt="Profile" className="h-full w-full rounded-full object-cover" /> : (
        <div className="grid h-full w-full place-items-center rounded-full bg-primary-50 text-primary-700">
          <UserRound size={size === 'lg' ? 72 : 56} strokeWidth={1.4} />
        </div>
      )}
      {onCamera && <button type="button" aria-label="Change profile photo" onClick={onCamera} className="absolute bottom-0 right-0 grid h-11 w-11 place-items-center rounded-full border-4 border-white bg-primary-600 text-white shadow-md transition hover:bg-primary-700"><Camera size={19} /></button>}
    </div>
  )
}
