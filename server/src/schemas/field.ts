import type { GraphQLFieldConfig } from 'graphql'
import type { AuthRequest } from '../middlewares/isAuth'

/** Types a resolver's arguments, then widens the field so GraphQL can hold them all together. */
export const field = <Args>(
    config: GraphQLFieldConfig<unknown, AuthRequest, Args>
): GraphQLFieldConfig<unknown, AuthRequest> => config as unknown as GraphQLFieldConfig<unknown, AuthRequest>

export interface IdArgs {
    id: string
}
