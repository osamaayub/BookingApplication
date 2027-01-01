import type { ReactNode } from 'react'
import { styled } from './styled'

export const PageTitle = styled('h1', 'type-wide text-3xl leading-tight font-bold text-balance max-sm:text-2xl')
export const SectionTitle = styled('h2', 'type-wide text-xl leading-snug font-semibold')
export const SubTitle = styled('h3', 'text-lg leading-snug font-bold')
export const Muted = styled('p', 'text-[15px] leading-relaxed text-muted')

/** Names with their values, for example on a receipt. Rows without a value are left out. */
export const Details = ({ rows }: { rows: [name: string, value: ReactNode][] }) => (
  <dl className="grid grid-cols-[minmax(110px,auto)_1fr] gap-x-6 gap-y-2.5 text-[15px]">
    {rows.filter(([, value]) => value !== undefined && value !== null).map(([name, value]) => (
      <div key={name} className="contents">
        <dt className="text-muted">{name}</dt>
        <dd className="min-w-0 font-medium break-words">{value}</dd>
      </div>
    ))}
  </dl>
)
