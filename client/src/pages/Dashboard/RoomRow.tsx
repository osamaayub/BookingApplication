import { useMutation } from '@apollo/client'
import { Eye, SquarePen, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { cn, IconButton } from '../../components/ui'
import { DELETE_ROOM } from '../../graphql/mutations/roomMutations'
import { GET_HOTEL } from '../../graphql/queries/hotelQueries'
import type { Room } from '../../types'
import { getDate, getEasyDate } from '../../utils/format'
import { notify } from '../../utils/notify'

/** Five columns, or only the name and the buttons on phones. */
export const rowClass = 'grid grid-cols-5 items-center max-[700px]:grid-cols-[0.5fr_1fr]'
export const wideOnly = 'max-[700px]:hidden'

interface Props {
  room: Room
  onEdit: () => void
}

const RoomRow = ({ room, onEdit }: Props) => {
  const navigate = useNavigate()
  const [deleteRoom, { loading }] = useMutation(DELETE_ROOM, {
    variables: { id: room.id },
    refetchQueries: [GET_HOTEL],
    awaitRefetchQueries: true
  })

  const remove = () => deleteRoom()
    .then(() => notify.success('Room deleted successfully'))
    .catch(notify.error)

  return (
    <li className={cn(rowClass, 'mb-2.5 h-[58px] rounded-md border border-[#d2d2d2] px-2.5 py-2 text-center', loading && 'opacity-50')}>
      <p className="truncate text-left">{room.name}</p>
      <p className={wideOnly}>{room.price}</p>
      <p className={wideOnly}>{room.occupancy}</p>
      <p className={wideOnly} title={getEasyDate(room.addedOn)}>{getDate(room.addedOn)}</p>
      <div className="flex items-center justify-center max-[700px]:justify-end">
        <IconButton aria-label={`Edit ${room.name}`} disabled={loading} onClick={onEdit}><SquarePen size={20} /></IconButton>
        <IconButton aria-label={`View ${room.name}`} disabled={loading} onClick={() => navigate(`/hotel/${room.hotel.id}`, { state: { view: 'manager' } })}><Eye size={20} /></IconButton>
        <IconButton aria-label={`Delete ${room.name}`} disabled={loading} onClick={remove}><Trash2 className="text-[#ff6464]" /></IconButton>
      </div>
    </li>
  )
}

export default RoomRow
