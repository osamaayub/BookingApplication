import { gql, type TypedDocumentNode } from '@apollo/client'
import type { Booking } from '../../types'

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
