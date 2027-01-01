import { X } from 'lucide-react'
import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Button, IconButton } from './buttons'
import { cn } from './cn'
import { Muted, SectionTitle } from './text'

const FOCUSABLE = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)'

interface ModalProps {
  title: string
  /** Leave out while it must not be closed, for example when saving. */
  onClose?: () => void
  className?: string
  children: ReactNode
}

export const Modal = ({ title, onClose, className, children }: ModalProps) => {
  const box = useRef<HTMLDivElement>(null)
  const titleId = useId()

  // Moves the focus into the dialog, and back to where it was afterwards.
  useEffect(() => {
    const before = document.activeElement
    const { overflow } = document.body.style
    box.current?.focus({ preventScroll: true })
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = overflow
      if (before instanceof HTMLElement) before.focus()
    }
  }, [])

  const onKeyDown = (e: KeyboardEvent) => {
    e.stopPropagation() // A dialog inside this one handles its own keys.
    if (e.key === 'Escape') onClose?.()
    if (e.key !== 'Tab' || !box.current) return
    const items = [...box.current.querySelectorAll<HTMLElement>(FOCUSABLE)]
    const edge = e.shiftKey ? items[0] : items.at(-1)
    if (document.activeElement === edge || document.activeElement === box.current && e.shiftKey) {
      e.preventDefault()
      ;(e.shiftKey ? items.at(-1) : items[0])?.focus()
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/60 p-4">
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        className={cn('w-full max-w-[640px] animate-open rounded-lg bg-white outline-none', className)}
      >
        <div className="flex items-center justify-between gap-4 border-b border-line py-3 pr-3 pl-6">
          <SectionTitle id={titleId}>{title}</SectionTitle>
          {onClose ? <IconButton aria-label="Close" onClick={onClose}><X /></IconButton> : <span className="h-10" />}
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>,
    document.body
  )
}

interface ConfirmProps {
  title: string
  text: string
  /** Says what happens, like "Cancel booking". */
  action: string
  /** The way out, like "Keep booking". */
  dismiss: string
  busy: boolean
  onConfirm: () => void
  onClose: () => void
}

/** Asks before doing something that cannot be undone. */
export const ConfirmModal = ({ title, text, action, dismiss, busy, onConfirm, onClose }: ConfirmProps) => (
  <Modal title={title} onClose={busy ? undefined : onClose} className="max-w-[460px]">
    <Muted>{text}</Muted>
    <div className="mt-6 flex flex-wrap justify-end gap-3">
      <Button variant="secondary" disabled={busy} onClick={onClose}>{dismiss}</Button>
      <Button variant="danger" disabled={busy} onClick={onConfirm}>{action}</Button>
    </div>
  </Modal>
)
