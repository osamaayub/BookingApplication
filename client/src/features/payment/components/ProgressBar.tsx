import { Check } from 'lucide-react'
import { cn } from '@/components/ui'

const steps = ['Details', 'Payment', 'Booked']

export const ProgressBar = ({ step }: { step: number }) => (
  <ol aria-label="Steps" className="flex items-center gap-3 text-[15px]">
    {steps.map((name, i) => {
      const number = i + 1
      const done = step > number || step === steps.length
      return (
        <li key={name} aria-current={step === number ? 'step' : undefined} className="flex items-center gap-2.5">
          {i > 0 && <span aria-hidden className="h-px w-10 bg-line max-sm:w-4" />}
          <span
            className={cn(
              'grid size-7 place-items-center rounded-full border border-line text-sm font-semibold text-muted',
              step === number && 'border-plum bg-plum text-white',
              done && 'border-good bg-good text-white'
            )}
          >
            {done ? <Check size={16} aria-label="Done" /> : number}
          </span>
          <span className={step === number ? 'font-semibold' : 'text-muted'}>{name}</span>
        </li>
      )
    })}
  </ol>
)
