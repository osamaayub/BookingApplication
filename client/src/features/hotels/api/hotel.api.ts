import { gql, type TypedDocumentNode } from '@apollo/client'
import type { Hotel, User } from '@/types'

type HotelInput = Pick<Hotel, 'image' | 'name' | 'description' | 'totalRooms' | 'location'>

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

export const ADD_HOTEL: TypedDocumentNode<{ addHotel: Pick<Hotel, 'id' | 'name' | 'description'> }, HotelInput & { manager: string }> = gql`
mutation($image: String, $name: String!, $description: String!, $totalRooms: Int!, $location: String!, $manager: ID!){
    addHotel(manager: $manager, image: $image, name: $name, description: $description, totalRooms: $totalRooms, location: $location){
      id
      name
      description
    }
  }
`

export const UPDATE_HOTEL: TypedDocumentNode<{ updateHotel: Pick<Hotel, 'id' | 'name'> }, HotelInput & Pick<Hotel, 'id' | 'ratings'>> = gql`
mutation($id: ID!, $image: String, $name: String!, $description: String!, $ratings: Int, $totalRooms: Int!, $location: String!){
    updateHotel(id: $id, image: $image, name: $name, description: $description, ratings: $ratings, totalRooms: $totalRooms, location: $location){
      id
      name
    }
  }
`

/** Adding a hotel makes its owner a manager. */
export const MAKE_MANAGER: TypedDocumentNode<{ makeManager: User }, { id: string }> = gql`
mutation($id: ID!){
  makeManager(id: $id){
      id
      name
      username
      dob
      email
      accessToken
      refreshToken
      accessTokenExp
      refreshTokenExp
      isAdmin
      isManager
      isBlocked
      joined
    }
  }
`
