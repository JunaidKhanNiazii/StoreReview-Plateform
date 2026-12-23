/* eslint-disable react/prop-types */
import { Image as ImageIcon, Video, Link as LinkIcon } from 'lucide-react'

export default function TaskTypeIcon({ type, size = 15 }) {
  const Icon = type === 'video' ? Video : type === 'link' ? LinkIcon : ImageIcon
  const color = type === 'video' ? 'text-primary-600' : type === 'link' ? 'text-success-600' : 'text-primary-600'
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon size={size} className={color} />
      <span className="text-xs font-medium capitalize text-neutral-600">{type}</span>
    </span>
  )
}
