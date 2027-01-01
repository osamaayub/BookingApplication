import { gql, type TypedDocumentNode } from '@apollo/client'
import type { Room } from '@/types'

type RoomInput = Pick<Room, 'name' | 'description' | 'images' | 'others' | 'occupancy' | 'price' | 'roomNumbers'>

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

export const ADD_ROOM: TypedDocumentNode<{ addRoom: Omit<Room, 'addedOn' | 'ratings' | 'roomNumbers' | 'hotel'> }, RoomInput & { hotel: string }> = gql`
mutation($hotel: ID!, $images: [image]!, $name: String!, $description: String!, $others: [String]!, $occupancy: Int!, $price: Int!, $roomNumbers: [Int]!){
    addRoom(hotel: $hotel, images: $images, name: $name, description: $description, others: $others, occupancy: $occupancy, price: $price, roomNumbers: $roomNumbers){
      id
      name
      description
      images{
        url
        uuid
      }
      price
      others
      occupancy
    }
  }
`

export const UPDATE_ROOM: TypedDocumentNode<{ updateRoom: Omit<Room, 'addedOn' | 'ratings' | 'roomNumbers' | 'hotel'> }, RoomInput & { id: string }> = gql`
mutation($id: ID!, $images: [image]!, $name: String!, $description: String!, $others: [String]!, $occupancy: Int!, $price: Int!, $roomNumbers: [Int]!){
    updateRoom(id: $id, images: $images, name: $name, description: $description, others: $others, occupancy: $occupancy, price: $price, roomNumbers: $roomNumbers){
      id
      name
      description
      images{
        url
        uuid
      }
      price
      others
      occupancy
    }
  }
`

export const DELETE_ROOM: TypedDocumentNode<{ deleteRoom: Pick<Room, 'id'> }, { id: string }> = gql`
mutation($id: ID!){
    deleteRoom(id: $id){
      id
      name
      description
      images{
        url
        uuid
      }
      price
      others
      occupancy
    }
  }
`
