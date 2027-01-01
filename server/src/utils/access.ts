import type { AuthRequest } from '../middlewares/isAuth'
import type { BookingDocument } from '../models/Booking'
import Hotel, { type HotelDocument } from '../models/Hotel'
import User, { type UserDocument } from '../models/User'

// The client gets a new access token when it sees this exact message.
const SIGNED_OUT = 'Unauthenticated user!'
const NOT_ALLOWED = 'You are not allowed to do this.'

const sameId = (a: unknown, b: unknown): boolean => String(a) === String(b)

export const checkNotBlocked = (user: UserDocument): void => {
    if (user.isBlocked) throw new Error('This account is blocked.')
}

/** The signed-in user. Read from the database each time, so a block or role change applies at once. */
export const requireUser = async (req: AuthRequest): Promise<UserDocument> => {
    const user = req?.userId ? await User.findById(req.userId) : null
    if (!user) throw new Error(SIGNED_OUT)
    checkNotBlocked(user)
    return user
}

export const requireAdmin = async (req: AuthRequest): Promise<UserDocument> => {
    const user = await requireUser(req)
    if (!user.isAdmin) throw new Error(NOT_ALLOWED)
    return user
}

/** Allows only the user with this ID. */
export const requireSelf = async (req: AuthRequest, userId: string): Promise<UserDocument> => {
    const user = await requireUser(req)
    if (!sameId(user._id, userId)) throw new Error(NOT_ALLOWED)
    return user
}

export const requireSelfOrAdmin = async (req: AuthRequest, userId: string): Promise<UserDocument> => {
    const user = await requireUser(req)
    if (!user.isAdmin && !sameId(user._id, userId)) throw new Error(NOT_ALLOWED)
    return user
}

const managesHotel = (user: UserDocument, hotel: HotelDocument | null): boolean =>
    user.isAdmin || (hotel !== null && sameId(hotel.manager, user._id))

/** Returns the hotel when the signed-in user manages it. */
export const requireHotelManager = async (req: AuthRequest, hotelId: unknown): Promise<HotelDocument> => {
    const user = await requireUser(req)
    const hotel = await Hotel.findById(hotelId)
    if (!hotel) throw new Error('Hotel not found.')
    if (!managesHotel(user, hotel)) throw new Error(NOT_ALLOWED)
    return hotel
}

/** Allows the guest who made the booking and the manager of its hotel. */
export const requireBookingAccess = async (req: AuthRequest, booking: BookingDocument): Promise<void> => {
    const user = await requireUser(req)
    if (sameId(booking.bookedBy, user._id)) return
    if (!managesHotel(user, await Hotel.findById(booking.hotel))) throw new Error(NOT_ALLOWED)
}
