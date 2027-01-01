import { Minus, Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cn, fieldClass, IconButton } from '@/components/ui'
import type { People } from '@/types'
import { plural } from '@/utils'
import { countPeople } from '../utils/stay'

interface Props {
  id: string
  people: People
  onChange: (people: People) => void
}

const groups: { key: keyof People; label: string; min: number }[] = [
  { key: 'adults', label: 'Adults', min: 1 },
  { key: 'children', label: 'Children', min: 0 }
]

export const GuestsField = ({ id, people, onChange }: Props) => {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: Event) => {
      const outside = !box.current?.contains(e.target as Node)
      if (outside || (e instanceof KeyboardEvent && e.key === 'Escape')) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('focusin', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('focusin', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  return (
    <div ref={box} className="relative">
      <button id={id} type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={cn(fieldClass, 'text-left')}>
        {plural(countPeople(people), 'guest')}
      </button>
      {open && (
        <div className="absolute top-full right-0 z-30 mt-2 w-64 rounded-md border border-line bg-white px-4 py-2 shadow-panel max-sm:left-0 max-sm:w-full">
          {groups.map(({ key, label, min }) => (
            <div key={key} className="flex items-center justify-between py-1.5">
              <span className="font-medium">{label}</span>
              <span className="flex items-center gap-1">
                <IconButton aria-label={`Fewer ${key}`} disabled={people[key] <= min} onClick={() => onChange({ ...people, [key]: people[key] - 1 })}><Minus size={18} /></IconButton>
                <output aria-label={label} className="w-6 text-center font-semibold tabular-nums">{people[key]}</output>
                <IconButton aria-label={`More ${key}`} onClick={() => onChange({ ...people, [key]: people[key] + 1 })}><Plus size={18} /></IconButton>
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
