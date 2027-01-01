import { createContext, useContext, useEffect } from 'react'

interface GlobalState {
  menuOpen: boolean
  setMenuOpen: (open: boolean) => void
  setPage: (page: string) => void
}

export const GlobalContext = createContext<GlobalState>({
  menuOpen: false,
  setMenuOpen: () => {},
  setPage: () => {}
})

export const useGlobal = () => useContext(GlobalContext)

/** Sets the page name shown in the header. */
export const usePageName = (name: string | undefined): void => {
  const { setPage } = useGlobal()
  useEffect(() => {
    if (name) setPage(name)
  }, [name, setPage])
}
