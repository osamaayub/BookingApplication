import bcrypt from 'bcryptjs'
import { GraphQLID, GraphQLNonNull, GraphQLString } from 'graphql'
import Hotel from '../../models/Hotel'
import User from '../../models/User'
import { requireAdmin, requireSelfOrAdmin } from '../../utils/access'
import { withTokens } from '../../utils/session'
import { readRefreshToken } from '../../utils/tokens'
import { field, type IdArgs } from '../field'
import GraphQLDate from '../GraphQLDate'
import { UserType } from '../Type'

interface CreateUserArgs {
    name: string
    username: string
    dob: Date
    email: string
    password: string
}

interface UpdateProfileArgs extends IdArgs {
    name: string
    email: string
    dob: Date
}

const idArg = { id: { type: new GraphQLNonNull(GraphQLID) } }

export const createUser = field<CreateUserArgs>({
    type: UserType,
    args: {
        name: { type: new GraphQLNonNull(GraphQLString) },
        username: { type: new GraphQLNonNull(GraphQLString) },
        dob: { type: new GraphQLNonNull(GraphQLDate) },
        email: { type: new GraphQLNonNull(GraphQLString) },
        password: { type: new GraphQLNonNull(GraphQLString) }
    },
    async resolve(parent, { name, username, dob, email, password }) {
        if (await User.findOne({ email })) throw new Error('User already exists.')
        const user = new User({ name, username, dob, email, password: await bcrypt.hash(password, 12) })
        const session = withTokens(user) // First, so no account is saved when tokens cannot be made.
        await user.save()
        return session
    }
})

export const generateToken = field<{ refreshToken: string }>({
    type: UserType,
    args: { refreshToken: { type: new GraphQLNonNull(GraphQLString) } },
    async resolve(parent, { refreshToken }) {
        if (!refreshToken) throw new Error('Not a refresh token.')
        const user = await User.findById(readRefreshToken(refreshToken))
        if (!user || user.isBlocked) throw new Error('Unauthorized!')
        return withTokens(user)
    }
})

export const updateProfile = field<UpdateProfileArgs>({
    type: UserType,
    args: {
        ...idArg,
        name: { type: new GraphQLNonNull(GraphQLString) },
        email: { type: new GraphQLNonNull(GraphQLString) },
        dob: { type: new GraphQLNonNull(GraphQLDate) }
    },
    async resolve(parent, { id, name, email, dob }, req) {
        await requireSelfOrAdmin(req, id)
        const owner = await User.findOne({ email })
        if (owner && owner._id.toString() !== id) throw new Error('This email is already used.')
        return User.findByIdAndUpdate(id, { name, email, dob }, { new: true })
    }
})

export const deleteAccount = field<IdArgs>({
    type: UserType,
    args: idArg,
    async resolve(parent, { id }, req) {
        await requireSelfOrAdmin(req, id)
        return User.findByIdAndRemove(id)
    }
})

export const makeManager = field<IdArgs>({
    type: UserType,
    args: idArg,
    async resolve(parent, { id }, req) {
        const caller = await requireSelfOrAdmin(req, id)
        // Users become managers by adding a hotel. Admins can make anyone a manager.
        if (!caller.isAdmin && !await Hotel.findOne({ manager: id })) throw new Error('Please add a hotel first.')
        return User.findByIdAndUpdate(id, { isManager: true }, { new: true })
    }
})

export const blockUser = field<IdArgs>({
    type: UserType,
    args: idArg,
    async resolve(parent, { id }, req) {
        await requireAdmin(req)
        return User.findByIdAndUpdate(id, { isBlocked: true }, { new: true })
    }
})
