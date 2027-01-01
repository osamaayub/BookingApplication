import { Input } from './ui'

interface Props {
  query: string
  setQuery: (query: string) => void
  label: string
}

export const SearchField = ({ query, setQuery, label }: Props) => (
  <Input type="search" aria-label={label} placeholder={label} value={query} onChange={e => setQuery(e.target.value)} className="max-w-[320px]" />
)
