import mongoose, { Schema, type HydratedDocument } from 'mongoose'

export interface IUser {
    name: string
    username: string
    email: string
    password: string
    dob: Date
    accessToken: string
    refreshToken: string
    accessTokenExp: string
    refreshTokenExp: string
    isAdmin: boolean
    isManager: boolean
    isBlocked: boolean
    joined: Date
}

export type UserDocument = HydratedDocument<IUser>

const UserSchema = new Schema<IUser>({
    name: String,
    username: String,
    email: String,
    password: String,
    dob: Date,
    accessToken: String,
    refreshToken: String,
    accessTokenExp: String,
    refreshTokenExp: String,
    isAdmin: { type: Boolean, default: false },
    isManager: { type: Boolean, default: false },
    isBlocked: { type: Boolean, default: false },
    joined: { type: Date, default: Date.now }
})

export default mongoose.model<IUser>('User', UserSchema)
