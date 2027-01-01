import type { User } from './user'

export interface RoomImage {
  url: string | null
  uuid: string | null
}

export interface Room {
  id: string
  name: string
  description: string
  images: RoomImage[]
  others: string[]
  occupancy: number
  price: number
  addedOn: string
  ratings: number | null
  roomNumbers: number[]
  hotel: Pick<Hotel, 'id' | 'name' | 'location'>
}

export interface Hotel {
  id: string
  name: string
  description: string
  image: string | null
  location: string
  ratings: number | null
  totalRooms: number
  /** Room number to the name of the room type that uses it. */
  roomsMap: Record<string, string>
  addedOn: string
  manager: Pick<User, 'name' | 'email' | 'username' | 'dob'>
  rooms: Room[]
}
