import { ApolloClient, ApolloProvider, createHttpLink, InMemoryCache } from '@apollo/client'
import { setContext } from '@apollo/client/link/context'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import { getSession } from './utils/session'

const httpLink = createHttpLink({
  uri: import.meta.env.REACT_APP_API_URL || 'https://booking-application-api.vercel.app/graphql'
})

// Reads the token for every request, so a refreshed one is used straight away.
const authLink = setContext((_, { headers }) => {
  const token = getSession()?.accessToken
  return { headers: token ? { ...headers, authorization: `Bearer ${token}` } : headers }
})

const client = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache()
})

createRoot(document.getElementById('root')!).render(
  <ApolloProvider client={client}>
    <StrictMode>
      <App />
    </StrictMode>
  </ApolloProvider>
)
