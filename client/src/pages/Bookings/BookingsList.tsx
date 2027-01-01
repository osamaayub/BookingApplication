import { useState } from 'react'
import BookingModal from '../../components/Modals/BookingModal'
import SearchBar from '../../components/SearchBar/SearchBar'
import { Heading, Text } from '../../components/ui'
import type { Booking } from '../../types'
import BookingCard from './BookingCard'

const BookingsList = ({ bookings }: { bookings: Booking[] }) => {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<Booking | null>(null)

  const today = new Date().setHours(0, 0, 0, 0)
  const found = bookings.filter(b => b.hotel.name.toLowerCase().includes(query.toLowerCase()))
  const sections = [
    { title: 'Upcoming Bookings', isOld: false, list: found.filter(b => new Date(b.from).getTime() > today) },
    { title: 'Old Bookings', isOld: true, list: found.filter(b => new Date(b.from).getTime() <= today) }
  ]

  return (
    <div className="mt-5">
      {open && <BookingModal booking={open} onClose={() => setOpen(null)} />}
      <SearchBar query={query} setQuery={setQuery} placeholder="Search bookings by hotel names..." />
      {sections.map(({ title, isOld, list }) => (
        <section key={title}>
          <Heading className="my-[26px] text-xl">{title}</Heading>
          <div className="mb-5 grid grid-cols-[repeat(auto-fill,minmax(min(350px,100%),1fr))] gap-4">
            {list.map(booking => <BookingCard key={booking.id} booking={booking} isOld={isOld} onOpen={() => setOpen(booking)} />)}
          </div>
          {list.length === 0 && <Text className="mt-5 text-center">No Bookings</Text>}
        </section>
      ))}
    </div>
  )
}

export default BookingsList
