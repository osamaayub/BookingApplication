import { useMutation } from '@apollo/client'
import { useState } from 'react'
import { DateField } from '@/components'
import { usePageTitle } from '@/components/layout'
import { Field, Input } from '@/components/ui'
import { REGISTER_USER } from '../api/auth.api'
import { AuthForm } from '../components/AuthForm'
import { PasswordField } from '../components/PasswordField'
import { useNextPage } from '../utils/useNextPage'

export const RegisterPage = () => {
  usePageTitle('Create an account')
  const { isBooking, signIn } = useNextPage()
  const [createUser] = useMutation(REGISTER_USER)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dob, setDob] = useState<Date | null>(null)
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '' })

  const submit = async () => {
    if (!dob) {
      setError('Choose your date of birth.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const { data } = await createUser({ variables: { ...form, dob: dob.toISOString() } })
      if (!data) throw new Error('Could not create the account. Please try again.')
      signIn(data.createUser)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
      setLoading(false)
    }
  }

  return (
    <AuthForm
      title="Create an account"
      intro={isBooking ? 'Create an account to finish your booking. Your rooms and dates are kept.' : 'Book rooms, and see or cancel your bookings in one place.'}
      action="Create account"
      values={[form.name, form.username, form.email, dob, form.password]}
      loading={loading}
      error={error}
      onSubmit={submit}
      other={{ question: 'Already have an account?', label: 'Log in', path: '/login' }}
    >
      <Field label="Full name" id="name">
        <Input id="name" required autoComplete="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Username" id="username">
          <Input id="username" required autoComplete="username" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} />
        </Field>
        <Field label="Date of birth" id="dob">
          <DateField id="dob" value={dob} onChange={setDob} maxDate={new Date()} pickYear />
        </Field>
      </div>
      <Field label="Email" id="email">
        <Input id="email" required type="email" autoComplete="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
      </Field>
      <PasswordField isNew value={form.password} onChange={password => setForm({ ...form, password })} />
    </AuthForm>
  )
}
