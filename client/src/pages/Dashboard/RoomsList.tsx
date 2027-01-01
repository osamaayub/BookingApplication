import { useState } from 'react'
import SearchBar from '../../components/SearchBar/SearchBar'
import { cn, Text } from '../../components/ui'
import type { Room } from '../../types'
import RoomRow, { rowClass, wideOnly } from './RoomRow'

interface Props {
  rooms: Room[]
  onEdit: (room: Room) => void
}

const RoomsList = ({ rooms, onEdit }: Props) => {
  const [query, setQuery] = useState('')
  const found = rooms.filter(room => room.name.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="max-[1000px]:mt-5">
      <SearchBar query={query} setQuery={setQuery} placeholder="Search rooms by names..." />
      <div className={cn(rowClass, 'mt-5 p-2.5 text-center font-bold')}>
        <p className="text-left">Room Name</p>
        <p className={wideOnly}>Price</p>
        <p className={wideOnly}>Occupancy</p>
        <p className={wideOnly}>Added On</p>
        <p>Actions</p>
      </div>
      <ul>{found.map(room => <RoomRow key={room.id} room={room} onEdit={() => onEdit(room)} />)}</ul>
      {found.length === 0 && <Text className="mt-5 text-center">No Rooms</Text>}
    </div>
  )
}

export default RoomsList
