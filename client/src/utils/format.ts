import moment from 'moment'

export const getDate = (date: string): string => moment(date).format('DD/MM/YYYY')

export const getEasyDate = (date: string): string => moment(date).format('Do MMMM, YYYY')

export const getAge = (dob: string): number => moment().diff(moment(dob), 'years')

/** Lowest and highest of a hotel's room prices, or null when it has no rooms. */
export const getPriceRange = (prices: number[]): { min: number; max: number } | null =>
  prices.length === 0 ? null : { min: Math.min(...prices), max: Math.max(...prices) }
