import { useMutation } from '@apollo/client'
import { useState } from 'react'
import { DateField } from '@/components'
import { usePageTitle } from '@/components/layout'
import { Field, Input } from '@/components/ui'
import { notify, openHome, saveSession } from '@/lib'
import { REGISTER_USER } from '../api/auth.api'
import { AuthForm } from '../components/AuthForm'

export const RegisterPage = () => {
  usePageTitle('Create an account')
  const [createUser] = useMutation(REGISTER_USER)
  const [loading, setLoading] = useState(false)
  const [dob, setDob] = useState<Date | null>(null)
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '' })

  const submit = async () => {
    if (!dob) return
    setLoading(true)
    try {
      const { data } = await createUser({ variables: { ...form, dob: dob.toISOString() } })
      if (!data) throw new Error('Could not register. Please try again.')
      saveSession(data.createUser)
      openHome(data.createUser)
    } catch (err) {
      notify.error(err)
      setLoading(false)
    }
  }

  return (
    <AuthForm title="Create an account" action="Create account" loading={loading} onSubmit={submit} other={{ question: 'Already have an account?', label: 'Log in', path: '/login' }}>
      <Field label="Full name" id="name">
        <Input id="name" required autoComplete="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
      </Field>
      <Field label="Username" id="username">
        <Input id="username" required autoComplete="username" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} />
      </Field>
      <Field label="Email" id="email">
        <Input id="email" required type="email" autoComplete="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
      </Field>
      <Field label="Date of birth" id="dob">
        <DateField id="dob" value={dob} onChange={setDob} maxDate={new Date()} pickYear />
      </Field>
      <Field label="Password" id="password">
        <Input id="password" required type="password" autoComplete="new-password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
      </Field>
    </AuthForm>
  )
}
