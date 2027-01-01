import { GraphQLObjectType, GraphQLSchema } from 'graphql'
import {
    authMutations,
    authQueries,
    bookingMutations,
    bookingQueries,
    hotelMutations,
    hotelQueries,
    paymentMutations,
    roomMutations,
    roomQueries,
    userMutations,
    userQueries
} from './modules'

/** Puts the operations of every module together. */
export const schema = new GraphQLSchema({
    query: new GraphQLObjectType({
        name: 'Query',
        fields: { ...authQueries, ...userQueries, ...hotelQueries, ...roomQueries, ...bookingQueries }
    }),
    mutation: new GraphQLObjectType({
        name: 'Mutation',
        fields: { ...authMutations, ...userMutations, ...hotelMutations, ...roomMutations, ...bookingMutations, ...paymentMutations }
    })
})
