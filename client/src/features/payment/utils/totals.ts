import type { PayableBooking } from '@/types'

// Flat tax added to every booking, in rupees. Keep in sync with server/src/modules/bookings/booking.pricing.ts.
export const TAX = 20
export const CURRENCY = 'INR'

// A saved booking's amount already includes tax. A new one only has the cost of the rooms.
export const getTotals = (booking: PayableBooking) => {
  const total = booking.id ? booking.amount : booking.amount + TAX
  return { rooms: total - TAX, tax: TAX, total }
}
