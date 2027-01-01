import { gql, type ApolloClient, type NormalizedCacheObject, type TypedDocumentNode } from '@apollo/client'
import type { User } from '@/types'
import { clearSession, getSession, saveSession } from '../session'

const GENERATE_TOKEN: TypedDocumentNode<{ generateToken: User }, { refreshToken: string }> = gql`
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

/** Gets new tokens with the saved refresh token. Returns whether that worked. */
export const refreshSession = async (client: ApolloClient<NormalizedCacheObject>): Promise<boolean> => {
  const refreshToken = getSession()?.refreshToken
  if (!refreshToken) return false
  try {
    const { data } = await client.mutate({ mutation: GENERATE_TOKEN, variables: { refreshToken } })
    if (!data) return false
    saveSession(data.generateToken)
    return true
  } catch (err) {
    // The refresh token is no longer valid either, so the user has to sign in again.
    if (err instanceof Error && err.message === 'Unauthorized!') {
      clearSession()
      window.location.href = '/login'
    }
    return false
  }
}
