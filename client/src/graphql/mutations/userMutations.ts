import { gql, type TypedDocumentNode } from '@apollo/client'
import type { User } from '../../types'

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

export const GENERATE_TOKEN: TypedDocumentNode<{ generateToken: User }, { refreshToken: string }> = gql`
mutation($refreshToken: String!){
  generateToken(refreshToken: $refreshToken){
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

export const MAKE_MANAGER: TypedDocumentNode<{ makeManager: User }, { id: string }> = gql`
mutation($id: ID!){
  makeManager(id: $id){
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
