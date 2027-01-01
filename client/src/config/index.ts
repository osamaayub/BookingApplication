/** Settings that can be changed with environment variables when building. */
export const API_URL = import.meta.env.REACT_APP_API_URL || 'https://booking-application-api.vercel.app/graphql'

// Publishable keys are safe to ship to the browser. Set REACT_APP_STRIPE_PK to use another account.
export const STRIPE_PK = import.meta.env.REACT_APP_STRIPE_PK ||
  'pk_test_51Hr13fE7BvSkBO4prE35EeVzyGVKfQCPfpfcOZZkSLfa4jfONQeEOrd9A4wFIERlRXuVpBu3NYVm1YwCrFfY0gs400dAaCrTp0'
