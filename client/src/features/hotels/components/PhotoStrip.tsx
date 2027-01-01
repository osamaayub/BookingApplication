import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef } from 'react'
import { Photo } from '@/components'
import { IconButton } from '@/components/ui'
import type { RoomImage } from '@/types'

/** The photos of a room. Swipe or use the buttons to see the next one. */
export const PhotoStrip = ({ images, name }: { images: RoomImage[]; name: string }) => {
  const strip = useRef<HTMLUListElement>(null)
  const move = (direction: number) => strip.current?.scrollBy({ left: direction * strip.current.clientWidth, behavior: 'smooth' })

  if (images.length <= 1) return <Photo src={images[0]?.url} alt={name} className="h-56" />

  return (
    <div className="relative">
      <ul ref={strip} className="flex snap-x snap-mandatory overflow-x-auto rounded-md [scrollbar-width:none]">
        {images.map((image, i) => (
          <li key={image.uuid} className="w-full shrink-0 snap-center"><Photo src={image.url} alt={`${name}, photo ${i + 1} of ${images.length}`} className="h-56" /></li>
        ))}
      </ul>
      <div className="absolute right-2 bottom-2 flex gap-1">
        <IconButton aria-label="Previous photo" className="bg-white" onClick={() => move(-1)}><ChevronLeft /></IconButton>
        <IconButton aria-label="Next photo" className="bg-white" onClick={() => move(1)}><ChevronRight /></IconButton>
      </div>
    </div>
  )
}
