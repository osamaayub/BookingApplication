import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, ButtonsRow, FormTitle, Loader, PageContainer } from '../../components/ui'
import type { ChildrenProps } from '../../types'

interface Props extends ChildrenProps {
  title: string
  loading: boolean
  onSubmit: () => void
  other: { label: string; path: string }
}

/** The frame around the login and register fields. */
const AuthForm = ({ title, loading, onSubmit, other, children }: Props) => {
  const navigate = useNavigate()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    onSubmit()
  }

  return (
    <PageContainer>
      <div className="flex min-h-[calc(100vh-100px)] w-full items-center justify-center">
        {loading ? <Loader /> : (
          <div className="w-[450px] rounded-md p-4 shadow-soft">
            <form onSubmit={submit}>
              <FormTitle>{title}</FormTitle>
              <div className="space-y-5">{children}</div>
              <ButtonsRow>
                <Button outline onClick={() => navigate(other.path)}>{other.label}</Button>
                <Button type="submit">{title}</Button>
              </ButtonsRow>
            </form>
          </div>
        )}
      </div>
    </PageContainer>
  )
}

export default AuthForm
