import mongoose, { Schema, type HydratedDocument, type Types } from 'mongoose'

export interface IHotel {
    image?: string | null
    name: string
    description: string
    manager: Types.ObjectId
    rooms: Types.Array<Types.ObjectId>
    addedOn: Date
    location: string
    ratings: number | null
    totalRooms: number
    /** Room number to the name of the room type that uses it. */
    roomsMap: Types.Map<string>
}

export type HotelDocument = HydratedDocument<IHotel>

const HotelSchema = new Schema<IHotel>({
    image: String,
    name: String,
    description: String,
    manager: { type: Schema.Types.ObjectId, required: true, ref: 'User' },
    rooms: [{ type: Schema.Types.ObjectId, ref: 'Room' }],
    addedOn: { type: Date, default: Date.now },
    location: String,
    ratings: { type: Number, default: null },
    totalRooms: Number,
    roomsMap: { type: Map, of: String, required: true }
})

export default mongoose.model<IHotel>('Hotel', HotelSchema)
