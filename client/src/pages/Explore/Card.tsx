import { useNavigate } from 'react-router-dom'
import placeholder from '../../assets/hotel.png'
import { Button, Heading, Image, Text } from '../../components/ui'
import type { Hotel, SearchParams } from '../../types'
import { getPriceRange } from '../../utils/format'

interface Props {
  hotel: Hotel
  params: SearchParams
}

const Card = ({ hotel, params }: Props) => {
  const navigate = useNavigate()
  const price = getPriceRange(hotel.rooms.map(room => room.price))
  const roomCount = hotel.rooms.reduce((total, room) => total + room.roomNumbers.length, 0)

  return (
    <div className="relative mb-5 flex rounded-md bg-white p-4 shadow-soft max-[600px]:flex-col">
      <Image className="h-[260px] min-w-[260px]" style={{ backgroundImage: `url(${hotel.image || placeholder})` }} />
      <div className="w-full min-w-0 px-4 max-[600px]:mt-4 max-[600px]:px-0">
        <Heading className="truncate">{hotel.name}</Heading>
        <Text>{hotel.location}</Text>
        <Text className="line-clamp-3 text-[grey]">{hotel.description}</Text>
        <Text className="text-[grey]">{price ? `Starting from Rs. ${price.min}` : 'Starting Price - N/A'}</Text>
        <Text className="mb-0">{roomCount > 0 ? `${roomCount} Rooms` : 'No room is available right now'}</Text>
        <Button className="mt-4 w-full" onClick={() => navigate(`/hotel/${hotel.id}`, { state: params })}>Book Room</Button>
      </div>
    </div>
  )
}

export default Card
