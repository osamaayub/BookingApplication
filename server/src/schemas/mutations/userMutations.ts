import bcrypt from 'bcryptjs'
import { GraphQLID, GraphQLNonNull, GraphQLString } from 'graphql'
import User from '../../models/User'
import { withTokens } from '../../utils/session'
import { ACCESS_TOKEN_EXP, createTokens, readRefreshToken, REFRESH_TOKEN_EXP } from '../../utils/tokens'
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

const requireId = (id: string): void => {
    if (!id) throw new Error('ID is not given.')
}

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
        return new User({
            name,
            username,
            dob,
            email,
            password: await bcrypt.hash(password, 12),
            ...createTokens(email),
            accessTokenExp: ACCESS_TOKEN_EXP,
            refreshTokenExp: REFRESH_TOKEN_EXP
        }).save()
    }
})

export const generateToken = field<{ refreshToken: string }>({
    type: UserType,
    args: { refreshToken: { type: new GraphQLNonNull(GraphQLString) } },
    async resolve(parent, { refreshToken }) {
        if (!refreshToken) throw new Error('Not a refresh token.')
        const user = await User.findOne({ email: readRefreshToken(refreshToken) })
        if (!user) throw new Error('User does not exist.')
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
    resolve(parent, { id, name, email, dob }) {
        requireId(id)
        return User.findByIdAndUpdate(id, { name, email, dob }, { new: true })
    }
})

export const deleteAccount = field<IdArgs>({
    type: UserType,
    args: idArg,
    resolve(parent, { id }) {
        requireId(id)
        return User.findByIdAndRemove(id)
    }
})

export const makeManager = field<IdArgs>({
    type: UserType,
    args: idArg,
    resolve(parent, { id }) {
        requireId(id)
        return User.findByIdAndUpdate(id, { isManager: true }, { new: true })
    }
})

export const blockUser = field<IdArgs>({
    type: UserType,
    args: idArg,
    resolve(parent, { id }) {
        requireId(id)
        return User.findByIdAndUpdate(id, { isBlocked: true }, { new: true })
    }
})
