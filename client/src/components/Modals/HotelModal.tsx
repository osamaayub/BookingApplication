import { useMutation } from '@apollo/client'
import { useState, type FormEvent } from 'react'
import { ADD_HOTEL, UPDATE_HOTEL } from '../../graphql/mutations/hotelMutations'
import { MAKE_MANAGER } from '../../graphql/mutations/userMutations'
import { GET_HOTEL } from '../../graphql/queries/hotelQueries'
import type { Hotel } from '../../types'
import { hotelImagePath, uploadImage } from '../../utils/images'
import { notify } from '../../utils/notify'
import { requireSession, updateSession } from '../../utils/session'
import ImageUpload from '../ImageUpload/ImageUpload'
import { Button, Input, Loader, Modal, TextArea } from '../ui'

interface Props {
  /** The hotel to edit. Leave out to add a new one. */
  hotel?: Hotel
  onClose: () => void
}

const HotelModal = ({ hotel, onClose }: Props) => {
  const user = requireSession()
  const [loading, setLoading] = useState(false)
  const [image, setImage] = useState<File | null>(null)
  const [form, setForm] = useState({
    name: hotel?.name ?? '',
    description: hotel?.description ?? '',
    location: hotel?.location ?? '',
    totalRooms: hotel ? String(hotel.totalRooms) : ''
  })

  const [makeManager] = useMutation(MAKE_MANAGER)
  const [addHotel] = useMutation(ADD_HOTEL)
  const [updateHotel] = useMutation(UPDATE_HOTEL, { refetchQueries: [GET_HOTEL], awaitRefetchQueries: true })

  const title = hotel ? 'Update Hotel Details' : 'Add Hotel'
  const details = { ...form, totalRooms: Number(form.totalRooms) }

  const saveChanges = async (current: Hotel) => {
    const url = image ? await uploadImage(image, hotelImagePath(current.id)) : current.image
    await updateHotel({ variables: { ...details, id: current.id, image: url, ratings: current.ratings } })
    notify.success('Updated hotel.')
  }

  const addNew = async () => {
    const { data } = await addHotel({ variables: { ...details, manager: user.id, image: null } })
    if (!data) throw new Error('The hotel could not be added.')
    const manager = await makeManager({ variables: { id: user.id } })
    if (manager.data) updateSession(manager.data.makeManager)
    notify.success('Hotel added.')

    // The image path needs the new hotel's ID. The hotel stays saved if only the image fails.
    if (image) {
      const { id } = data.addHotel
      try {
        const url = await uploadImage(image, hotelImagePath(id))
        await updateHotel({ variables: { ...details, id, image: url, ratings: null } })
      } catch {
        notify.warning('The image could not be uploaded. You can add it from the dashboard.')
      }
    }
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const assigned = Object.keys(hotel?.roomsMap ?? {}).length
    if (assigned > details.totalRooms) {
      notify.warning(`You have already assigned ${assigned} rooms. Unassign those rooms to decrease room numbers.`)
      return
    }
    setLoading(true)
    try {
      await (hotel ? saveChanges(hotel) : addNew())
      onClose()
    } catch (err) {
      notify.error(err)
      setLoading(false)
    }
  }

  return (
    <Modal title={title} onClose={loading ? undefined : onClose}>
      {loading ? <Loader /> : (
        <>
          <ImageUpload imageUrl={hotel?.image} onSelect={setImage} />
          <form onSubmit={submit} className="space-y-4">
            <Input required placeholder="Hotel name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <TextArea required placeholder="Hotel description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            <Input required placeholder="Location" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />
            <Input required type="number" min="1" placeholder="Total Rooms" value={form.totalRooms} onChange={e => setForm({ ...form, totalRooms: e.target.value })} />
            <Button type="submit" className="mt-10 ml-auto">{title}</Button>
          </form>
        </>
      )}
    </Modal>
  )
}

export default HotelModal
