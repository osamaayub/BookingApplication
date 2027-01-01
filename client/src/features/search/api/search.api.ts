import { gql, type TypedDocumentNode } from '@apollo/client'
import type { Hotel } from '@/types'

export const SEARCH_HOTELS: TypedDocumentNode<{ searchHotels: { hotel: Hotel; rooms: number }[] }, { location: string; from: string; to: string; occupancy: number }> = gql`
query($location: String!, $from: Date!, $to: Date!, $occupancy: Int!){
  searchHotels(location: $location, from: $from, to: $to, occupancy: $occupancy){
    hotel{
      id
      image
      name
      description
      manager{
        name
        email
        dob
        username
      }
      rooms{
        id
        images{
          url
          uuid
        }
        name
        description
        occupancy
        others
        price
        addedOn
        ratings
        roomNumbers
        hotel{
          id
          name
          location
          manager{
            id
            name
            email
          }
        }
      }
      addedOn
      location
      ratings
      totalRooms
      roomsMap
    }
    rooms
  }
}
`

type PlaceHotel = Pick<Hotel, 'id' | 'name' | 'image' | 'location'> & { rooms: { id: string; price: number }[] }

/** Just enough of every hotel to suggest places. */
export const GET_PLACES: TypedDocumentNode<{ getAllHotels: PlaceHotel[] }> = gql`
query{
  getAllHotels{
    id
    name
    image
    location
    rooms{
      id
      price
    }
  }
}
`
