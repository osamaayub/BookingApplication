import { createElement, type ComponentPropsWithoutRef, type JSX } from 'react'
import { cn } from './cn'

type Tag = keyof JSX.IntrinsicElements

/** An HTML element with default classes that a caller can add to or override. */
export const styled = <T extends Tag>(tag: T, base: string) => {
  const Component = ({ className, ...props }: ComponentPropsWithoutRef<T> & { className?: string }) =>
    createElement(tag, { ...props, className: cn(base, className) })
  Component.displayName = `styled.${tag}`
  return Component
}
