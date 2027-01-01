import { gql, type TypedDocumentNode } from '@apollo/client'
import type { User } from '../../types'

export const LOGIN_USER: TypedDocumentNode<{ login: User }, { email: string; password: string }> = gql`
query($email: String!, $password: String!){
  login(email: $email, password: $password){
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

export const GET_USER: TypedDocumentNode<{ getUser: User | null }, { id: string }> = gql`
query($id: ID!){
  getUser(id: $id){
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
