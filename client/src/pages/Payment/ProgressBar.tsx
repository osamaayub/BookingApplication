import { Fragment } from 'react'
import { cn } from '../../components/ui'

const steps = ['Customer Info', 'Payment', 'Booking Confirmed']

const ProgressBar = ({ step }: { step: number }) => (
  <ol className="mx-auto flex max-w-[600px] justify-between max-[700px]:max-w-[calc(100vw-140px)]">
    {steps.map((name, i) => {
      const done = step >= i + 1
      return (
        <Fragment key={name}>
          {i > 0 && <li aria-hidden className={cn('mt-[13px] h-1 w-full bg-[#b0b0b0]', done && 'bg-done')} />}
          <li aria-current={step === i + 1 ? 'step' : undefined} className="relative mx-1 flex flex-col items-center">
            <div className={cn('mb-[18px] flex h-[30px] w-[30px] items-center justify-center rounded-full bg-[#b0b0b0] text-white', done && 'bg-done')}>
              {i + 1}
            </div>
            <p className="absolute top-[75%] whitespace-nowrap text-[grey] max-[576px]:text-xs">{name}</p>
          </li>
        </Fragment>
      )
    })}
  </ol>
)

export default ProgressBar
