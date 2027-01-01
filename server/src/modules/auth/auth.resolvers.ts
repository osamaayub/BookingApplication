import { GraphQLNonNull, GraphQLString } from 'graphql'
import { field, GraphQLDate, UserType } from '../../graphql'
import * as authService from './auth.service'

const credentialArgs = {
    email: { type: new GraphQLNonNull(GraphQLString) },
    password: { type: new GraphQLNonNull(GraphQLString) }
}

export const authQueries = {
    login: field<authService.Credentials>({
        type: UserType,
        args: credentialArgs,
        resolve: (parent, credentials) => authService.login(credentials)
    })
}

export const authMutations = {
    createUser: field<authService.NewUser>({
        type: UserType,
        args: {
            name: { type: new GraphQLNonNull(GraphQLString) },
            username: { type: new GraphQLNonNull(GraphQLString) },
            dob: { type: new GraphQLNonNull(GraphQLDate) },
            ...credentialArgs
        },
        resolve: (parent, details) => authService.register(details)
    }),

    generateToken: field<{ refreshToken: string }>({
        type: UserType,
        args: { refreshToken: { type: new GraphQLNonNull(GraphQLString) } },
        resolve(parent, { refreshToken }) {
            if (!refreshToken) throw new Error('Not a refresh token.')
            return authService.refreshSession(refreshToken)
        }
    })
}
