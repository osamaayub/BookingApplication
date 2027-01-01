import { Search } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import type { People, SearchParams } from '../../types'
import { notify } from '../../utils/notify'
import DateField from '../DateField'
import { Button, cn, FormTitle, Input, Label } from '../ui'
import SelectOccupancy from './SelectOccupancy'

interface Props {
  params?: SearchParams
  className?: string
}

const SearchBox = ({ params, className }: Props) => {
  const [checkIn, setCheckIn] = useState(params ? new Date(params.from) : new Date())
  const [checkOut, setCheckOut] = useState(params ? new Date(params.to) : new Date())
  const [location, setLocation] = useState(params?.location ?? '')
  const [people, setPeople] = useState<People>(params?.people ?? { children: 0, adults: 0 })
  const navigate = useNavigate()

  const handleSearch = (e: FormEvent) => {
    e.preventDefault()
    const total = people.children + people.adults
    if (total === 0) {
      notify.warning('Please enter number of people.')
      return
    }
    const search: SearchParams = { from: checkIn.toISOString(), to: checkOut.toISOString(), people, location }
    navigate(`/explore/${encodeURIComponent(location)}/${search.from}/${search.to}/${total}`, { state: search })
  }

  return (
    <div className={cn('z-[9999] rounded-[10px] p-5 shadow-box', className)}>
      <FormTitle className="text-xl text-black">Travel where you want</FormTitle>
      <form onSubmit={handleSearch}>
        <Input placeholder="Enter location" value={location} onChange={e => setLocation(e.target.value)} required />
        <div className="mt-5 flex items-center gap-3">
          <div className="w-full">
            <Label>Check-In</Label>
            <DateField label="Check-in date" value={checkIn} onChange={setCheckIn} />
          </div>
          <div className="w-full">
            <Label>Check-Out</Label>
            <DateField label="Check-out date" value={checkOut} onChange={setCheckOut} />
          </div>
          <div className="w-full">
            <Label>Guests</Label>
            <SelectOccupancy count={people} setCount={setPeople} />
          </div>
          <Button type="submit" aria-label="Search" className="mt-[26px] flex h-10 w-10 shrink-0 items-center justify-center rounded p-0 max-[700px]:hidden">
            <Search size={22} />
          </Button>
        </div>
        <Button type="submit" className="mt-4 hidden w-full items-center justify-center max-[700px]:flex">
          <Search size={22} aria-label="Search" />
        </Button>
      </form>
    </div>
  )
}

export default SearchBox
