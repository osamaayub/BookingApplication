import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { KeyWall } from '@/components'
import { Button, PageTitle } from '@/components/ui'
import type { ChildrenProps } from '@/types'

interface Props extends ChildrenProps {
  title: string
  /** The text of the submit button. */
  action: string
  loading: boolean
  onSubmit: () => void
  other: { question: string; label: string; path: string }
}

/** The frame around the login and register fields. */
export const AuthForm = ({ title, action, loading, onSubmit, other, children }: Props) => {
  const submit = (e: FormEvent) => {
    e.preventDefault()
    onSubmit()
  }

  return (
    <main className="grid min-h-[calc(100vh-65px)] grid-cols-[1fr_1.1fr] max-md:grid-cols-1">
      <div className="flex items-center overflow-hidden bg-plum-dark max-md:hidden"><div className="-ml-8"><KeyWall /></div></div>
      <div className="flex items-center justify-center px-5 py-12 max-md:items-start">
        <form onSubmit={submit} className="w-full max-w-[380px]">
          <PageTitle className="mb-7">{title}</PageTitle>
          <div className="space-y-5">{children}</div>
          <Button type="submit" disabled={loading} className="mt-7 w-full">{loading ? 'One moment…' : action}</Button>
          <p className="mt-6 text-[15px] text-muted">
            {other.question} <Link to={other.path} className="font-semibold text-plum underline underline-offset-4">{other.label}</Link>
          </p>
        </form>
      </div>
    </main>
  )
}
