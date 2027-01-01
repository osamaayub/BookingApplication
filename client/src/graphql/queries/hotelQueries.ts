import { gql, type TypedDocumentNode } from '@apollo/client'
import type { Hotel } from '../../types'

export const GET_HOTEL: TypedDocumentNode<{ getHotel: Hotel | null }, { id: string }> = gql`
query($id: ID!){
  getHotel(id: $id){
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
      others
      occupancy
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
}
`

export const GET_HOTEL_BY_ID: TypedDocumentNode<{ getHotelByID: Hotel | null }, { id: string }> = gql`
query($id: ID!){
  getHotelByID(id: $id){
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
      price
      addedOn
      ratings
      others
      roomNumbers
      hotel{
        id
        name
      }
    }
    addedOn
    location
    ratings
    totalRooms
    roomsMap
  }
}
`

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
