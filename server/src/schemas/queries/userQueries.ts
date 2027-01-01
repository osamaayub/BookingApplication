import bcrypt from 'bcryptjs'
import { GraphQLID, GraphQLList, GraphQLNonNull, GraphQLString } from 'graphql'
import User from '../../models/User'
import { checkNotBlocked, requireAdmin, requireSelfOrAdmin } from '../../utils/access'
import { withTokens } from '../../utils/session'
import { field, type IdArgs } from '../field'
import { UserType } from '../Type'

interface LoginArgs {
    email: string
    password: string
}

export const login = field<LoginArgs>({
    type: UserType,
    args: {
        email: { type: new GraphQLNonNull(GraphQLString) },
        password: { type: new GraphQLNonNull(GraphQLString) }
    },
    async resolve(parent, { email, password }) {
        const user = await User.findOne({ email })
        if (!user) throw new Error('User does not exist.')
        if (!await bcrypt.compare(password, user.password)) throw new Error('Password is incorrect.')
        checkNotBlocked(user)
        return withTokens(user)
    }
})

export const getUser = field<IdArgs>({
    type: UserType,
    args: { id: { type: new GraphQLNonNull(GraphQLID) } },
    async resolve(parent, { id }, req) {
        await requireSelfOrAdmin(req, id)
        return User.findById(id)
    }
})

export const getAllUsers = field({
    type: new GraphQLList(UserType),
    async resolve(parent, args, req) {
        await requireAdmin(req)
        return User.find({ isManager: false })
    }
})
