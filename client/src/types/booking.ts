import type { Hotel, Room } from './hotel'
import type { People } from './search'
import type { User } from './user'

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
