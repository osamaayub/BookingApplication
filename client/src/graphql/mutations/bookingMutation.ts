import { gql, type TypedDocumentNode } from '@apollo/client'
import type { Booking, BookingDraft } from '../../types'

export const ADD_BOOKING: TypedDocumentNode<{ addBooking: Pick<Booking, 'id' | 'from' | 'to'> }, Omit<BookingDraft, 'id'>> = gql`
mutation($from: Date!, $to: Date!, $roomNumbers: [Int]!, $paid: Boolean!, $amount: Int!,
    $bookedBy: ID!, $people: people!, $room: ID!, $hotel: ID!){
    addBooking(from: $from, to: $to, roomNumbers: $roomNumbers, paid: $paid, amount: $amount, 
        bookedBy: $bookedBy, people: $people, room: $room, hotel: $hotel){
      id
      from
      to
      bookedBy{
          name
      }
    }
  }
`

export const CANCEL_BOOKING: TypedDocumentNode<{ cancelBooking: Pick<Booking, 'id'> }, { id: string }> = gql`
mutation($id: ID!){
    cancelBooking(id: $id){
      id
      from
      to
      bookedBy{
          name
      }
    }
  }
`
