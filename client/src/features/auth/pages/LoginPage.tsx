import { useLazyQuery } from '@apollo/client'
import { useState } from 'react'
import { usePageTitle } from '@/components/layout'
import { Field, Input } from '@/components/ui'
import { notify, openHome, saveSession } from '@/lib'
import { LOGIN_USER } from '../api/auth.api'
import { AuthForm } from '../components/AuthForm'

export const LoginPage = () => {
  usePageTitle('Log in')
  const [login] = useLazyQuery(LOGIN_USER, { fetchPolicy: 'network-only' })
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ email: '', password: '' })

  const submit = async () => {
    setLoading(true)
    const { data, error } = await login({ variables: form })
    if (data) {
      saveSession(data.login)
      openHome(data.login)
      return
    }
    notify.error(error ?? 'Could not log in. Please try again.')
    setLoading(false)
  }

  return (
    <AuthForm title="Log in" action="Log in" loading={loading} onSubmit={submit} other={{ question: 'New here?', label: 'Create an account', path: '/register' }}>
      <Field label="Email" id="email">
        <Input id="email" required type="email" autoComplete="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
      </Field>
      <Field label="Password" id="password">
        <Input id="password" required type="password" autoComplete="current-password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
      </Field>
    </AuthForm>
  )
}
