import { useQuery } from '@apollo/client'
import { Search } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, cn, Field, Input } from '@/components/ui'
import type { Stay } from '@/types'
import { GET_PLACES } from '../api/search.api'
import { explorePath } from '../utils/explorePath'
import { defaultStay } from '../utils/stay'
import { StayFields } from './StayFields'

interface Props {
  place?: string
  stay?: Stay
  className?: string
}

export const SearchForm = ({ place = '', stay: initial, className }: Props) => {
  const id = useId()
  const navigate = useNavigate()
  const { data } = useQuery(GET_PLACES)
  const [location, setLocation] = useState(place)
  const [stay, setStay] = useState(initial ?? defaultStay)

  const search = (e: FormEvent) => {
    e.preventDefault()
    navigate(explorePath(location.trim(), stay), { state: stay })
  }

  return (
    <form
      onSubmit={search}
      className={cn('grid grid-cols-[1.5fr_1fr_1fr_1fr_auto] items-end gap-4 rounded-lg border border-line bg-white p-5 max-lg:grid-cols-3 max-sm:grid-cols-2', className)}
    >
      <Field label="Where" id={`${id}-place`} className="max-lg:col-span-full">
        <Input id={`${id}-place`} list={`${id}-places`} placeholder="City, like Lahore" value={location} onChange={e => setLocation(e.target.value)} required />
        <datalist id={`${id}-places`}>
          {[...new Set(data?.getAllHotels.map(hotel => hotel.location))].map(name => <option key={name} value={name} />)}
        </datalist>
      </Field>
      <StayFields stay={stay} onChange={setStay} />
      <Button type="submit" className="max-lg:col-span-full max-sm:col-span-1"><Search size={18} />Search</Button>
    </form>
  )
}
