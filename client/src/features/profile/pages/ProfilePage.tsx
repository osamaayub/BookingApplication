import { useMutation } from '@apollo/client'
import { useState, type FormEvent } from 'react'
import { DateField } from '@/components'
import { usePageTitle } from '@/components/layout'
import { Button, ButtonLink, Field, Input, Muted, Page, PageTitle, SectionTitle } from '@/components/ui'
import { HotelModal } from '@/features/hotels'
import { notify, requireSession, updateSession } from '@/lib'
import { formatDate } from '@/utils'
import { UPDATE_USER } from '../api/profile.api'

export const ProfilePage = () => {
  usePageTitle('Your account')
  const user = requireSession()
  const [addingHotel, setAddingHotel] = useState(false)
  const [form, setForm] = useState({ name: user.name, email: user.email, dob: user.dob })
  const [updateProfile, { loading }] = useMutation(UPDATE_USER)

  const changed = form.name !== user.name || form.email !== user.email || form.dob !== user.dob

  const save = async (e: FormEvent) => {
    e.preventDefault()
    try {
      const { data } = await updateProfile({ variables: { id: user.id, ...form } })
      if (data) updateSession(data.updateProfile)
      notify.success('Changes saved')
    } catch (err) {
      notify.error(err)
    }
  }

  return (
    <Page className="max-w-[720px]">
      {addingHotel && <HotelModal onClose={() => setAddingHotel(false)} />}
      <PageTitle>Your account</PageTitle>
      <Muted className="mt-1">
        {user.isManager ? 'Hotel manager' : user.isAdmin ? 'Admin' : 'Guest'} since {formatDate(user.joined)}
      </Muted>

      <form onSubmit={save} className="mt-8">
        <div className="grid grid-cols-2 gap-5 max-sm:grid-cols-1">
          <Field label="Full name" id="name">
            <Input id="name" required autoComplete="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="Email" id="email">
            <Input id="email" type="email" required autoComplete="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          </Field>
          <Field label="Date of birth" id="dob">
            <DateField id="dob" value={new Date(form.dob)} onChange={date => setForm({ ...form, dob: date.toISOString() })} maxDate={new Date()} pickYear />
          </Field>
          <Field label="Username" id="username" hint="This cannot be changed.">
            <Input id="username" value={user.username} readOnly />
          </Field>
        </div>
        <Button type="submit" className="mt-6" disabled={loading || !changed}>Save changes</Button>
      </form>

      <section className="mt-14 border-t border-line pt-8">
        <SectionTitle>{user.isManager ? 'Your hotel' : 'Do you run a hotel?'}</SectionTitle>
        <Muted className="mt-1 mb-5">
          {user.isManager ? 'See today\'s keys, and change your rooms and bookings.' : 'Add it here, and guests can find and book your rooms.'}
        </Muted>
        {user.isManager
          ? <ButtonLink to="/dashboard" variant="secondary">Go to your hotel</ButtonLink>
          : <Button variant="secondary" onClick={() => setAddingHotel(true)}>Add your hotel</Button>}
      </section>
    </Page>
  )
}
