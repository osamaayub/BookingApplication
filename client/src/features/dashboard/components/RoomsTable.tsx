import { useMutation } from '@apollo/client'
import { SquarePen, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { ConfirmModal, IconButton } from '@/components/ui'
import { DELETE_ROOM, GET_HOTEL } from '@/features/hotels'
import { notify } from '@/lib'
import type { Room } from '@/types'
import { formatMoney } from '@/utils'

interface Props {
  rooms: Room[]
  onEdit: (room: Room) => void
}

export const RoomsTable = ({ rooms, onEdit }: Props) => {
  const [deleting, setDeleting] = useState<Room | null>(null)
  const [deleteRoom, { loading }] = useMutation(DELETE_ROOM, { refetchQueries: [GET_HOTEL], awaitRefetchQueries: true })

  const remove = (room: Room) => deleteRoom({ variables: { id: room.id } })
    .then(() => notify.success('Room deleted'))
    .catch(notify.error)
    .finally(() => setDeleting(null))

  return (
    <>
      {deleting && (
        <ConfirmModal
          title={`Delete ${deleting.name}?`}
          text="Its bookings are deleted too, and its keys can be used for another room. This cannot be undone."
          action="Delete room"
          dismiss="Keep room"
          busy={loading}
          onConfirm={() => remove(deleting)}
          onClose={() => setDeleting(null)}
        />
      )}
      <table className="w-full text-left">
        <thead className="border-b border-line text-sm text-muted">
          <tr>
            <th className="py-2.5 font-medium">Room</th>
            <th className="py-2.5 font-medium max-sm:hidden">Keys</th>
            <th className="py-2.5 text-right font-medium max-sm:hidden">Sleeps</th>
            <th className="py-2.5 text-right font-medium">Price</th>
            <th className="w-24"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {rooms.map(room => (
            <tr key={room.id} className="border-b border-line">
              <td className="py-3.5 pr-4 font-semibold">{room.name}</td>
              <td className="type-narrow pr-4 text-lg max-sm:hidden">{[...room.roomNumbers].sort((a, b) => a - b).join(', ')}</td>
              <td className="text-right tabular-nums max-sm:hidden">{room.occupancy}</td>
              <td className="text-right whitespace-nowrap tabular-nums">{formatMoney(room.price)}</td>
              <td className="pl-3 text-right whitespace-nowrap">
                <IconButton aria-label={`Edit ${room.name}`} onClick={() => onEdit(room)}><SquarePen size={18} /></IconButton>
                <IconButton aria-label={`Delete ${room.name}`} onClick={() => setDeleting(room)}><Trash2 size={18} /></IconButton>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
