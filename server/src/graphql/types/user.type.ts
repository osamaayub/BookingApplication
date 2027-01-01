import { GraphQLBoolean, GraphQLID, GraphQLObjectType, GraphQLString } from 'graphql'
import type { UserDocument } from '../../models'
import type { AuthRequest, Session } from '../../security'
import { GraphQLDate } from './date.scalar'

type UserSource = UserDocument | Session

// Only the answer to signing in has tokens. A user read from the database never does.
const isSession = (user: UserSource): user is Session => 'accessToken' in user

// Hotels and bookings show a few details of their users. The rest is only for the user.
const onlyForSelf = <Key extends keyof UserSource>(key: Key) => (user: UserSource, args: unknown, req?: AuthRequest) =>
    (isSession(user) || String(user._id) === req?.userId ? user[key] : null)

export const UserType = new GraphQLObjectType<UserSource, AuthRequest>({
    name: 'User',
    fields: () => ({
        id: { type: GraphQLID },
        username: { type: GraphQLString },
        name: { type: GraphQLString },
        email: { type: GraphQLString },
        dob: { type: GraphQLDate, resolve: onlyForSelf('dob') },
        accessToken: { type: GraphQLString },
        refreshToken: { type: GraphQLString },
        accessTokenExp: { type: GraphQLString },
        refreshTokenExp: { type: GraphQLString },
        isManager: { type: GraphQLBoolean },
        isAdmin: { type: GraphQLBoolean },
        isBlocked: { type: GraphQLBoolean, resolve: onlyForSelf('isBlocked') },
        joined: { type: GraphQLDate }
    })
})
