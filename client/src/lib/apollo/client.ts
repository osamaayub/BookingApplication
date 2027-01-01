import { ApolloClient, createHttpLink, from, fromPromise, InMemoryCache } from '@apollo/client'
import { setContext } from '@apollo/client/link/context'
import { onError } from '@apollo/client/link/error'
import { API_URL } from '@/config'
import { getSession } from '../session'
import { refreshSession } from './refreshSession'

const httpLink = createHttpLink({ uri: API_URL })

// Reads the token for every request, so a refreshed one is used straight away.
const authLink = setContext((_, { headers }) => {
  const token = getSession()?.accessToken
  return { headers: token ? { ...headers, authorization: `Bearer ${token}` } : headers }
})

// Without the links below, so getting a new token can never start another refresh.
const refreshClient = new ApolloClient({ link: httpLink, cache: new InMemoryCache() })

// Requests that fail together share one refresh.
let refreshing: Promise<boolean> | null = null

// Access tokens last a few hours. When one has expired, this gets a new one and repeats the request once.
const refreshLink = onError(({ graphQLErrors, operation, forward }) => {
  const expired = graphQLErrors?.some(error => error.message === 'Unauthenticated user!')
  if (!expired || operation.getContext().retried) return
  refreshing ??= refreshSession(refreshClient).finally(() => { refreshing = null })
  return fromPromise(refreshing).filter(Boolean).flatMap(() => {
    operation.setContext({ retried: true })
    return forward(operation)
  })
})

export const apolloClient = new ApolloClient({
  link: from([refreshLink, authLink, httpLink]),
  cache: new InMemoryCache()
})
