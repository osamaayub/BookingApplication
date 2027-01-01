import mongoose, { Schema, type HydratedDocument, type Types } from 'mongoose'

export interface IRoomImage {
    url?: string | null
    uuid?: string | null
}

export interface IRoom {
    images: IRoomImage[]
    name: string
    description: string
    occupancy: number
    others: string[]
    hotel: Types.ObjectId
    price: number
    addedOn: Date
    ratings: number | null
    bookings: Types.Array<Types.ObjectId>
    roomNumbers: number[]
}

export type RoomDocument = HydratedDocument<IRoom>

const RoomSchema = new Schema<IRoom>({
    images: [{ url: String, uuid: String }],
    name: String,
    description: String,
    occupancy: Number,
    others: [String],
    hotel: { type: Schema.Types.ObjectId, ref: 'Hotel' },
    price: Number,
    addedOn: { type: Date, default: Date.now },
    ratings: { type: Number, default: null },
    bookings: [{ type: Schema.Types.ObjectId, ref: 'Booking' }],
    roomNumbers: [Number]
})

export default mongoose.model<IRoom>('Room', RoomSchema)
