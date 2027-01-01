import { Link } from 'react-router-dom'
import { Photo } from '@/components'
import { ButtonLink, Muted, SectionTitle } from '@/components/ui'
import type { Hotel, Stay } from '@/types'
import { formatMoney, lowestPrice, plural } from '@/utils'

interface Props {
  hotel: Hotel
  /** Rooms that are free for the whole stay. */
  freeRooms: number
  stay: Stay
}

export const HotelRow = ({ hotel, freeRooms, stay }: Props) => {
  const path = `/hotel/${hotel.id}`
  const price = lowestPrice(hotel.rooms.map(room => room.price))
  const features = [...new Set(hotel.rooms.flatMap(room => room.others))].slice(0, 5)

  return (
    <li className="grid grid-cols-[260px_1fr_auto] gap-6 border-t border-line py-6 max-md:grid-cols-[180px_1fr] max-sm:grid-cols-1 max-sm:gap-4">
      <Link to={path} state={stay} tabIndex={-1} aria-hidden><Photo src={hotel.image} alt={hotel.name} className="h-44" /></Link>
      <div className="min-w-0">
        <SectionTitle><Link to={path} state={stay} className="hover:underline">{hotel.name}</Link></SectionTitle>
        <Muted>{hotel.location}</Muted>
        <p className="mt-2.5 line-clamp-2 max-w-[60ch] text-[15px] leading-relaxed">{hotel.description}</p>
        {features.length > 0 && <Muted className="mt-2.5">{features.join(', ')}</Muted>}
      </div>
      <div className="flex flex-col items-end justify-between gap-4 text-right max-md:col-span-full max-md:flex-row max-md:items-center max-md:text-left">
        <div>
          {price !== null && <p className="text-lg font-bold">From {formatMoney(price)}</p>}
          <p className={freeRooms > 0 ? 'text-[15px] font-medium text-good' : 'text-[15px] font-medium text-bad'}>
            {freeRooms > 0 ? `${plural(freeRooms, 'room')} free` : 'Full on these dates'}
          </p>
        </div>
        <ButtonLink to={path} state={stay} variant={freeRooms > 0 ? 'primary' : 'secondary'}>{freeRooms > 0 ? 'Choose a room' : 'See hotel'}</ButtonLink>
      </div>
    </li>
  )
}
