import { useMutation } from '@apollo/client'
import { ImagePlus } from 'lucide-react'
import { useState, type ChangeEvent, type FormEvent } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { ImageUpload, KeyRack, RackLegend } from '@/components'
import { Button, Field, Input, Loader, Modal, TextArea } from '@/components/ui'
import { notify } from '@/lib'
import type { Hotel, Room, RoomImage } from '@/types'
import { GET_HOTEL } from '../api/hotel.api'
import { ADD_ROOM, UPDATE_ROOM } from '../api/room.api'
import { deleteRoomImages, uploadRoomImages } from '../utils/images'

interface Props {
  hotel: Hotel
  /** The room to edit. Leave out to add a new one. */
  room?: Room
  onClose: () => void
}

interface NewImage {
  key: string
  file?: File
}

// Apollo adds __typename to everything it returns, and the server does not accept it back.
const toInput = ({ url, uuid }: RoomImage): RoomImage => ({ url, uuid })

export const RoomModal = ({ hotel, room, onClose }: Props) => {
  const refetch = { refetchQueries: [GET_HOTEL], awaitRefetchQueries: true }
  const [addRoom] = useMutation(ADD_ROOM, refetch)
  const [updateRoom] = useMutation(UPDATE_ROOM, refetch)
  const [loading, setLoading] = useState(false)
  const [newImages, setNewImages] = useState<NewImage[]>([])
  const [deleted, setDeleted] = useState<string[]>([])
  const [roomNumbers, setRoomNumbers] = useState(room?.roomNumbers ?? [])
  const [form, setForm] = useState({
    name: room?.name ?? '',
    description: room?.description ?? '',
    occupancy: room ? String(room.occupancy) : '',
    others: room?.others.join(', ') ?? '',
    price: room ? String(room.price) : ''
  })

  const title = room ? 'Edit room' : 'Add a room'
  const details = {
    name: form.name,
    description: form.description,
    occupancy: Number(form.occupancy),
    others: form.others.split(',').map(text => text.trim()).filter(Boolean),
    price: Number(form.price),
    roomNumbers
  }
  const files = newImages.flatMap(image => image.file ?? [])
  const isDeleted = (image: RoomImage) => image.uuid !== null && deleted.includes(image.uuid)

  const saveChanges = async (current: Room) => {
    const kept = current.images.filter(image => !isDeleted(image))
    const added = await uploadRoomImages(files, current.id)
    await updateRoom({ variables: { ...details, id: current.id, images: [...kept, ...added].map(toInput) } })
    notify.success('Room saved')
    // Last, so a failed save never leaves the room pointing at a deleted image.
    await deleteRoomImages(current.images.filter(isDeleted), current.id).catch(() => undefined)
  }

  const addNew = async () => {
    const { data } = await addRoom({ variables: { ...details, hotel: hotel.id, images: [] } })
    if (!data) throw new Error('The room could not be added.')
    notify.success('Room added')

    // The image paths need the new room's ID. The room stays saved if only the images fail.
    if (files.length > 0) {
      const { id } = data.addRoom
      try {
        await updateRoom({ variables: { ...details, id, images: await uploadRoomImages(files, id) } })
      } catch {
        notify.warning('The photos could not be uploaded. You can add them by editing the room.')
      }
    }
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (roomNumbers.length === 0) {
      notify.warning('Give this room at least one key.')
      return
    }
    setLoading(true)
    try {
      await (room ? saveChanges(room) : addNew())
      onClose()
    } catch (err) {
      notify.error(err)
      setLoading(false)
    }
  }

  const toggle = <T,>(list: T[], item: T): T[] => (list.includes(item) ? list.filter(i => i !== item) : [...list, item])

  const field = (name: keyof typeof form) => ({
    id: `room-${name}`,
    value: form[name],
    required: true,
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [name]: e.target.value })
  })

  return (
    <Modal title={title} onClose={loading ? undefined : onClose}>
      {loading ? <Loader /> : (
        <form onSubmit={submit} className="space-y-5">
          <Field label="Room name" id="room-name" hint="The type of room, like Standard Room or Family Suite."><Input {...field('name')} /></Field>
          <Field label="Description" id="room-description"><TextArea {...field('description')} /></Field>
          <div className="grid grid-cols-2 gap-5">
            <Field label="Sleeps" id="room-occupancy"><Input type="number" min="1" {...field('occupancy')} /></Field>
            <Field label="Price in rupees" id="room-price"><Input type="number" min="1" {...field('price')} /></Field>
          </div>
          <Field label="Features" id="room-others" hint="Separate them with commas, like Wi-Fi, AC, Breakfast."><Input {...field('others')} /></Field>
          <div>
            <p className="mb-3 text-sm font-semibold">Keys for this room</p>
            <KeyRack
              label="Room numbers of the hotel"
              onPick={number => setRoomNumbers(toggle(roomNumbers, number))}
              keys={Array.from({ length: hotel.totalRooms }, (_, i) => i + 1).map(number => (
                roomNumbers.includes(number) ? { number, state: 'picked', note: 'this room' }
                  : hotel.roomsMap[number] && !room?.roomNumbers.includes(number) ? { number, state: 'taken', note: `used by ${hotel.roomsMap[number]}` }
                    : { number, state: 'free', note: 'not used yet' }
              ))}
            />
            <RackLegend items={[['picked', 'This room'], ['free', 'Not used yet'], ['taken', 'Used by another room']]} />
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold">Photos</p>
            <div className="grid grid-cols-2 gap-3">
              {room?.images.map(image => (
                <ImageUpload
                  key={image.uuid}
                  imageUrl={image.url}
                  className="h-36"
                  markedForDelete={isDeleted(image)}
                  onToggleDelete={() => { if (image.uuid) setDeleted(toggle(deleted, image.uuid)) }}
                />
              ))}
              {newImages.map(({ key }) => (
                <ImageUpload
                  key={key}
                  className="h-36"
                  onSelect={file => setNewImages(images => images.map(image => (image.key === key ? { key, file } : image)))}
                />
              ))}
            </div>
            <Button variant="secondary" className="mt-3" onClick={() => setNewImages([...newImages, { key: uuidv4() }])}>
              <ImagePlus size={18} />Add a photo
            </Button>
          </div>
          <div className="flex justify-end gap-3 border-t border-line pt-5">
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button type="submit">{room ? 'Save changes' : 'Add room'}</Button>
          </div>
        </form>
      )}
    </Modal>
  )
}
