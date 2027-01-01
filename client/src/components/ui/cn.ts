import clsx, { type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Joins class names. When two Tailwind classes clash, the last one wins. */
export const cn = (...classes: ClassValue[]): string => twMerge(clsx(classes))
