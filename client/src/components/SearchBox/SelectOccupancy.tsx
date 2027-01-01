import { CircleMinus, CirclePlus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { People } from '../../types'
import { fieldClass, Input, Label } from '../ui'

interface Props {
  count: People
  setCount: (count: People) => void
}

const groups: { key: keyof People; label: string }[] = [
  { key: 'children', label: 'Children' },
  { key: 'adults', label: 'Adults' }
]

const SelectOccupancy = ({ count, setCount }: Props) => {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const closeOutside = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', closeOutside)
    return () => document.removeEventListener('mousedown', closeOutside)
  }, [open])

  const change = (key: keyof People, value: number) => setCount({ ...count, [key]: Math.max(0, value) })

  return (
    <div ref={box} className="relative">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={`${fieldClass} text-left`}>
        {count.children + count.adults} People
      </button>
      {open && (
        <div className="absolute top-full right-0 z-[9999] mt-2 flex w-[340px] max-w-[calc(100vw-64px)] gap-6 rounded bg-white px-3 py-2.5 shadow-box">
          {groups.map(({ key, label }) => (
            <div key={key} className="w-full">
              <Label className="text-center">{label}</Label>
              <div className="flex items-center text-brand">
                <button type="button" aria-label={`Fewer ${key}`} onClick={() => change(key, count[key] - 1)}><CircleMinus /></button>
                <Input
                  type="number"
                  min="0"
                  aria-label={`Number of ${key}`}
                  value={count[key]}
                  onChange={e => change(key, Number(e.target.value))}
                  className="mx-2 min-w-0 text-black"
                />
                <button type="button" aria-label={`More ${key}`} onClick={() => change(key, count[key] + 1)}><CirclePlus /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default SelectOccupancy
