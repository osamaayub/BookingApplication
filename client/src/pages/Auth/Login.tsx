import { useLazyQuery } from '@apollo/client'
import { useState } from 'react'
import { Input } from '../../components/ui'
import { LOGIN_USER } from '../../graphql/queries/userQueries'
import { usePageName } from '../../utils/Context'
import { notify } from '../../utils/notify'
import { openHome, saveSession } from '../../utils/session'
import AuthForm from './AuthForm'

const Login = () => {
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

export default Login
