import { gql, type TypedDocumentNode } from '@apollo/client'
import type { Booking, BookingDraft } from '@/types'

export const GET_USER_BOOKINGS: TypedDocumentNode<{ getUserBookings: Booking[] }, { id: string }> = gql`
query($id: ID!){
    getUserBookings(id: $id){
        id
        from
        to
        days
        paid
        amount
        bookedOn
        people{
            children
            adults
        }
        roomNumbers
        numOfPeople
        location
        bookedBy{
            name
            email
            username
            id
        }
        hotel{
            id
            name
            location
        }
        room{
            id
            name
            price
            others
        }
    }
}
`

export const GET_HOTEL_BOOKINGS: TypedDocumentNode<{ getHotelBookings: Booking[] }, { id: string }> = gql`
query($id: ID!){
    getHotelBookings(id: $id){
        id
        from
        to
        days
        paid
        amount
        bookedOn
        people{
            children
            adults
        }
        roomNumbers
        numOfPeople
        location
        bookedBy{
            name
            email
            username
            id
        }
        hotel{
            id
            name
            location
        }
        room{
            id
            name
            price
            others
        }
    }
}
`

export const ADD_BOOKING: TypedDocumentNode<{ addBooking: Pick<Booking, 'id' | 'from' | 'to'> }, Omit<BookingDraft, 'id'> & { bookedBy: string }> = gql`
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
