import { useQuery } from '@apollo/client'
import { Link } from 'react-router-dom'
import { KeyWall, Photo } from '@/components'
import { usePageTitle } from '@/components/layout'
import { ButtonLink, EmptyState, Muted, Page, SectionTitle } from '@/components/ui'
import { getSession } from '@/lib'
import { formatMoney, lowestPrice } from '@/utils'
import { GET_PLACES } from '../api/search.api'
import { SearchForm } from '../components/SearchForm'

export const HomePage = () => {
  usePageTitle('Find a hotel')
  const { data } = useQuery(GET_PLACES, { fetchPolicy: 'cache-and-network' })
  const hotels = data?.getAllHotels

  return (
    <>
      <div className="relative overflow-hidden bg-plum-dark">
        <div className="absolute inset-y-0 left-[max(52%,calc(50%-20px))] pt-10 max-md:top-[150px] max-md:left-5 max-md:pt-0"><KeyWall /></div>
        <div className="relative mx-auto flex h-[420px] max-w-[1120px] items-center px-5 pb-16 max-md:h-[320px] max-md:items-start max-md:pt-9">
          <h1 className="type-wide max-w-[10ch] text-[clamp(2.5rem,6vw,4.25rem)] leading-[1.02] font-bold text-white">
            Find a room, pick your key
          </h1>
        </div>
      </div>
      <Page className="pt-0 max-sm:pt-0">
        <SearchForm className="relative z-10 -mt-14 shadow-panel" />
        {hotels && (
          <section className="mt-14">
            {hotels.length > 0 ? (
              <>
                <SectionTitle>Hotels you can book</SectionTitle>
                <ul className="mt-5 grid grid-cols-3 gap-x-6 gap-y-9 max-md:grid-cols-2 max-sm:grid-cols-1">
                  {hotels.map(({ id, name, image, location, rooms }) => {
                    const price = lowestPrice(rooms.map(room => room.price))
                    return (
                      <li key={id}>
                        <Link to={`/hotel/${id}`} className="group block rounded-md">
                          <Photo src={image} alt={name} className="h-48" />
                          <p className="mt-3 text-lg font-semibold group-hover:underline">{name}</p>
                          <Muted>{location}{price !== null && `, from ${formatMoney(price)}`}</Muted>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </>
            ) : (
              <EmptyState title="No hotels to book yet" text="Do you run a hotel? Add it with its rooms, and guests can book it here.">
                <ButtonLink to={getSession()?.isManager ? '/dashboard' : '/profile'}>Add your hotel</ButtonLink>
              </EmptyState>
            )}
          </section>
        )}
      </Page>
    </>
  )
}
