import type { Stay } from '@/types'
import { countPeople } from './stay'

/** The address of the results. It holds the whole search, so it can be shared. */
export const explorePath = (place: string, { from, to, people }: Stay): string =>
  `/explore/${encodeURIComponent(place)}/${from}/${to}/${countPeople(people)}`
