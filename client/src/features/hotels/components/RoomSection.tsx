import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { KeyRack, RackLegend } from '@/components'
import { Button, Muted, SectionTitle } from '@/components/ui'
import { countPeople } from '@/features/search'
import { requireSession } from '@/lib'
import type { BookingDraft, Room, Stay } from '@/types'
import { formatMoney, listOf, plural } from '@/utils'
import { PhotoStrip } from './PhotoStrip'

interface Props {
  room: Room
  hotelId: string
  /** The room numbers that are free for the stay. */
  free: number[]
  stay: Stay
}

/** One type of room, where the guest picks the keys to book. */
export const RoomSection = ({ room, hotelId, free, stay }: Props) => {
  const navigate = useNavigate()
  const guests = countPeople(stay.people)
  const needed = Math.ceil(guests / Math.max(1, room.occupancy))
  const [choice, setChoice] = useState<number[] | null>(null)

  // Starts with enough rooms for everyone. A key that is taken in the meantime falls away.
  const picked = (choice ?? free.slice(0, needed)).filter(n => free.includes(n))
  const pick = (number: number) =>
    setChoice(picked.includes(number) ? picked.filter(n => n !== number) : [...picked, number].sort((a, b) => a - b))

  const book = () => {
    const draft: BookingDraft = {
      from: stay.from,
      to: stay.to,
      roomNumbers: picked,
      bookedBy: requireSession().id,
      paid: false,
      amount: room.price * picked.length,
      people: stay.people,
      room: room.id,
      hotel: hotelId
    }
    navigate(`/payment/${hotelId}/${room.id}/1`, { state: draft })
  }

  return (
    <li className="grid grid-cols-[340px_1fr] gap-8 border-t border-line py-8 max-lg:grid-cols-[260px_1fr] max-md:grid-cols-1 max-md:gap-5">
      <div className="min-w-0"><PhotoStrip images={room.images} name={room.name} /></div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <SectionTitle>{room.name}</SectionTitle>
          <p><span className="text-lg font-bold">{formatMoney(room.price)}</span> <span className="text-[15px] text-muted">per room</span></p>
        </div>
        <Muted className="mt-1.5 max-w-[65ch]">{room.description}</Muted>
        <p className="mt-2 text-[15px]">Sleeps {room.occupancy}{room.others.length > 0 && `. ${room.others.join(', ')}.`}</p>
        {free.length > 0 ? (
          <div className="mt-6">
            <p className="mb-3 text-sm font-semibold">Pick your room{needed > 1 && 's'}</p>
            <KeyRack
              label={`Room numbers of ${room.name}`}
              onPick={pick}
              keys={[...room.roomNumbers].sort((a, b) => a - b).map(number => (
                !free.includes(number) ? { number, state: 'taken', note: 'taken' }
                  : picked.includes(number) ? { number, state: 'picked', note: 'your pick' }
                    : { number, state: 'free', note: 'free' }
              ))}
            />
            <RackLegend items={[['picked', 'Your pick'], ['free', 'Free'], ['taken', 'Taken']]} />
            {picked.length > 0 && picked.length < needed && (
              <p className="mt-4 text-[15px] text-bad">
                {plural(picked.length, 'room')} {picked.length === 1 ? 'sleeps' : 'sleep'} {room.occupancy * picked.length}, and you are {guests}. Pick {plural(needed - picked.length, 'more room', 'more rooms')}.
              </p>
            )}
            <Button className="mt-5" disabled={picked.length === 0} onClick={book}>
              {picked.length === 0 ? 'Pick a room to book'
                : `Book room${picked.length > 1 ? 's' : ''} ${listOf(picked)} for ${formatMoney(room.price * picked.length)}`}
            </Button>
          </div>
        ) : (
          <p className="mt-6 font-medium text-bad">No room is free on these dates. Try other dates above.</p>
        )}
      </div>
    </li>
  )
}
