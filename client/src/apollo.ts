import { ApolloClient, createHttpLink, from, fromPromise, InMemoryCache } from '@apollo/client'
import { setContext } from '@apollo/client/link/context'
import { onError } from '@apollo/client/link/error'
import { GENERATE_TOKEN } from './graphql/mutations/userMutations'
import { clearSession, getSession, saveSession } from './utils/session'

const httpLink = createHttpLink({
  uri: import.meta.env.REACT_APP_API_URL || 'https://booking-application-api.vercel.app/graphql'
})

// Reads the token for every request, so a refreshed one is used straight away.
const authLink = setContext((_, { headers }) => {
  const token = getSession()?.accessToken
  return { headers: token ? { ...headers, authorization: `Bearer ${token}` } : headers }
})

// Without the links below, so getting a new token can never start another refresh.
const refreshClient = new ApolloClient({ link: httpLink, cache: new InMemoryCache() })

const refreshSession = async (): Promise<boolean> => {
  const refreshToken = getSession()?.refreshToken
  if (!refreshToken) return false
  try {
    const { data } = await refreshClient.mutate({ mutation: GENERATE_TOKEN, variables: { refreshToken } })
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

// Requests that fail together share one refresh.
let refreshing: Promise<boolean> | null = null

// Access tokens last a few hours. When one has expired, this gets a new one and repeats the request once.
const refreshLink = onError(({ graphQLErrors, operation, forward }) => {
  const expired = graphQLErrors?.some(error => error.message === 'Unauthenticated user!')
  if (!expired || operation.getContext().retried) return
  refreshing ??= refreshSession().finally(() => { refreshing = null })
  return fromPromise(refreshing).filter(Boolean).flatMap(() => {
    operation.setContext({ retried: true })
    return forward(operation)
  })
})

export const client = new ApolloClient({
  link: from([refreshLink, authLink, httpLink]),
  cache: new InMemoryCache()
})
