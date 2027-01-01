import { useState } from 'react'
import { SearchField } from '@/components'
import { Muted, SubTitle, SectionTitle } from '@/components/ui'
import type { Booking } from '@/types'
import { BookingModal } from './BookingModal'
import { BookingRow } from './BookingRow'
import { CancelBooking } from './CancelBooking'

interface Props {
  bookings: Booking[]
  forManager?: boolean
}

const time = (date: string): number => new Date(date).getTime()

/** Current and coming bookings with the next one first, then the past ones. */
export const BookingsList = ({ bookings, forManager }: Props) => {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<{ booking: Booking; cancel: boolean } | null>(null)

  const today = new Date().setHours(0, 0, 0, 0)
  const found = bookings
    .filter(({ hotel, bookedBy }) => (forManager ? bookedBy.name : hotel.name).toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => time(a.from) - time(b.from))
  const sections = [
    { title: 'Coming up', list: found.filter(b => time(b.to) >= today), none: 'Nothing coming up.' },
    { title: 'Past', list: found.filter(b => time(b.to) < today).reverse(), none: null }
  ]

  return (
    <>
      {open && (open.cancel
        ? <CancelBooking booking={open.booking} onClose={() => setOpen(null)} />
        : <BookingModal booking={open.booking} forManager={forManager} onClose={() => setOpen(null)} />)}
      {bookings.length > 3 && <SearchField query={query} setQuery={setQuery} label={forManager ? 'Find a guest' : 'Find a hotel'} />}
      {sections.filter(({ list, none }) => list.length > 0 || none).map(({ title, list, none }) => (
        <section key={title} className="mt-8">
          {forManager ? <SubTitle className="mb-4">{title}</SubTitle> : <SectionTitle className="mb-4">{title}</SectionTitle>}
          {list.length === 0 && <Muted>{query ? 'No booking matches your search.' : none}</Muted>}
          <ul>
            {list.map(booking => (
              <BookingRow
                key={booking.id}
                booking={booking}
                forManager={forManager}
                onDetails={() => setOpen({ booking, cancel: false })}
                onCancel={time(booking.from) > today ? () => setOpen({ booking, cancel: true }) : undefined}
              />
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
