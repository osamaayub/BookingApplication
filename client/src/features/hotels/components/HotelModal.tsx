import { useMutation } from '@apollo/client'
import { useState, type ChangeEvent, type FormEvent } from 'react'
import { ImageUpload } from '@/components'
import { Button, Field, Input, Loader, Modal, TextArea } from '@/components/ui'
import { notify, requireSession, updateSession } from '@/lib'
import type { Hotel } from '@/types'
import { ADD_HOTEL, GET_HOTEL, MAKE_MANAGER, UPDATE_HOTEL } from '../api/hotel.api'
import { hotelImagePath, uploadImage } from '../utils/images'

interface Props {
  /** The hotel to edit. Leave out to add a new one. */
  hotel?: Hotel
  onClose: () => void
}

export const HotelModal = ({ hotel, onClose }: Props) => {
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

  const title = hotel ? 'Edit hotel' : 'Add your hotel'
  const details = { ...form, totalRooms: Number(form.totalRooms) }

  const saveChanges = async (current: Hotel) => {
    const url = image ? await uploadImage(image, hotelImagePath(current.id)) : current.image
    await updateHotel({ variables: { ...details, id: current.id, image: url, ratings: current.ratings } })
    notify.success('Hotel saved')
  }

  const addNew = async () => {
    const { data } = await addHotel({ variables: { ...details, manager: user.id, image: null } })
    if (!data) throw new Error('The hotel could not be added.')
    const manager = await makeManager({ variables: { id: user.id } })
    if (manager.data) updateSession(manager.data.makeManager)
    notify.success('Hotel added')

    // The image path needs the new hotel's ID. The hotel stays saved if only the image fails.
    if (image) {
      const { id } = data.addHotel
      try {
        const url = await uploadImage(image, hotelImagePath(id))
        await updateHotel({ variables: { ...details, id, image: url, ratings: null } })
      } catch {
        notify.warning('The photo could not be uploaded. You can add it by editing the hotel.')
      }
    }
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const assigned = Object.keys(hotel?.roomsMap ?? {}).length
    if (assigned > details.totalRooms) {
      notify.warning(`${assigned} room numbers are in use, so the hotel needs at least ${assigned} rooms.`)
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

  const field = (name: keyof typeof form) => ({
    id: `hotel-${name}`,
    value: form[name],
    required: true,
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [name]: e.target.value })
  })

  return (
    <Modal title={title} onClose={loading ? undefined : onClose}>
      {loading ? <Loader /> : (
        <form onSubmit={submit} className="space-y-5">
          <ImageUpload imageUrl={hotel?.image} onSelect={setImage} />
          <Field label="Hotel name" id="hotel-name"><Input {...field('name')} /></Field>
          <Field label="Description" id="hotel-description" hint="What makes it a good place to stay?"><TextArea {...field('description')} /></Field>
          <div className="grid grid-cols-2 gap-5 max-sm:grid-cols-1">
            <Field label="City" id="hotel-location" hint="Guests search by city."><Input {...field('location')} /></Field>
            <Field label="Number of rooms" id="hotel-totalRooms" hint="Each room gets a number you can hand out."><Input type="number" min="1" {...field('totalRooms')} /></Field>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button type="submit">{hotel ? 'Save changes' : 'Add hotel'}</Button>
          </div>
        </form>
      )}
    </Modal>
  )
}
