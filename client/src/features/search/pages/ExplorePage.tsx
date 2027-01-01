import { useQuery } from '@apollo/client'
import { useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { usePageTitle } from '@/components/layout'
import { ButtonLink, EmptyState, ErrorMessage, Loader, Muted, Page, PageTitle, Select } from '@/components/ui'
import type { Hotel, Stay } from '@/types'
import { formatStay, lowestPrice, plural } from '@/utils'
import { GET_PLACES, SEARCH_HOTELS } from '../api/search.api'
import { HotelRow } from '../components/HotelRow'
import { SearchForm } from '../components/SearchForm'
import { explorePath } from '../utils/explorePath'
import { countPeople } from '../utils/stay'

type Result = { hotel: Hotel; rooms: number }

const price = ({ hotel }: Result): number => lowestPrice(hotel.rooms.map(room => room.price)) ?? Infinity

const orders = {
  free: { label: 'Most free rooms', compare: (a: Result, b: Result) => b.rooms - a.rooms },
  cheap: { label: 'Lowest price', compare: (a: Result, b: Result) => price(a) - price(b) },
  name: { label: 'Name', compare: (a: Result, b: Result) => a.hotel.name.localeCompare(b.hotel.name) }
}

export const ExplorePage = () => {
  const { location: place = '', checkIn = '', checkOut = '', people = '1' } = useParams()
  usePageTitle(`Hotels in ${place}`)
  const state = useLocation().state as Stay | null
  const [order, setOrder] = useState<keyof typeof orders>('free')

  // A shared link has no state. Its address only has the total, so everyone counts as an adult.
  const stay: Stay = state ?? { from: checkIn, to: checkOut, people: { children: 0, adults: Number(people) } }

  const { data, loading, error } = useQuery(SEARCH_HOTELS, {
    variables: { location: place, from: checkIn, to: checkOut, occupancy: Number(people) },
    fetchPolicy: 'cache-and-network'
  })
  const places = useQuery(GET_PLACES).data?.getAllHotels.map(hotel => hotel.location) ?? []
  const results = data && [...data.searchHotels].sort(orders[order].compare)

  return (
    <Page>
      <SearchForm key={`${place}${checkIn}${checkOut}${people}`} place={place} stay={stay} />
      {error && <div className="mt-8"><ErrorMessage message={error.message} /></div>}
      {loading && !results && <Loader />}
      {results && results.length > 0 && (
        <>
          <div className="mt-10 mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <PageTitle>{plural(results.length, 'hotel')} in {results[0].hotel.location}</PageTitle>
              <Muted className="mt-1">{formatStay(stay.from, stay.to)}, {plural(countPeople(stay.people), 'guest')}</Muted>
            </div>
            <label className="flex items-center gap-2.5 text-[15px] text-muted">
              Sort by
              <Select value={order} onChange={e => setOrder(e.target.value as keyof typeof orders)}>
                {Object.entries(orders).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
              </Select>
            </label>
          </div>
          <ul className="border-b border-line">
            {results.map(({ hotel, rooms }) => <HotelRow key={hotel.id} hotel={hotel} freeRooms={rooms} stay={stay} />)}
          </ul>
        </>
      )}
      {results?.length === 0 && (
        <div className="mt-10">
          <EmptyState
            title={`No hotels in ${place} yet`}
            text={places.length > 0 ? 'Check the spelling, or try a city that has hotels:' : 'Check the spelling, or try another city.'}
          >
            {[...new Set(places)].slice(0, 6).map(name => (
              <ButtonLink key={name} to={explorePath(name, stay)} state={stay} variant="secondary">{name}</ButtonLink>
            ))}
          </EmptyState>
        </div>
      )}
    </Page>
  )
}
