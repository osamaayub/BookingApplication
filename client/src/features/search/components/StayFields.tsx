import { useId } from 'react'
import { DateField } from '@/components'
import { Field } from '@/components/ui'
import type { Stay } from '@/types'
import { GuestsField } from './GuestsField'

interface Props {
  stay: Stay
  onChange: (stay: Stay) => void
}

/** Check-in, check-out and guests. Check-out moves along, so it is never before check-in. */
export const StayFields = ({ stay, onChange }: Props) => {
  const id = useId()
  const [from, to] = [new Date(stay.from), new Date(stay.to)]

  const setFrom = (date: Date) => {
    const length = Math.max(0, to.getTime() - from.getTime())
    onChange({ ...stay, from: date.toISOString(), to: (date <= to ? to : new Date(date.getTime() + length)).toISOString() })
  }

  return (
    <>
      <Field label="Check-in" id={`${id}-from`}>
        <DateField id={`${id}-from`} value={from} onChange={setFrom} minDate={new Date()} />
      </Field>
      <Field label="Check-out" id={`${id}-to`}>
        <DateField id={`${id}-to`} value={to} onChange={date => onChange({ ...stay, to: date.toISOString() })} minDate={from} />
      </Field>
      <Field label="Guests" id={`${id}-guests`}>
        <GuestsField id={`${id}-guests`} people={stay.people} onChange={people => onChange({ ...stay, people })} />
      </Field>
    </>
  )
}
