import clsx, { type ClassValue } from 'clsx'
import { X } from 'lucide-react'
import { createElement, type ComponentPropsWithoutRef, type JSX, type ReactNode } from 'react'
import { twMerge } from 'tailwind-merge'
import type { ChildrenProps } from '../../types'

/** Joins class names. When two Tailwind classes clash, the last one wins. */
export const cn = (...classes: ClassValue[]): string => twMerge(clsx(classes))

type Tag = keyof JSX.IntrinsicElements

/** An HTML element with default classes that a caller can add to or override. */
const styled = <T extends Tag>(tag: T, base: string) => {
  const Component = ({ className, ...props }: ComponentPropsWithoutRef<T> & { className?: string }) =>
    createElement(tag, { ...props, className: cn(base, className) })
  Component.displayName = `styled.${tag}`
  return Component
}

// Page layout
export const PageContainer = styled('div', 'mt-[65px] bg-cover bg-center bg-no-repeat p-4')
export const Image = styled('div', 'min-h-40 min-w-40 rounded bg-cover bg-center bg-no-repeat')
export const Panel = styled('div', 'border border-line p-4')

// Text
export const Heading = styled('p', 'mb-3.5 text-[26px] font-bold')
export const Text = styled('p', 'mb-3.5 text-base [&_span]:font-bold')
export const FormTitle = styled('h3', 'mb-5 text-[26px] font-semibold text-[#969696]')
export const RoomNumber = ({ children }: ChildrenProps) => (
  <span className="mx-0.5 my-1 inline-block min-w-[60px] rounded-[18px] bg-[#019a01] px-2.5 py-1 text-center font-bold text-white">
    {children}
  </span>
)

// Forms
export const fieldClass = 'w-full rounded border border-field bg-white px-3 py-2.5 text-base outline-0'
export const Input = styled('input', fieldClass)
export const TextArea = styled('textarea', cn(fieldClass, 'h-[100px] resize-none'))
export const SelectBox = styled('select', cn(fieldClass, 'w-auto'))
export const Label = styled('label', 'mb-2 block text-base font-bold')

type ButtonProps = ComponentPropsWithoutRef<'button'> & { outline?: boolean }

/** Not a submit button unless `type="submit"` is given. */
export const Button = ({ outline, className, ...props }: ButtonProps) => (
  <button
    type="button"
    {...props}
    className={cn(
      'block rounded-[40px] bg-brand px-5 py-2.5 text-center text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-[grey]',
      outline && 'border-2 border-brand bg-white text-brand',
      className
    )}
  />
)
export const IconButton = ({ className, ...props }: ComponentPropsWithoutRef<'button'>) => (
  <button
    type="button"
    {...props}
    className={cn('mx-1.5 flex h-10 w-10 items-center justify-center rounded border border-[#d2d2d2] p-1.5', className)}
  />
)
export const ButtonsRow = styled('div', 'mt-5 flex items-center justify-between')

// Loading and errors
const Spinner = ({ className }: { className: string }) => (
  <div role="status" aria-label="Loading" className={cn('animate-spin rounded-full border-[6px] border-[#bebebe] border-t-transparent', className)} />
)
export const Loader = () => (
  <div className="flex w-full items-center justify-center py-[60px]"><Spinner className="h-[60px] w-[60px]" /></div>
)
export const PageLoader = () => (
  <div className="flex h-screen w-full items-center justify-center"><Spinner className="h-20 w-20" /></div>
)

interface ErrorProps {
  message: string
  className?: string
}
export const ErrorMessage = ({ message, className }: ErrorProps) => (
  <div role="alert" className={cn('rounded bg-[#ff7878] px-4 py-2.5 text-base text-white', className)}>{message}</div>
)
export const PageError = ({ message }: ErrorProps) => <ErrorMessage message={message} className="mx-4 my-[81px]" />

// Modal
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
