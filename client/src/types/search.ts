export interface People {
  children: number
  adults: number
}

/** What the guest searched for. Passed between pages in the router state. */
export interface SearchParams {
  from: string
  to: string
  people: People
  location?: string
}
