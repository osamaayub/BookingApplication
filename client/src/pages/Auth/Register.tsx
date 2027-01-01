import { useMutation } from '@apollo/client'
import { useState } from 'react'
import DateField from '../../components/DateField'
import { Input, Label } from '../../components/ui'
import { REGISTER_USER } from '../../graphql/mutations/userMutations'
import { usePageName } from '../../utils/Context'
import { notify } from '../../utils/notify'
import { openHome, saveSession } from '../../utils/session'
import AuthForm from './AuthForm'

const Register = () => {
  usePageName('Register')
  const [createUser] = useMutation(REGISTER_USER)
  const [loading, setLoading] = useState(false)
  const [dob, setDob] = useState(new Date())
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '' })

  const submit = async () => {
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
    <AuthForm title="Register" loading={loading} onSubmit={submit} other={{ label: 'Log In', path: '/login' }}>
      <Input required autoComplete="name" placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
      <Input required autoComplete="username" placeholder="Username" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} />
      <Input required type="email" autoComplete="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
      <div>
        <Label>Date of birth</Label>
        <DateField label="Date of birth" value={dob} onChange={setDob} pickYear />
      </div>
      <Input required type="password" autoComplete="new-password" placeholder="Password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
    </AuthForm>
  )
}

export default Register
