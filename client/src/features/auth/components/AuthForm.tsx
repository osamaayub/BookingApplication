import type { FormEvent, ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Button, ErrorMessage, Muted, PageTitle } from '@/components/ui'
import type { ChildrenProps } from '@/types'
import { HotelAtNight } from './HotelAtNight'

interface Props extends ChildrenProps {
  title: string
  intro?: ReactNode
  /** The text of the submit button. */
  action: string
  /** What was typed so far. The picture lights up as these are filled in. */
  values: unknown[]
  loading: boolean
  error?: string
  onSubmit: () => void
  other: { question: string; label: string; path: string }
}

/** The frame around every form for getting into an account. */
export const AuthForm = ({ title, intro, action, values, loading, error, onSubmit, other, children }: Props) => {
  const { state } = useLocation()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    onSubmit()
  }

  return (
    <main className="grid min-h-[calc(100vh-65px)] grid-cols-2 max-md:block">
      <div className="max-md:h-44 md:relative">
        <HotelAtNight
          progress={values.filter(Boolean).length / values.length}
          className="size-full md:sticky md:top-[65px] md:h-[calc(100vh-65px)]"
        />
      </div>
      <div className="flex items-center justify-center px-5 py-12 max-md:py-8">
        <form onSubmit={submit} className="w-full max-w-[400px]">
          <PageTitle>{title}</PageTitle>
          {intro && <Muted className="mt-2">{intro}</Muted>}
          <div className="mt-7 space-y-5">{children}</div>
          {error && <div className="mt-5"><ErrorMessage message={error} /></div>}
          <Button type="submit" disabled={loading} className="mt-7 w-full">{loading ? 'One moment…' : action}</Button>
          <p className="mt-7 border-t border-line pt-5 text-[15px] text-muted">
            {other.question}{' '}
            {/* Passes on where the visitor was going. */}
            <Link to={other.path} state={state} className="font-semibold text-plum underline underline-offset-4">{other.label}</Link>
          </p>
        </form>
      </div>
    </main>
  )
}
