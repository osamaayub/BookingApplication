import { gql, type TypedDocumentNode } from '@apollo/client'
import type { Booking } from '../../types'

export const MAKE_PAYMENT: TypedDocumentNode<{ payAmount: Pick<Booking, 'id' | 'from' | 'to'> }, { tokenId: string; bookingId: string; bookedBy: string }> = gql`
mutation($tokenId: ID!, $bookingId: ID!, $bookedBy: ID!){
    payAmount(tokenId: $tokenId, bookingId: $bookingId, bookedBy: $bookedBy){
      id
      from
      to
      bookedBy{
          name
      }
    }
  }
`
