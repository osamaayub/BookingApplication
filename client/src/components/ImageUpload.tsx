import { ImagePlus, Trash2, Undo2 } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import ReactCrop, { type PixelCrop } from 'react-image-crop'
import 'react-image-crop/dist/ReactCrop.css'
import { notify } from '@/lib'
import { Button, cn, IconButton, Modal } from './ui'

interface Props {
  /** The saved image, if there is one. */
  imageUrl?: string | null
  /** Called with the cropped image. Leave out to only show the image. */
  onSelect?: (file: File) => void
  /** Adds a button that marks the image for deletion. */
  onToggleDelete?: () => void
  markedForDelete?: boolean
  className?: string
}

const ASPECT = 16 / 9

const cropImage = (image: HTMLImageElement, crop: PixelCrop): Promise<File> => {
  const scaleX = image.naturalWidth / image.width
  const scaleY = image.naturalHeight / image.height
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(crop.width * scaleX)
  canvas.height = Math.round(crop.height * scaleY)
  canvas.getContext('2d')?.drawImage(
    image,
    crop.x * scaleX, crop.y * scaleY, canvas.width, canvas.height,
    0, 0, canvas.width, canvas.height
  )
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) resolve(new File([blob], 'image.jpg', { type: 'image/jpeg' }))
      else reject(new Error('The photo could not be cropped. Please try another one.'))
    }, 'image/jpeg', 0.9)
  })
}

export const ImageUpload = ({ imageUrl, onSelect, onToggleDelete, markedForDelete, className }: Props) => {
  const fileInput = useRef<HTMLInputElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const [source, setSource] = useState('')
  const [preview, setPreview] = useState('')
  const [crop, setCrop] = useState<PixelCrop>()

  // Frees the browser's copy of each picked image once it is no longer shown.
  useEffect(() => () => { if (source) URL.revokeObjectURL(source) }, [source])
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

  const pickFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) setSource(URL.createObjectURL(file))
    e.target.value = '' // Lets the same file be picked again after cancelling.
  }

  const startCrop = () => {
    if (!image.current) return
    const { width, height } = image.current
    const cropWidth = Math.min(width, height * ASPECT) * 0.9
    const cropHeight = cropWidth / ASPECT
    setCrop({ unit: 'px', x: (width - cropWidth) / 2, y: (height - cropHeight) / 2, width: cropWidth, height: cropHeight })
  }

  const applyCrop = async () => {
    if (!image.current || !crop?.width || !crop.height) return
    try {
      const file = await cropImage(image.current, crop)
      setPreview(URL.createObjectURL(file))
      onSelect?.(file)
      setSource('')
    } catch (err) {
      notify.error(err)
    }
  }

  const shown = preview || imageUrl
  const frame = cn('relative flex h-60 w-full items-center justify-center overflow-hidden rounded-md bg-mist', className)
  const picture = shown
    ? <img src={shown} alt="" className="size-full object-cover" />
    : <span className="flex flex-col items-center gap-2 text-sm font-semibold text-plum"><ImagePlus />Choose a photo</span>

  return (
    <div>
      {source && (
        <Modal title="Crop photo" onClose={() => setSource('')}>
          <ReactCrop crop={crop} onChange={setCrop} aspect={ASPECT}>
            <img ref={image} src={source} alt="Selected" onLoad={startCrop} />
          </ReactCrop>
          <div className="mt-5 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setSource('')}>Cancel</Button>
            <Button onClick={applyCrop}>Use photo</Button>
          </div>
        </Modal>
      )}
      {onSelect ? (
        <button
          type="button"
          aria-label={shown ? 'Change photo' : 'Choose a photo'}
          onClick={() => fileInput.current?.click()}
          className={cn(frame, 'border-2 border-dashed border-plum/30 hover:border-plum', shown && 'border-0')}
        >
          {picture}
          {shown && <span className="absolute right-2 bottom-2 rounded bg-white px-3 py-1.5 text-sm font-semibold text-plum">Change photo</span>}
        </button>
      ) : (
        <div className={frame}>
          {picture}
          {markedForDelete && <span className="absolute inset-0 grid place-items-center bg-white/80 font-semibold text-bad">Will be deleted</span>}
          {onToggleDelete && (
            <IconButton
              aria-label={markedForDelete ? 'Keep this photo' : 'Delete this photo'}
              aria-pressed={markedForDelete}
              onClick={onToggleDelete}
              className="absolute right-2 bottom-2 bg-white"
            >
              {markedForDelete ? <Undo2 size={20} /> : <Trash2 size={20} />}
            </IconButton>
          )}
        </div>
      )}
      <input ref={fileInput} type="file" accept="image/*" onChange={pickFile} className="hidden" />
    </div>
  )
}
