import { useMutation } from '@apollo/client'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { usePageTitle } from '@/components/layout'
import { ButtonLink, EmptyState, Page } from '@/components/ui'
import { clearSession, notify } from '@/lib'
import { RESET_PASSWORD } from '../api/auth.api'
import { AuthForm } from '../components/AuthForm'
import { PasswordField } from '../components/PasswordField'

/** Opened from the link in the email, which has the token after the #. */
export const ResetPasswordPage = () => {
  usePageTitle('Choose a new password')
  const navigate = useNavigate()
  const token = useLocation().hash.slice(1)
  const [resetPassword, { loading, error }] = useMutation(RESET_PASSWORD)
  const [password, setPassword] = useState('')

  if (!token) {
    return (
      <Page>
        <EmptyState title="This link is not complete" text="Open the link from the email again, or ask for a new one.">
          <ButtonLink to="/forgot-password">Send a new link</ButtonLink>
        </EmptyState>
      </Page>
    )
  }

  const submit = () => resetPassword({ variables: { token, password } })
    .then(() => {
      clearSession() // The server ended it, here and on every other device.
      notify.success('Password changed. Log in with the new one.')
      navigate('/login', { replace: true })
    })
    .catch(() => undefined) // The form shows the error.

  return (
    <AuthForm
      title="Choose a new password"
      intro="You are logged out on all your devices afterwards."
      action="Change password"
      values={[password]}
      loading={loading}
      error={error?.message}
      onSubmit={submit}
      other={{ question: 'Link expired?', label: 'Send a new one', path: '/forgot-password' }}
    >
      <PasswordField label="New password" isNew value={password} onChange={setPassword} />
    </AuthForm>
  )
}
