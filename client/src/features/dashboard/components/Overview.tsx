import { KeyRack, RackLegend, type RackKey } from '@/components'
import { SectionTitle } from '@/components/ui'
import type { Booking, Hotel } from '@/types'
import { formatMoney } from '@/utils'

interface Props {
  hotel: Hotel
  bookings: Booking[]
}

/** The hotel today: which keys are out, and the numbers behind it. */
export const Overview = ({ hotel, bookings }: Props) => {
  const start = new Date().setHours(0, 0, 0, 0)
  const end = new Date().setHours(23, 59, 59, 999)
  const time = (date: string) => new Date(date).getTime()

  const staying = bookings.filter(b => time(b.from) <= end && time(b.to) >= start)
  const guestOf = new Map(staying.flatMap(b => b.roomNumbers.map(n => [n, b.bookedBy.name] as const)))
  const sum = (list: Booking[]) => list.reduce((total, b) => total + b.amount, 0)

  const keys = Array.from({ length: hotel.totalRooms }, (_, i) => i + 1).map((number): RackKey => {
    const guest = guestOf.get(number)
    if (guest) return { number, state: 'picked', note: `${guest} is staying` }
    return hotel.roomsMap[number] ? { number, state: 'free', note: 'free today' } : { number, state: 'unused', note: 'not set up' }
  })

  const numbers: [string, string | number][] = [
    ['Arriving today', bookings.filter(b => time(b.from) >= start && time(b.from) <= end).length],
    ['Coming bookings', bookings.filter(b => time(b.from) > end).length],
    ['Paid so far', formatMoney(sum(bookings.filter(b => b.paid)))],
    ['Still to be paid', formatMoney(sum(bookings.filter(b => !b.paid)))]
  ]

  return (
    <section className="grid grid-cols-[1fr_300px] gap-12 max-md:grid-cols-1 max-md:gap-8">
      <div>
        <SectionTitle className="mb-5">{guestOf.size} of {Object.keys(hotel.roomsMap).length} keys are out today</SectionTitle>
        <KeyRack label="Room keys today" keys={keys} />
        <RackLegend items={[['picked', 'With a guest'], ['free', 'Free'], ['unused', 'Not set up']]} />
      </div>
      <dl className="divide-y divide-line border-y border-line">
        {numbers.map(([name, value]) => (
          <div key={name} className="flex items-baseline justify-between gap-4 py-3">
            <dt className="text-[15px] text-muted">{name}</dt>
            <dd className="text-lg font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
