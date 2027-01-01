import type { ReactNode } from 'react'
import { cn, Heading, RoomNumber, Text } from '../../components/ui'
import type { PayableBooking, Room, User } from '../../types'
import { getAge } from '../../utils/format'
import { getTotals } from '../../utils/payment'

export interface StepProps {
  user: User
  room: Room
  booking: PayableBooking
}

/** Two columns with a border, stacked on phones. */
export const Columns = ({ left, right, className }: { left: ReactNode; right: ReactNode; className?: string }) => (
  <div className={cn('mx-auto mt-20 mb-2.5 flex max-w-[1200px] border border-line max-[576px]:flex-col', className)}>
    <div className="m-4 basis-3/5 border-r border-line max-[576px]:border-r-0">{left}</div>
    <div className="m-4 basis-2/5">{right}</div>
  </div>
)

export const Actions = ({ children }: { children: ReactNode }) => (
  <div className="mx-auto mt-2.5 mb-2.5 flex max-w-[1200px] justify-between">{children}</div>
)

export const CustomerDetails = ({ user, booking }: Pick<StepProps, 'user' | 'booking'>) => (
  <>
    <Heading>Customer Info</Heading>
    <Text>Name: <span>{user.name}</span></Text>
    <Text>Email: <span>{user.email}</span></Text>
    <Text>Age: <span>{getAge(user.dob)}</span></Text>
    <Text>Total: <span>{booking.people.adults + booking.people.children} Persons</span></Text>
  </>
)

export const BookingDetails = ({ room, booking }: Pick<StepProps, 'room' | 'booking'>) => (
  <>
    <Heading>Booking Info</Heading>
    <Text>Hotel: <span>{room.hotel.name}</span></Text>
    <Text>Room: <span>{room.name}</span></Text>
    <Text>Room Number(s): {booking.roomNumbers.map(n => <RoomNumber key={n}>{n}</RoomNumber>)}</Text>
    <Text>Price (Each room): <span>Rs. {room.price}</span></Text>
    <Text>Total Cost: <span>Rs. {getTotals(booking).rooms}</span></Text>
  </>
)

export const PaymentDetails = ({ booking }: Pick<StepProps, 'booking'>) => {
  const totals = getTotals(booking)
  return (
    <>
      <Heading>Payment Info</Heading>
      <Text>Room(s) Cost: <span>Rs. {totals.rooms}</span></Text>
      <Text>Tax: <span>Rs. {totals.tax}</span></Text>
      <Text>Total Cost: <span>Rs. {totals.total}</span></Text>
    </>
  )
}
