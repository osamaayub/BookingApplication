import moment from 'moment'

export const formatDate = (date: string | Date): string => moment(date).format('D MMM YYYY')

/** A stay in as few words as possible, like "7 to 9 Jan 2027". */
export const formatStay = (from: string, to: string): string => {
  const [start, end] = [moment(from), moment(to)]
  if (start.isSame(end, 'day')) return end.format('D MMM YYYY')
  const first = start.isSame(end, 'month') ? 'D' : start.isSame(end, 'year') ? 'D MMM' : 'D MMM YYYY'
  return `${start.format(first)} to ${end.format('D MMM YYYY')}`
}

/** Counts the first and the last day, like the server does. */
export const countDays = (from: string, to: string): number =>
  moment(to).startOf('day').diff(moment(from).startOf('day'), 'days') + 1

export const formatMoney = (amount: number): string => `Rs ${amount.toLocaleString('en-PK')}`

/** A number with its noun, like "1 room" or "3 rooms". */
export const plural = (count: number, noun: string, many = `${noun}s`): string => `${count} ${count === 1 ? noun : many}`

/** The lowest price of a hotel's rooms, or null when it has no rooms. */
export const lowestPrice = (prices: number[]): number | null => (prices.length === 0 ? null : Math.min(...prices))

/** Numbers in a sentence, like "1, 2 and 3". */
export const listOf = (numbers: number[]): string =>
  numbers.length < 2 ? numbers.join() : `${numbers.slice(0, -1).join(', ')} and ${numbers.at(-1)}`
