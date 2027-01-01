import { KeyTags } from '@/components'
import { Button, ButtonLink, Muted, Status, SubTitle } from '@/components/ui'
import type { Booking } from '@/types'
import { formatMoney, formatStay, plural } from '@/utils'

interface Props {
  booking: Booking
  /** Managers see who booked, and guests see where. */
  forManager?: boolean
  onDetails: () => void
  onCancel?: () => void
}

export const BookingRow = ({ booking, forManager, onDetails, onCancel }: Props) => (
  <li className="grid grid-cols-[1fr_auto] gap-x-8 gap-y-4 border-t border-line py-6">
    <div className="min-w-0">
      <p className="font-semibold">{formatStay(booking.from, booking.to)} <span className="font-normal text-muted">({plural(booking.days, 'day')})</span></p>
      <SubTitle className="mt-1">{forManager ? booking.bookedBy.name : booking.hotel.name}</SubTitle>
      <Muted>{booking.room.name}{!forManager && `, ${booking.hotel.location}`}, {plural(booking.numOfPeople, 'guest')}</Muted>
      <p className="mt-2.5 flex items-center gap-2.5 text-[15px]">
        <span className="font-semibold">{formatMoney(booking.amount)}</span>
        <Status good={booking.paid}>{booking.paid ? 'Paid' : 'Not paid yet'}</Status>
      </p>
    </div>
    <div className="justify-self-end"><KeyTags numbers={booking.roomNumbers} /></div>
    <div className="col-span-2 -mx-2 flex flex-wrap items-center gap-2 sm:-mt-12 sm:justify-self-end">
      {onCancel && <Button variant="plain" onClick={onCancel}>Cancel</Button>}
      <Button variant="plain" onClick={onDetails}>Details</Button>
      {!booking.paid && !forManager && (
        <ButtonLink to={`/payment/${booking.hotel.id}/${booking.room.id}/2`} state={booking} className="mr-2 max-sm:mr-0">Pay now</ButtonLink>
      )}
    </div>
  </li>
)
