import { User } from '../../models'
import { findHotelOfManager } from '../hotels'

export interface Profile {
    name: string
    email: string
    dob: Date
}

export const findUser = (id: string) => User.findById(id)

/** Everyone who does not manage a hotel. */
export const listGuests = () => User.find({ isManager: false })

export const updateProfile = async (id: string, { name, email, dob }: Profile) => {
    const owner = await User.findOne({ email })
    if (owner && owner._id.toString() !== id) throw new Error('This email is already used.')
    // A reset link that was sent to the old email stops working.
    return User.findByIdAndUpdate(id, { name, email, dob, resetTokenHash: null }, { new: true })
}

export const deleteUser = (id: string) => User.findByIdAndRemove(id)

export const ownsHotel = async (id: string): Promise<boolean> => await findHotelOfManager(id) !== null

export const makeManager = (id: string) => User.findByIdAndUpdate(id, { isManager: true }, { new: true })

export const blockUser = (id: string) => User.findByIdAndUpdate(id, { isBlocked: true }, { new: true })
