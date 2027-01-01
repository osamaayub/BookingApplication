import type { ComponentPropsWithoutRef } from 'react'
import { cn } from './cn'
import { styled } from './styled'

type ButtonProps = ComponentPropsWithoutRef<'button'> & { outline?: boolean }

/** Not a submit button unless `type="submit"` is given. */
export const Button = ({ outline, className, ...props }: ButtonProps) => (
  <button
    type="button"
    {...props}
    className={cn(
      'block rounded-[40px] bg-brand px-5 py-2.5 text-center text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-[grey]',
      outline && 'border-2 border-brand bg-white text-brand',
      className
    )}
  />
)

export const IconButton = ({ className, ...props }: ComponentPropsWithoutRef<'button'>) => (
  <button
    type="button"
    {...props}
    className={cn('mx-1.5 flex h-10 w-10 items-center justify-center rounded border border-[#d2d2d2] p-1.5', className)}
  />
)

export const ButtonsRow = styled('div', 'mt-5 flex items-center justify-between')
