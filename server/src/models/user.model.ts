import mongoose, { Schema, type HydratedDocument } from 'mongoose'

export interface IUser {
    name: string
    username: string
    email: string
    password: string
    dob: Date
    isAdmin: boolean
    isManager: boolean
    isBlocked: boolean
    joined: Date
    /** Sessions from before this time no longer work. */
    passwordChangedAt?: Date | null
    resetTokenHash?: string | null
    resetExpires?: Date | null
}

export type UserDocument = HydratedDocument<IUser>

const UserSchema = new Schema<IUser>({
    name: String,
    username: String,
    email: String,
    password: String,
    dob: Date,
    isAdmin: { type: Boolean, default: false },
    isManager: { type: Boolean, default: false },
    isBlocked: { type: Boolean, default: false },
    joined: { type: Date, default: Date.now },
    passwordChangedAt: Date,
    resetTokenHash: String,
    resetExpires: Date
})

export default mongoose.model<IUser>('User', UserSchema)
