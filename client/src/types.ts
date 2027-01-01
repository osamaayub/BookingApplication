import type { ReactNode } from 'react'

export interface User {
  id: string
  name: string
  username: string
  email: string
  dob: string
  accessToken: string
  refreshToken: string
  accessTokenExp: string
  refreshTokenExp: string
  isAdmin: boolean
  isManager: boolean
  isBlocked: boolean
  joined: string
}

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

export interface People {
  children: number
  adults: number
}

/** What the guest searched for. Passed between pages in the router state. */
export interface SearchParams {
  from: string
  to: string
  people: People
  location?: string
}

/** A booking being made. Its amount only covers the rooms; tax is added when it is saved. */
export interface BookingDraft {
  id?: undefined
  from: string
  to: string
  roomNumbers: number[]
  bookedBy: string
  paid: boolean
  amount: number
  people: People
  room: string
  hotel: string
}

/** A booking from the server. Its amount includes tax. */
export interface Booking {
  id: string
  from: string
  to: string
  days: number
  paid: boolean
  amount: number
  bookedOn: string
  people: People
  roomNumbers: number[]
  numOfPeople: number
  location: string
  bookedBy: Pick<User, 'id' | 'name' | 'email' | 'username'>
  hotel: Pick<Hotel, 'id' | 'name' | 'location'>
  room: Pick<Room, 'id' | 'name' | 'price' | 'others'>
}

/** The fields the payment steps need, from a draft or a saved booking. */
export type PayableBooking = BookingDraft | Booking | (Omit<BookingDraft, 'id'> & { id: string })

export interface ChildrenProps {
  children?: ReactNode
}
