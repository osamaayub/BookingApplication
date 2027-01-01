import { cn } from './cn'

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
