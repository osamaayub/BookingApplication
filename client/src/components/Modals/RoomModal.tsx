import { useMutation } from '@apollo/client'
import { CirclePlus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { ADD_ROOM, UPDATE_ROOM } from '../../graphql/mutations/roomMutations'
import { GET_HOTEL } from '../../graphql/queries/hotelQueries'
import type { Hotel, Room, RoomImage } from '../../types'
import { deleteRoomImages, uploadRoomImages } from '../../utils/images'
import { notify } from '../../utils/notify'
import ImageUpload from '../ImageUpload/ImageUpload'
import { Button, cn, Input, Loader, Modal, TextArea } from '../ui'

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

const RoomModal = ({ hotel, room, onClose }: Props) => {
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

  const title = room ? 'Update Room Details' : 'Add New Room'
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
    notify.success('Room updated')
    // Last, so a failed save never leaves the room pointing at a deleted image.
    await deleteRoomImages(current.images.filter(isDeleted), current.id).catch(() => undefined)
  }

  const addNew = async () => {
    const { data } = await addRoom({ variables: { ...details, hotel: hotel.id, images: [] } })
    if (!data) throw new Error('The room could not be added.')
    notify.success('New room added')

    // The image paths need the new room's ID. The room stays saved if only the images fail.
    if (files.length > 0) {
      const { id } = data.addRoom
      try {
        await updateRoom({ variables: { ...details, id, images: await uploadRoomImages(files, id) } })
      } catch {
        notify.warning('The images could not be uploaded. You can add them by editing the room.')
      }
    }
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (roomNumbers.length === 0) {
      notify.warning('Please choose at least one room number.')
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

  return (
    <Modal title={title} onClose={loading ? undefined : onClose}>
      {loading ? <Loader /> : (
        <>
          <div className="mb-5 grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
            {room?.images.map(image => (
              <ImageUpload
                key={image.uuid}
                imageUrl={image.url}
                className="h-40"
                markedForDelete={isDeleted(image)}
                onToggleDelete={() => { if (image.uuid) setDeleted(toggle(deleted, image.uuid)) }}
              />
            ))}
            {newImages.map(({ key }) => (
              <ImageUpload
                key={key}
                className="h-40"
                onSelect={file => setNewImages(images => images.map(image => (image.key === key ? { key, file } : image)))}
              />
            ))}
            <button
              type="button"
              aria-label="Add an image"
              onClick={() => setNewImages([...newImages, { key: uuidv4() }])}
              className="flex h-40 items-center justify-center rounded bg-[#ffcdb8] text-[#9a9a9a]"
            >
              <CirclePlus size={40} />
            </button>
          </div>
          <form onSubmit={submit} className="space-y-4">
            <Input required placeholder="Room name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <TextArea required placeholder="Room description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            <Input required type="number" min="1" placeholder="Occupancy" value={form.occupancy} onChange={e => setForm({ ...form, occupancy: e.target.value })} />
            <TextArea required placeholder="Room specifications (Add using ',')" value={form.others} onChange={e => setForm({ ...form, others: e.target.value })} />
            <Input required type="number" min="1" placeholder="Price" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
            <div className="grid grid-cols-[repeat(auto-fill,minmax(40px,1fr))] justify-center gap-4">
              {Array.from({ length: hotel.totalRooms }, (_, i) => i + 1).map(number => {
                const selected = roomNumbers.includes(number)
                const taken = Boolean(hotel.roomsMap[number]) && !room?.roomNumbers.includes(number)
                return (
                  <button
                    key={number}
                    type="button"
                    aria-pressed={selected}
                    disabled={taken}
                    onClick={() => setRoomNumbers(toggle(roomNumbers, number))}
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded border border-[red]',
                      selected && 'border-[green] bg-[#8dffd0]',
                      taken && 'cursor-not-allowed bg-[#ffadad]'
                    )}
                  >
                    {number}
                  </button>
                )
              })}
            </div>
            <Button type="submit" className="mt-10 ml-auto">{title}</Button>
          </form>
        </>
      )}
    </Modal>
  )
}

export default RoomModal
