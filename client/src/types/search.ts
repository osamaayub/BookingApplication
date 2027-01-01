export interface People {
  children: number
  adults: number
}

/** When the guest stays and with how many people. Passed between pages in the router state. */
export interface Stay {
  from: string
  to: string
  people: People
}
