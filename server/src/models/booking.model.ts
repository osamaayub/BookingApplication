import mongoose, { Schema, type HydratedDocument, type Types } from 'mongoose'

export interface IBooking {
    from: Date
    to: Date
    days: number
    roomNumbers: number[]
    bookedOn: Date
    paid: boolean
    chargeId?: string
    amount: number
    location: string
    numOfPeople: number
    bookedBy: Types.ObjectId
    people: { children: number; adults: number }
    room: Types.ObjectId
    hotel: Types.ObjectId
}

export type BookingDocument = HydratedDocument<IBooking>

const BookingSchema = new Schema<IBooking>({
    from: Date,
    to: Date,
    days: Number,
    roomNumbers: [Number],
    bookedOn: { type: Date, default: Date.now },
    paid: Boolean,
    chargeId: String,
    amount: Number,
    location: String,
    numOfPeople: Number,
    bookedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    people: { children: Number, adults: Number },
    room: { type: Schema.Types.ObjectId, ref: 'Room' },
    hotel: { type: Schema.Types.ObjectId, ref: 'Hotel' }
})

export default mongoose.model<IBooking>('Booking', BookingSchema)
