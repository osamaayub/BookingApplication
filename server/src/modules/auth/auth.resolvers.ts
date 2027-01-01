import { GraphQLBoolean, GraphQLNonNull, GraphQLString } from 'graphql'
import { field, GraphQLDate, UserType } from '../../graphql'
import * as authService from './auth.service'
import * as passwordService from './password.service'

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

    requestPasswordReset: field<{ email: string }>({
        type: GraphQLBoolean,
        description: 'Emails a link for choosing a new password. Gives the same answer when no account has this email.',
        args: { email: { type: new GraphQLNonNull(GraphQLString) } },
        async resolve(parent, { email }) {
            await passwordService.requestReset(email)
            return true
        }
    }),

    resetPassword: field<{ token: string; password: string }>({
        type: GraphQLBoolean,
        args: {
            token: { type: new GraphQLNonNull(GraphQLString) },
            password: { type: new GraphQLNonNull(GraphQLString) }
        },
        async resolve(parent, { token, password }) {
            await passwordService.resetPassword(token, password)
            return true
        }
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
