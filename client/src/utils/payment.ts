import type { PayableBooking } from '../types'

// Flat tax added to every booking, in rupees. Keep in sync with server/src/utils/payment.ts.
export const TAX = 20
export const CURRENCY = 'INR'

// Publishable keys are safe to ship to the browser. Set REACT_APP_STRIPE_PK to use another account.
export const STRIPE_PK = import.meta.env.REACT_APP_STRIPE_PK ||
  'pk_test_51Hr13fE7BvSkBO4prE35EeVzyGVKfQCPfpfcOZZkSLfa4jfONQeEOrd9A4wFIERlRXuVpBu3NYVm1YwCrFfY0gs400dAaCrTp0'

// A saved booking's amount already includes tax. A new one only has the cost of the rooms.
export const getTotals = (booking: PayableBooking) => {
  const total = booking.id ? booking.amount : booking.amount + TAX
  return { rooms: total - TAX, tax: TAX, total }
}
