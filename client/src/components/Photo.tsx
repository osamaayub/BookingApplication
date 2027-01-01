import { BedDouble } from 'lucide-react'
import { cn } from './ui'

interface Props {
  src?: string | null
  alt: string
  className?: string
}

/** A photo that fills its space, or a quiet stand-in when there is none. */
export const Photo = ({ src, alt, className }: Props) => (src
  ? <img src={src} alt={alt} loading="lazy" className={cn('w-full rounded-md bg-mist object-cover', className)} />
  : (
    <div role="img" aria-label={`${alt}, no photo yet`} className={cn('flex w-full items-center justify-center rounded-md bg-mist text-plum/35', className)}>
      <BedDouble size={44} strokeWidth={1.5} />
    </div>
  ))
