import type { ComponentPropsWithoutRef } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { cn } from './cn'

const variants = {
  primary: 'bg-plum text-white hover:bg-plum-dark disabled:bg-muted/60',
  secondary: 'border border-plum/40 bg-white text-plum hover:border-plum hover:bg-mist disabled:opacity-50',
  danger: 'bg-bad text-white hover:bg-bad/85 disabled:opacity-60',
  plain: 'px-2 text-plum underline decoration-plum/30 underline-offset-4 hover:decoration-plum disabled:opacity-50'
}

interface Look {
  variant?: keyof typeof variants
}

const look = (variant: keyof typeof variants, className?: string) => cn(
  'inline-flex h-11 items-center justify-center gap-2 rounded-md px-5 text-[15px] font-semibold whitespace-nowrap transition-colors',
  variants[variant],
  className
)

/** Not a submit button unless `type="submit"` is given. */
export const Button = ({ variant = 'primary', className, ...props }: ComponentPropsWithoutRef<'button'> & Look) => (
  <button type="button" {...props} className={look(variant, className)} />
)

/** A link that looks like a button, for going to another page. */
export const ButtonLink = ({ variant = 'primary', className, ...props }: LinkProps & Look) => (
  <Link {...props} className={look(variant, typeof className === 'string' ? className : undefined)} />
)

/** Needs an aria-label, because it only shows an icon. */
export const IconButton = ({ className, ...props }: ComponentPropsWithoutRef<'button'> & { 'aria-label': string }) => (
  <button
    type="button"
    title={props['aria-label']}
    {...props}
    className={cn('inline-flex size-10 items-center justify-center rounded-md text-plum hover:bg-mist disabled:opacity-50', className)}
  />
)
