import { GraphQLError, GraphQLScalarType, Kind } from 'graphql'

const toDate = (value: unknown): Date => {
    const date = value instanceof Date ? value : new Date(value as string | number)
    if (Number.isNaN(date.getTime())) throw new GraphQLError('Invalid date.')
    return date
}

const GraphQLDate = new GraphQLScalarType({
    name: 'Date',
    serialize: value => toDate(value).toJSON(),
    parseValue: toDate,
    parseLiteral(ast) {
        if (ast.kind !== Kind.STRING) throw new GraphQLError('A date must be a string.')
        return toDate(ast.value)
    }
})

export default GraphQLDate
