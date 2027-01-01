/** Flat tax added to every booking, in rupees. Keep in sync with client/src/features/payment/utils/totals.ts. */
export const TAX = 20

export const bookingTotal = (roomPrice: number, roomCount: number): number => roomPrice * roomCount + TAX
