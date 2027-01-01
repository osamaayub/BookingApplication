import { useLazyQuery } from '@apollo/client'
import { useState } from 'react'
import { usePageName } from '@/components/layout'
import { Input } from '@/components/ui'
import { notify, openHome, saveSession } from '@/lib'
import { LOGIN_USER } from '../api/auth.api'
import { AuthForm } from '../components/AuthForm'

export const LoginPage = () => {
  usePageName('Login')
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
    <AuthForm title="Log In" loading={loading} onSubmit={submit} other={{ label: 'Register', path: '/register' }}>
      <Input required type="email" autoComplete="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
      <Input required type="password" autoComplete="current-password" placeholder="Password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
    </AuthForm>
  )
}
