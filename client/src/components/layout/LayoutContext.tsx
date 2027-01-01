import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ChildrenProps } from '@/types'

interface LayoutState {
  menuOpen: boolean
  setMenuOpen: (open: boolean) => void
  page: string
  setPage: (page: string) => void
}

const LayoutContext = createContext<LayoutState>({
  menuOpen: false,
  setMenuOpen: () => {},
  page: '',
  setPage: () => {}
})

/** Holds what the header shows, for every page inside it. */
export const LayoutProvider = ({ children }: ChildrenProps) => {
  const [menuOpen, setMenuOpen] = useState(false)
  const [page, setPage] = useState('Home')
  const state = useMemo(() => ({ menuOpen, setMenuOpen, page, setPage }), [menuOpen, page])
  return <LayoutContext.Provider value={state}>{children}</LayoutContext.Provider>
}

export const useLayout = () => useContext(LayoutContext)

/** Sets the page name shown in the header. */
export const usePageName = (name: string | undefined): void => {
  const { setPage } = useLayout()
  useEffect(() => {
    if (name) setPage(name)
  }, [name, setPage])
}
