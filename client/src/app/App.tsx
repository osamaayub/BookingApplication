import { ApolloProvider } from '@apollo/client'
import { BrowserRouter } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { Header } from '@/components/layout'
import { apolloClient } from '@/lib'
import { AppRoutes } from './AppRoutes'

export const App = () => (
  <ApolloProvider client={apolloClient}>
    <ToastContainer position="bottom-right" />
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Header />
      <AppRoutes />
    </BrowserRouter>
  </ApolloProvider>
)
