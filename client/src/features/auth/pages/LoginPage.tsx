import { useLazyQuery } from '@apollo/client'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { usePageTitle } from '@/components/layout'
import { Field, Input } from '@/components/ui'
import { LOGIN_USER } from '../api/auth.api'
import { AuthForm } from '../components/AuthForm'
import { PasswordField } from '../components/PasswordField'
import { useNextPage } from '../utils/useNextPage'

export const LoginPage = () => {
  usePageTitle('Log in')
  const { isBooking, signIn } = useNextPage()
  const [login] = useLazyQuery(LOGIN_USER, { fetchPolicy: 'network-only' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ email: '', password: '' })

  const submit = async () => {
    setLoading(true)
    setError('')
    const result = await login({ variables: form })
    if (result.data) {
      signIn(result.data.login)
      return
    }
    setError(result.error?.message ?? 'Could not log in. Please try again.')
    setLoading(false)
  }

  return (
    <AuthForm
      title="Log in"
      intro={isBooking ? 'Log in to finish your booking. Your rooms and dates are kept.' : undefined}
      action="Log in"
      values={[form.email, form.password]}
      loading={loading}
      error={error}
      onSubmit={submit}
      other={{ question: 'New here?', label: 'Create an account', path: '/register' }}
    >
      <Field label="Email" id="email">
        <Input id="email" required type="email" autoComplete="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
      </Field>
      <PasswordField
        value={form.password}
        onChange={password => setForm({ ...form, password })}
        aside={<Link to="/forgot-password" state={{ email: form.email }} className="text-plum underline underline-offset-4">Forgot your password?</Link>}
      />
    </AuthForm>
  )
}
