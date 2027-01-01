import { useMutation } from '@apollo/client'
import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { usePageTitle } from '@/components/layout'
import { Field, Input } from '@/components/ui'
import { REQUEST_PASSWORD_RESET } from '../api/auth.api'
import { AuthForm } from '../components/AuthForm'

export const ForgotPasswordPage = () => {
  usePageTitle('Forgot your password?')
  const [requestReset, { loading, error }] = useMutation(REQUEST_PASSWORD_RESET)
  const typed = (useLocation().state as { email?: string } | null)?.email
  const [email, setEmail] = useState(typed ?? '')
  const [sentTo, setSentTo] = useState('')

  const submit = () => requestReset({ variables: { email: email.trim() } })
    .then(() => setSentTo(email.trim()))
    .catch(() => setSentTo('')) // The form shows the error.

  return (
    <AuthForm
      title={sentTo ? 'Check your email' : 'Forgot your password?'}
      intro={sentTo
        ? <span role="status">If {sentTo} has an account, a link to choose a new password is on its way. It works for 30 minutes. Look in your spam folder too.</span>
        : 'Type the email of your account, and we send you a link to choose a new one.'}
      action={sentTo ? 'Send again' : 'Send link'}
      values={[email, sentTo]}
      loading={loading}
      error={error?.message}
      onSubmit={submit}
      other={{ question: 'Remembered it?', label: 'Log in', path: '/login' }}
    >
      <Field label="Email" id="email">
        <Input id="email" required type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
      </Field>
    </AuthForm>
  )
}
