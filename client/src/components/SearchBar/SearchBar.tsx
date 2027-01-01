import { Input } from '../ui'

interface Props {
  query: string
  setQuery: (query: string) => void
  placeholder: string
}

const SearchBar = ({ query, setQuery, placeholder }: Props) => (
  <Input type="search" aria-label={placeholder} placeholder={placeholder} value={query} onChange={e => setQuery(e.target.value)} />
)

export default SearchBar
