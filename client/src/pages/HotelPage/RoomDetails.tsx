import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Slider from 'react-slick'
import 'slick-carousel/slick/slick-theme.css'
import 'slick-carousel/slick/slick.css'
import placeholder from '../../assets/hotel.png'
import { Button, Heading, Image, SelectBox, Text } from '../../components/ui'
import type { BookingDraft, Hotel, Room, SearchParams } from '../../types'
import { roomCarousel } from '../../utils/carousel'
import { notify } from '../../utils/notify'
import { requireSession } from '../../utils/session'

interface Props {
  room: Room
  hotel: Hotel
  /** Free room numbers for the searched dates. */
  roomNumbers?: number[]
  /** Leave out to only show the room, without booking. */
  params?: SearchParams
}

const RoomDetails = ({ room, hotel, roomNumbers = [], params }: Props) => {
  const navigate = useNavigate()
  const [count, setCount] = useState(1)

  const book = (search: SearchParams) => {
    if (roomNumbers.length === 0) {
      notify.error('No available rooms.')
      return
    }
    const chosen = roomNumbers.slice(0, count)
    const draft: BookingDraft = {
      from: search.from,
      to: search.to,
      roomNumbers: chosen,
      bookedBy: requireSession().id,
      paid: false,
      amount: room.price * chosen.length,
      people: search.people,
      room: room.id,
      hotel: hotel.id
    }
    navigate(`/payment/${hotel.id}/${room.id}/1`, { state: draft })
  }

  return (
    <div className="mt-5 rounded-md bg-[#ffeedb] p-4">
      <div className="flex w-full max-[600px]:flex-col">
        {room.images.length === 0 ? (
          <Image className="h-[300px] w-3/5 max-[600px]:mb-4 max-[600px]:w-full" style={{ backgroundImage: `url(${placeholder})` }} />
        ) : (
          <div className="w-3/5 px-6 pb-6 max-[600px]:mb-4 max-[600px]:w-full">
            <Slider {...roomCarousel}>
              {room.images.map(image => <div key={image.uuid}><img src={image.url ?? placeholder} alt="" className="w-full" /></div>)}
            </Slider>
          </div>
        )}
        <div className="ml-5 w-2/5 max-[600px]:mb-4 max-[600px]:ml-0 max-[600px]:w-full">
          <Heading className="truncate">{room.name}</Heading>
          <Text className="mt-3 line-clamp-3 text-[grey]">{room.description}</Text>
          <Text>Price: <span>{room.price}/-</span></Text>
          {params && (
            <div className="flex items-center gap-4">
              <Button onClick={() => book(params)}>Book Room</Button>
              {roomNumbers.length > 0 && (
                <SelectBox aria-label="Number of rooms" value={count} onChange={e => setCount(Number(e.target.value))}>
                  {roomNumbers.map((number, i) => <option key={number} value={i + 1}>{i === 0 ? '1 Room' : `${i + 1} Rooms`}</option>)}
                </SelectBox>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="mt-10 flex flex-wrap items-center gap-2 max-[600px]:mt-5">
        {room.others.map(feature => (
          <p key={feature} className="rounded-[20px] border border-[#cbcbcb] px-2.5 py-1.5 text-center text-xs">{feature}</p>
        ))}
      </div>
    </div>
  )
}

export default RoomDetails
