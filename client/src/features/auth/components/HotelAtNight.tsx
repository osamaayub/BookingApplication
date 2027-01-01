import { cn } from '@/components/ui'

interface Props {
  /** How much of the form is filled in, from 0 to 1. Lights the hotel from the ground up. */
  progress: number
  className?: string
}

const FLOORS = [0, 1, 2, 3, 4, 5]
const WINDOWS = [0, 1, 2, 3, 4, 5]

// Some guests are always awake, and some always sleep. Written as floor-window.
const AWAKE = new Set(['1-4', '3-1', '4-3'])
const ASLEEP = new Set(['0-5', '2-0', '3-4', '5-2'])

const STARS = [[48, 70], [120, 150], [92, 260], [176, 58], [250, 110], [318, 46], [392, 128], [548, 210], [566, 84], [34, 380], [574, 340], [452, 36]]

const shine = 'transition-[fill,opacity] duration-700 ease-out'

/** A hotel whose rooms light up while the form is filled in. Only decoration. */
export const HotelAtNight = ({ progress, className }: Props) => {
  const litFloors = Math.round(progress * FLOORS.length)
  const open = progress >= 1

  return (
    <svg aria-hidden viewBox="0 0 600 800" preserveAspectRatio="xMidYMax slice" className={cn('bg-plum-dark', className)}>
      {STARS.map(([x, y]) => <circle key={x} cx={x} cy={y} r={x % 3 === 0 ? 2.5 : 1.5} className="fill-brass-pale" opacity={0.7} />)}
      <circle cx={518} cy={176} r={40} className="fill-brass-pale" />
      <circle cx={535} cy={165} r={34} className="fill-plum-dark" />

      {/* Hills */}
      <path d="M0 610L110 520 210 590 400 480 600 600V800H0z" className="fill-ink" />

      {/* The building, its roof and its sign */}
      <rect x={130} y={236} width={340} height={504} className="fill-plum" />
      <rect x={116} y={222} width={368} height={18} rx={3} fill="#6d4a74" />
      <rect x={210} y={212} width={4} height={12} fill="#6d4a74" />
      <rect x={386} y={212} width={4} height={12} fill="#6d4a74" />
      <rect x={188} y={162} width={224} height={52} rx={6} className="fill-ink" />
      <text x={300} y={200} textAnchor="middle" className={cn('type-wide text-[34px] font-bold', shine, open ? 'fill-brass-pale' : 'fill-[#8a6a90]')}>Hotel</text>

      {FLOORS.map(floor => WINDOWS.map(column => {
        const id = `${floor}-${column}`
        const lit = AWAKE.has(id) || (floor < litFloors && !ASLEEP.has(id))
        const [x, y] = [158 + column * 50, 562 - floor * 58]
        return (
          <g key={id}>
            <rect
              x={x}
              y={y}
              width={34}
              height={40}
              rx={2}
              className={cn(shine, lit ? 'fill-[#f6d98a]' : 'fill-ink')}
              style={{ transitionDelay: `${column * 70}ms` }}
            />
            <path d={`M${x + 17} ${y}v40`} strokeWidth={2} className="stroke-plum" />
          </g>
        )
      }))}

      {/* A cat in one of the windows that is always lit */}
      <path d="M319 388c-7 0-11 6-11 13v13h22v-13c0-3-1-6-3-8l1-9-5 4h-5l-5-4 1 8z" transform="translate(8 -44)" className="fill-ink" />

      {/* The entrance */}
      <path d="M248 740v-66a52 52 0 0 1 104 0v66z" className={cn(shine, open ? 'fill-[#f6d98a]' : 'fill-ink')} />
      <path d="M300 622v118" strokeWidth={3} className="stroke-plum" />
      <circle cx={291} cy={690} r={3.5} className="fill-brass" />
      <circle cx={309} cy={690} r={3.5} className="fill-brass" />
      {[226, 374].map(x => (
        <g key={x}>
          <rect x={x - 2} y={676} width={4} height={18} className="fill-ink" />
          <circle cx={x} cy={672} r={8} className="fill-[#f6d98a]" />
        </g>
      ))}

      {/* The street, which the open door lights up */}
      <rect y={740} width={600} height={60} className="fill-ink" />
      <path d="M248 740h104l60 60H188z" className={cn('fill-[#f6d98a]', shine, open ? 'opacity-25' : 'opacity-0')} />
      {[[62, 690], [520, 676], [566, 704]].map(([x, top]) => (
        <g key={x}>
          <rect x={x - 3} y={top + 20} width={6} height={740 - top - 20} className="fill-ink" />
          <ellipse cx={x} cy={top} rx={28} ry={42} fill="#23492f" />
        </g>
      ))}
    </svg>
  )
}
