import { useQuery } from '@apollo/client'
import type { ReactNode } from 'react'
import placeholder from '../../assets/hotel.png'
import { ErrorMessage, Heading, Image, PageLoader, Panel, Text } from '../../components/ui'
import { GET_AVAILABLE_ROOMS } from '../../graphql/queries/roomQueries'
import type { Hotel, SearchParams } from '../../types'
import { getPriceRange } from '../../utils/format'
import RoomDetails from './RoomDetails'

const HotelInfo = ({ hotel, children }: { hotel: Hotel; children: ReactNode }) => {
  const price = getPriceRange(hotel.rooms.map(room => room.price))

  return (
    <div>
      <div className="flex w-full max-[600px]:flex-col">
        <Image
          className="h-[300px] w-3/5 max-[600px]:mb-4 max-[600px]:w-full"
          style={{ backgroundImage: `url(${hotel.image || placeholder})` }}
        />
        <Panel className="ml-5 w-2/5 max-[600px]:mb-4 max-[600px]:ml-0 max-[600px]:w-full">
          <Text>Location: <span>{hotel.location}</span></Text>
          <Text>
            Price: <span>{!price ? 'N/A' : price.min === price.max ? `${price.max}/-` : `${price.min} - ${price.max}/-`}</span>
          </Text>
        </Panel>
      </div>
      <Panel className="mt-5">
        <Heading className="truncate">{hotel.name}</Heading>
        <Text className="mt-3 line-clamp-3 text-[grey]">{hotel.description}</Text>
      </Panel>
      <Panel className="mt-5">
        <Heading>Manager Details</Heading>
        <Text className="mt-3 text-[grey]">{hotel.manager.name}</Text>
        <Text className="mt-3 text-[grey]">Contact: <span>{hotel.manager.email}</span></Text>
      </Panel>
      <Heading className="mt-5">Rooms</Heading>
      {children}
    </div>
  )
}

/** Shows every room without booking. */
export const ManagerView = ({ hotel }: { hotel: Hotel }) => (
  <HotelInfo hotel={hotel}>
    {hotel.rooms.map(room => <RoomDetails key={room.id} room={room} hotel={hotel} />)}
  </HotelInfo>
)

/** Shows the rooms with their free numbers for the searched dates. */
export const HotelDetails = ({ hotel, params }: { hotel: Hotel; params: SearchParams }) => {
  const { data, loading, error } = useQuery(GET_AVAILABLE_ROOMS, {
    variables: {
      hotelId: hotel.id,
      from: params.from,
      to: params.to,
      occupancy: params.people.children + params.people.adults
    },
    fetchPolicy: 'cache-and-network'
  })

  if (loading && !data) return <PageLoader />
  if (error) return <ErrorMessage message={error.message} />

  return (
    <HotelInfo hotel={hotel}>
      {data?.getAvailableRooms.map(({ room, roomNumbers }) => (
        <RoomDetails key={room.id} room={room} hotel={hotel} roomNumbers={roomNumbers} params={params} />
      ))}
    </HotelInfo>
  )
}
