import { gql, type TypedDocumentNode } from '@apollo/client'
import type { Room } from '../../types'

export const GET_ROOM: TypedDocumentNode<{ getRoom: Room | null }, { id: string }> = gql`
query($id: ID!){
  getRoom(id: $id){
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
}
`

export const GET_AVAILABLE_ROOMS: TypedDocumentNode<{ getAvailableRooms: { room: Room; roomNumbers: number[] }[] }, { hotelId: string; from: string; to: string; occupancy: number }> = gql`
query($hotelId: ID!, $from: Date!, $to: Date!, $occupancy: Int!){
  getAvailableRooms(hotelId: $hotelId, from: $from, to: $to, occupancy: $occupancy){
    room{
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
    roomNumbers
  }
}
`
