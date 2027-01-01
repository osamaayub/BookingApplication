import type { ReactNode } from 'react'
import { cn } from './cn'
import { styled } from './styled'

export const fieldClass =
  'h-11 w-full rounded-md border border-muted/50 bg-white px-3 text-base hover:border-muted [&:is(input,textarea)]:read-only:bg-mist disabled:bg-mist'

export const Input = styled('input', fieldClass)
export const TextArea = styled('textarea', cn(fieldClass, 'h-28 resize-y py-2.5'))
export const Select = styled('select', cn(fieldClass, 'w-auto pr-2'))

interface FieldProps {
  label: string
  /** The ID of the input that the label belongs to. */
  id: string
  hint?: string
  className?: string
  children: ReactNode
}

export const Field = ({ label, id, hint, className, children }: FieldProps) => (
  <div className={className}>
    <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>
    {children}
    {hint && <p className="mt-1.5 text-sm text-muted">{hint}</p>}
  </div>
)
