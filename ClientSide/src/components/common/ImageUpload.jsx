import { useRef } from 'react'
import { Upload } from 'lucide-react'

export default function ImageUpload({ label = 'Upload image', onChange, accept = 'image/*' }) {
  const inputRef = useRef(null)

  const handleFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    onChange?.({ file, previewUrl: url })
  }

  return (
    <div>
      {label && <label className="mb-1 block text-sm font-medium text-neutral-700">{label}</label>}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-neutral-300 px-3 py-6 text-sm text-neutral-500 hover:border-primary-500 hover:text-primary-700"
      >
        <Upload size={18} />
        Click to upload
      </button>
      <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={handleFile} />
    </div>
  )
}
