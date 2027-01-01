import { gql, type TypedDocumentNode } from '@apollo/client'
import type { Hotel } from '../../types'

type HotelInput = Pick<Hotel, 'image' | 'name' | 'description' | 'totalRooms' | 'location'>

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
