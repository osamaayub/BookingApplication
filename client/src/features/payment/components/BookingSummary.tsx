import type { ReactNode } from 'react'
import { KeyTags } from '@/components'
import { Details, Muted, SectionTitle } from '@/components/ui'
import type { PayableBooking, Room, User } from '@/types'
import { countDays, formatMoney, formatStay, plural } from '@/utils'
import { getTotals } from '../utils/totals'

export interface StepProps {
  user: User
  room: Room
  booking: PayableBooking
}

interface Props extends Pick<StepProps, 'room' | 'booking'> {
  /** What to do next, below the total. */
  children?: ReactNode
}

/** The stay and what it costs, next to every step. */
export const BookingSummary = ({ room, booking, children }: Props) => {
  const totals = getTotals(booking)
  const count = booking.roomNumbers.length

  return (
    <aside className="rounded-lg border border-line p-6">
      <SectionTitle>{room.hotel.name}</SectionTitle>
      <Muted>{room.name}, {room.hotel.location}</Muted>
      <div className="my-5"><KeyTags numbers={booking.roomNumbers} /></div>
      <p className="font-semibold">{formatStay(booking.from, booking.to)}</p>
      <Muted>{plural(countDays(booking.from, booking.to), 'day')}, {plural(booking.people.adults + booking.people.children, 'guest')}</Muted>
      <dl className="mt-5 space-y-2 border-t border-line pt-5 text-[15px]">
        <div className="flex justify-between"><dt className="text-muted">{plural(count, 'room')}{count > 1 && ` × ${formatMoney(room.price)}`}</dt><dd className="tabular-nums">{formatMoney(totals.rooms)}</dd></div>
        <div className="flex justify-between"><dt className="text-muted">Tax</dt><dd className="tabular-nums">{formatMoney(totals.tax)}</dd></div>
        <div className="flex justify-between pt-2 text-lg font-bold"><dt>Total</dt><dd className="tabular-nums">{formatMoney(totals.total)}</dd></div>
      </dl>
      {children && <div className="mt-6 space-y-3">{children}</div>}
    </aside>
  )
}

/** The guest's details beside the summary. The summary comes last on phones. */
export const Columns = ({ left, right }: { left: ReactNode; right: ReactNode }) => (
  <div className="mt-10 grid grid-cols-[1fr_380px] gap-14 max-lg:gap-8 max-md:grid-cols-1">
    <div>{left}</div>
    {right}
  </div>
)

export const GuestDetails = ({ user, booking }: Pick<StepProps, 'user' | 'booking'>) => {
  const { adults, children } = booking.people
  return (
    <Details
      rows={[
        ['Name', user.name],
        ['Email', user.email],
        ['Guests', `${plural(adults, 'adult')}${children > 0 ? `, ${plural(children, 'child', 'children')}` : ''}`]
      ]}
    />
  )
}
