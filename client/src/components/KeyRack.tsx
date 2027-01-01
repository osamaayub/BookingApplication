import type { ReactNode } from 'react'
import { cn } from './ui'

export type KeyState = 'free' | 'picked' | 'taken' | 'unused'

const looks: Record<KeyState, string> = {
  free: 'border-brass bg-brass-pale text-ink',
  picked: 'translate-y-1.5 border-ink bg-brass text-ink shadow-panel',
  taken: 'border-dashed border-muted/50 bg-transparent text-muted',
  unused: 'border-dashed border-line bg-transparent text-muted/70'
}

const tagClass = 'relative flex h-16 w-11 flex-col items-center justify-end rounded-t-md rounded-b-[18px] border-2 pb-2.5 type-narrow text-2xl leading-none font-bold transition-[translate,background-color] duration-150'

/** The hole at the top of a key tag. */
const Hole = () => <span aria-hidden className="absolute top-1.5 size-2.5 rounded-full border-2 border-current/50 bg-white" />

/** One room number, drawn as the tag of a hotel key. */
export const KeyTag = ({ number, state = 'picked', className }: { number: number; state?: KeyState; className?: string }) => (
  <span className={cn(tagClass, looks[state], 'inline-flex translate-y-0 shadow-none', className)}><Hole />{number}</span>
)

/** The room numbers of a booking. */
export const KeyTags = ({ numbers }: { numbers: number[] }) => (
  <span className="flex flex-wrap gap-2" role="img" aria-label={`Room ${numbers.join(', ')}`}>
    {numbers.map(n => <KeyTag key={n} number={n} />)}
  </span>
)

export interface RackKey {
  number: number
  state: KeyState
  /** Says more than the colour does, for example "free" or "taken". */
  note: string
}

interface RackProps {
  label: string
  keys: RackKey[]
  /** Makes the keys buttons. Taken keys cannot be picked. */
  onPick?: (number: number) => void
}

/** Room numbers hanging on a rail, like behind the front desk. */
export const KeyRack = ({ label, keys, onPick }: RackProps) => (
  <ul aria-label={label} className="flex flex-wrap gap-x-3 gap-y-5">
    {keys.map(({ number, state, note }) => (
      <li key={number} className="relative border-t-4 border-plum/25 pt-3">
        <span aria-hidden className="absolute top-0 left-1/2 h-3.5 w-0.5 -translate-x-1/2 bg-plum/40" />
        {onPick ? (
          <button
            type="button"
            aria-pressed={state === 'picked'}
            aria-label={`Room ${number}, ${note}`}
            title={note}
            disabled={state === 'taken'}
            onClick={() => onPick(number)}
            className={cn(tagClass, looks[state], state !== 'taken' && 'hover:bg-brass')}
          >
            <Hole />{number}
          </button>
        ) : (
          <span title={`Room ${number}, ${note}`} className={cn(tagClass, looks[state])}>
            <Hole />{number}<span className="sr-only">, {note}</span>
          </span>
        )}
      </li>
    ))}
  </ul>
)

export const RackLegend = ({ items }: { items: [KeyState, ReactNode][] }) => (
  <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
    {items.map(([state, text]) => (
      <li key={state} className="flex items-center gap-2">
        <span aria-hidden className={cn('h-4 w-3 rounded-t-sm rounded-b-md border-2', looks[state], 'translate-y-0 shadow-none')} />{text}
      </li>
    ))}
  </ul>
)
