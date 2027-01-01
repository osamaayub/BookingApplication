import type { People, Stay } from '@/types'

const noonInDays = (days: number): Date => {
  const now = new Date()
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + days, 12))
}

/** Tonight until tomorrow for one adult, until the guest chooses. */
export const defaultStay = (): Stay => ({
  from: noonInDays(0).toISOString(),
  to: noonInDays(1).toISOString(),
  people: { adults: 1, children: 0 }
})

export const countPeople = ({ adults, children }: People): number => adults + children
