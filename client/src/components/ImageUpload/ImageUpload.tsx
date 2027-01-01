import { Trash2 } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import ReactCrop, { type PixelCrop } from 'react-image-crop'
import 'react-image-crop/dist/ReactCrop.css'
import placeholder from '../../assets/hotel.png'
import { notify } from '../../utils/notify'
import { Button, ButtonsRow, cn, Modal } from '../ui'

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
      else reject(new Error('The image could not be cropped.'))
    }, 'image/jpeg', 0.9)
  })
}

const ImageUpload = ({ imageUrl, onSelect, onToggleDelete, markedForDelete, className }: Props) => {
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

  const picture = <img src={preview || imageUrl || placeholder} alt="" className="max-h-full max-w-full" />
  const frame = cn('relative flex h-[260px] w-full items-center justify-center overflow-hidden', className)

  return (
    <div className={cn('mb-5 overflow-hidden rounded bg-[#e2e2e2]', markedForDelete && 'outline-2 outline-red-600')}>
      {source && (
        <Modal title="Crop image" onClose={() => setSource('')}>
          <ReactCrop crop={crop} onChange={setCrop} aspect={ASPECT}>
            <img ref={image} src={source} alt="Selected" onLoad={startCrop} />
          </ReactCrop>
          <ButtonsRow>
            <Button onClick={() => setSource('')}>Cancel</Button>
            <Button onClick={applyCrop}>Crop & Use Image</Button>
          </ButtonsRow>
        </Modal>
      )}
      {onSelect ? (
        <button type="button" aria-label="Choose an image" onClick={() => fileInput.current?.click()} className={frame}>{picture}</button>
      ) : (
        <div className={frame}>
          {picture}
          {onToggleDelete && (
            <button
              type="button"
              aria-label={markedForDelete ? 'Keep this image' : 'Delete this image'}
              aria-pressed={markedForDelete}
              onClick={onToggleDelete}
              className="absolute right-0.5 bottom-0.5 rounded bg-white p-0.5"
            >
              <Trash2 />
            </button>
          )}
        </div>
      )}
      <input ref={fileInput} type="file" accept="image/*" onChange={pickFile} className="hidden" />
    </div>
  )
}

export default ImageUpload
