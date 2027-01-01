import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import { v4 as uuidv4 } from 'uuid'
import type { RoomImage } from '../types'
import { storage } from './Firebase'

const roomImagePath = (roomId: string, uuid: string) => `images/rooms/${roomId}/roomImage-${uuid}`

export const hotelImagePath = (hotelId: string) => `images/hotels/${hotelId}/hotelImage`

export const uploadImage = async (file: File, path: string): Promise<string> => {
  const target = ref(storage, path)
  await uploadBytes(target, file)
  return getDownloadURL(target)
}

export const uploadRoomImages = (files: File[], roomId: string): Promise<RoomImage[]> =>
  Promise.all(files.map(async file => {
    const uuid = uuidv4()
    return { uuid, url: await uploadImage(file, roomImagePath(roomId, uuid)) }
  }))

export const deleteRoomImages = async (images: RoomImage[], roomId: string): Promise<void> => {
  await Promise.all(images.map(async ({ uuid }) => {
    if (uuid) await deleteObject(ref(storage, roomImagePath(roomId, uuid)))
  }))
}
