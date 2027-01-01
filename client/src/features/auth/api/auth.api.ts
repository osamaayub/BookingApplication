import { gql, type TypedDocumentNode } from '@apollo/client'
import type { User } from '@/types'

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

export const REGISTER_USER: TypedDocumentNode<{ createUser: User }, Pick<User, 'name' | 'username' | 'email' | 'dob'> & { password: string }> = gql`
mutation($name: String!, $username: String!, $email: String!, $dob: Date!, $password: String!){
    createUser(name: $name, username: $username, email: $email, password: $password, dob: $dob){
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

export const REQUEST_PASSWORD_RESET: TypedDocumentNode<{ requestPasswordReset: boolean }, { email: string }> = gql`
mutation($email: String!){
  requestPasswordReset(email: $email)
}
`

export const RESET_PASSWORD: TypedDocumentNode<{ resetPassword: boolean }, { token: string; password: string }> = gql`
mutation($token: String!, $password: String!){
  resetPassword(token: $token, password: $password)
}
`
