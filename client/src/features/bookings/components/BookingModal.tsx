import { KeyTags } from '@/components'
import { ButtonLink, Details, Modal, Status } from '@/components/ui'
import type { Booking } from '@/types'
import { formatDate, formatMoney, formatStay, plural } from '@/utils'

interface Props {
  booking: Booking
  forManager?: boolean
  onClose: () => void
}

export const BookingModal = ({ booking, forManager, onClose }: Props) => {
  const { adults, children } = booking.people

  return (
    <Modal title={booking.hotel.name} onClose={onClose}>
      <KeyTags numbers={booking.roomNumbers} />
      <div className="mt-6">
        <Details
          rows={[
            ['Stay', `${formatStay(booking.from, booking.to)}, ${plural(booking.days, 'day')}`],
            ['Room', booking.room.name],
            ['City', booking.location],
            ['Guests', `${plural(adults, 'adult')}${children > 0 ? `, ${plural(children, 'child', 'children')}` : ''}`],
            ['Booked by', forManager ? `${booking.bookedBy.name}, ${booking.bookedBy.email}` : booking.bookedBy.name],
            ['Booked on', formatDate(booking.bookedOn)],
            ['Total', formatMoney(booking.amount)],
            ['Payment', <Status good={booking.paid}>{booking.paid ? 'Paid' : 'Not paid yet'}</Status>]
          ]}
        />
      </div>
      {!forManager && (
        <div className="mt-7 flex flex-wrap justify-end gap-3">
          <ButtonLink to={`/hotel/${booking.hotel.id}`} variant="secondary">See hotel</ButtonLink>
          {!booking.paid && <ButtonLink to={`/payment/${booking.hotel.id}/${booking.room.id}/2`} state={booking}>Pay now</ButtonLink>}
        </div>
      )}
    </Modal>
  )
}
