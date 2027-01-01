import type { ReactNode } from 'react'
import type { ChildrenProps } from '@/types'
import { cn } from './cn'
import { Page } from './layout'
import { Muted, SectionTitle } from './text'

export const Loader = ({ className }: { className?: string }) => (
  <div className={cn('flex justify-center py-16', className)}>
    <div role="status" aria-label="Loading" className="size-10 animate-spin rounded-full border-4 border-line border-t-plum" />
  </div>
)

export const PageLoader = () => <Loader className="min-h-[60vh] items-center" />

export const ErrorMessage = ({ message }: { message: string }) => (
  <p role="alert" className="rounded-md bg-bad-pale px-4 py-3 text-bad">{message}</p>
)

interface EmptyProps {
  title: string
  text: string
  /** What to do next, usually a button. */
  children?: ReactNode
}

export const EmptyState = ({ title, text, children }: EmptyProps) => (
  <div className="rounded-md bg-mist px-6 py-10">
    <SectionTitle>{title}</SectionTitle>
    <Muted className="mt-1 max-w-[60ch]">{text}</Muted>
    {children && <div className="mt-5 flex flex-wrap gap-3">{children}</div>}
  </div>
)

export const PageError = ({ message, children }: { message: string; children?: ReactNode }) => (
  <Page>
    <ErrorMessage message={message} />
    {children && <div className="mt-5">{children}</div>}
  </Page>
)

export const Status = ({ good, children }: ChildrenProps & { good: boolean }) => (
  <span className={cn('inline-block rounded px-2 py-0.5 text-sm font-semibold', good ? 'bg-good-pale text-good' : 'bg-bad-pale text-bad')}>
    {children}
  </span>
)
