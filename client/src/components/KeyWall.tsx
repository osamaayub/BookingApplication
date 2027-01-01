import { KeyTag } from './KeyRack'

// Missing keys belong to guests. Fixed, so the wall looks the same on every visit.
const OUT = new Set([103, 107, 112, 204, 209, 211, 301, 306, 308, 402, 405, 410])
const rows = [1, 2, 3, 4].map(floor => Array.from({ length: 12 }, (_, i) => floor * 100 + i + 1))

/** The wall of keys behind a hotel's front desk. Only decoration. */
export const KeyWall = () => (
  <div aria-hidden className="space-y-6">
    {rows.map(row => (
      <div key={row[0]} className="flex gap-4 border-t-[6px] border-plum">
        {row.map(number => (
          <span key={number} className="relative h-[84px] w-12 shrink-0 pt-4">
            <span className="absolute top-0 left-1/2 h-5 w-0.5 -translate-x-1/2 bg-brass/60" />
            {!OUT.has(number) && <KeyTag number={number} className="w-12 border-brass" />}
          </span>
        ))}
      </div>
    ))}
  </div>
)
