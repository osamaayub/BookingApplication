import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from './cn'

interface ModalProps {
  title?: string
  onClose?: () => void
  className?: string
  children: ReactNode
}

export const Modal = ({ title, onClose, className, children }: ModalProps) => (
  <div className="fixed inset-0 z-[9999999] flex items-center justify-center bg-[#000000d1]">
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className={cn('relative max-h-[80vh] w-[700px] max-w-[calc(100vw-40px)] animate-slide overflow-y-scroll rounded-md bg-white p-5', className)}
    >
      {onClose && (
        <button type="button" aria-label="Close" onClick={onClose} className="absolute top-5 right-5"><X /></button>
      )}
      {title && <h3 className="mb-5 pr-8 text-lg font-semibold">{title}</h3>}
      {children}
    </div>
  </div>
)
