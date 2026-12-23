/* eslint-disable react/prop-types */
import { useState } from 'react'
import ImageViewer from '../ImageViewer.jsx'
import { formatDate } from '../../../utils/formatDate.js'

export default function TicketConversation({ messages = [] }) {
  const [zoomImage, setZoomImage] = useState(null)

  return (
    <div className="space-y-3">
      {messages.map((message) => {
        const isUser = message.sender === 'user'
        return (
          <div key={message.id} className={`flex ${isUser ? 'justify-start' : 'justify-end'}`}>
            <div
              className={`max-w-[88%] rounded-2xl px-4 py-3 ${
                isUser
                  ? 'rounded-bl-md bg-neutral-100 text-neutral-700'
                  : 'rounded-br-md bg-primary-600 text-white'
              }`}
            >
              <p className="text-[10px] font-semibold uppercase tracking-wide opacity-70">
                {isUser ? 'User' : 'Admin'}
              </p>
              <p className="mt-0.5 whitespace-pre-wrap text-sm leading-relaxed">{message.text}</p>
              {message.image && (
                <button
                  type="button"
                  onClick={() => setZoomImage(message.image)}
                  className="mt-2 block overflow-hidden rounded-xl"
                >
                  <img src={message.image} alt="Attachment" className="max-h-48 w-full object-cover" />
                </button>
              )}
              <p className={`mt-2 text-[10px] ${isUser ? 'text-neutral-400' : 'text-white/70'}`}>
                {formatDate(message.createdAt, { hour: 'numeric', minute: '2-digit' })}
              </p>
            </div>
          </div>
        )
      })}

      <ImageViewer open={Boolean(zoomImage)} onClose={() => setZoomImage(null)} src={zoomImage} />
    </div>
  )
}
