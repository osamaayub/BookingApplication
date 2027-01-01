import { useMutation } from '@apollo/client'
import { useState } from 'react'
import DateField from '../../components/DateField'
import HotelModal from '../../components/Modals/HotelModal'
import { Button, Heading, Input, Label, PageContainer, Text } from '../../components/ui'
import { UPDATE_USER } from '../../graphql/mutations/userMutations'
import { usePageName } from '../../utils/Context'
import { getEasyDate } from '../../utils/format'
import { notify } from '../../utils/notify'
import { requireSession, updateSession } from '../../utils/session'

const Profile = () => {
  usePageName('Profile')
  const user = requireSession()
  const [addingHotel, setAddingHotel] = useState(false)
  const [form, setForm] = useState({ name: user.name, email: user.email, dob: user.dob })
  const [updateProfile, { loading }] = useMutation(UPDATE_USER)

  const changed = form.name !== user.name || form.email !== user.email || form.dob !== user.dob

  const save = async () => {
    try {
      const { data } = await updateProfile({ variables: { id: user.id, ...form } })
      if (data) updateSession(data.updateProfile)
      notify.success('User details updated.')
    } catch (err) {
      notify.error(err)
      setForm({ name: user.name, email: user.email, dob: user.dob })
    }
  }

  return (
    <PageContainer className="mx-auto max-w-[800px]">
      {addingHotel && <HotelModal onClose={() => setAddingHotel(false)} />}
      <Heading className="relative w-fit">
        Hello {user.name}
        {user.isManager && (
          <span title="Manager" className="absolute -top-5 -right-[30px] flex h-[30px] w-[30px] items-center justify-center rounded-full bg-[#4158ff] text-xs text-white">M</span>
        )}
      </Heading>
      <Text className="mb-2">Joined on {getEasyDate(user.joined)}</Text>
      <Text>Type: {user.isManager ? 'Hotel Manager' : user.isAdmin ? 'Admin' : 'User'}</Text>
      {!user.isManager && (
        <Button className="my-4 rounded-sm" onClick={() => setAddingHotel(true)}>Add My Hotel</Button>
      )}
      <div className="mb-8 grid grid-cols-2 gap-x-4 gap-y-8">
        <div>
          <Label htmlFor="name" className="font-normal">Name</Label>
          <Input id="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <Label htmlFor="username" className="font-normal">Username</Label>
          <Input id="username" value={user.username} readOnly />
        </div>
        <div>
          <Label htmlFor="email" className="font-normal">E-Mail</Label>
          <Input id="email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
        </div>
        <div>
          <Label className="font-normal">DOB</Label>
          <DateField label="Date of birth" value={new Date(form.dob)} onChange={date => setForm({ ...form, dob: date.toISOString() })} pickYear />
        </div>
      </div>
      {changed && <Button className="ml-auto" disabled={loading} onClick={save}>Update & Save</Button>}
    </PageContainer>
  )
}

export default Profile
