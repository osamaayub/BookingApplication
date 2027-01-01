import { gql, type TypedDocumentNode } from '@apollo/client'
import type { User } from '@/types'

export const UPDATE_USER: TypedDocumentNode<{ updateProfile: User }, Pick<User, 'id' | 'name' | 'email' | 'dob'>> = gql`
mutation($id: ID!, $name: String!, $email: String!, $dob: Date!){
  updateProfile(id: $id, name: $name, email: $email, dob: $dob){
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
