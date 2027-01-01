import { GraphQLList, GraphQLNonNull, GraphQLString } from 'graphql'
import { field, GraphQLDate, idArgs, UserType, type IdArgs } from '../../graphql'
import { requireAdmin, requireSelfOrAdmin } from '../../security'
import * as userService from './user.service'

export const userQueries = {
    getUser: field<IdArgs>({
        type: UserType,
        args: idArgs,
        async resolve(parent, { id }, req) {
            await requireSelfOrAdmin(req, id)
            return userService.findUser(id)
        }
    }),

    getAllUsers: field({
        type: new GraphQLList(UserType),
        async resolve(parent, args, req) {
            await requireAdmin(req)
            return userService.listGuests()
        }
    })
}

export const userMutations = {
    updateProfile: field<userService.Profile & IdArgs>({
        type: UserType,
        args: {
            ...idArgs,
            name: { type: new GraphQLNonNull(GraphQLString) },
            email: { type: new GraphQLNonNull(GraphQLString) },
            dob: { type: new GraphQLNonNull(GraphQLDate) }
        },
        async resolve(parent, { id, ...profile }, req) {
            await requireSelfOrAdmin(req, id)
            return userService.updateProfile(id, profile)
        }
    }),

    deleteAccount: field<IdArgs>({
        type: UserType,
        args: idArgs,
        async resolve(parent, { id }, req) {
            await requireSelfOrAdmin(req, id)
            return userService.deleteUser(id)
        }
    }),

    makeManager: field<IdArgs>({
        type: UserType,
        args: idArgs,
        async resolve(parent, { id }, req) {
            const caller = await requireSelfOrAdmin(req, id)
            // Users become managers by adding a hotel. Admins can make anyone a manager.
            if (!caller.isAdmin && !await userService.ownsHotel(id)) throw new Error('Please add a hotel first.')
            return userService.makeManager(id)
        }
    }),

    blockUser: field<IdArgs>({
        type: UserType,
        args: idArgs,
        async resolve(parent, { id }, req) {
            await requireAdmin(req)
            return userService.blockUser(id)
        }
    })
}
