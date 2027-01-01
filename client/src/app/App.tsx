import { ApolloProvider } from '@apollo/client'
import { BrowserRouter } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { Header, LayoutProvider, MainMenu } from '@/components/layout'
import { apolloClient } from '@/lib'
import { AppRoutes } from './AppRoutes'

export const App = () => (
  <ApolloProvider client={apolloClient}>
    <LayoutProvider>
      <ToastContainer />
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Header />
        <MainMenu />
        <AppRoutes />
      </BrowserRouter>
    </LayoutProvider>
  </ApolloProvider>
)
