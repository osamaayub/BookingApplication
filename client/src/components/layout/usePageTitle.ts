import { useEffect } from 'react'

const APP = 'Hotel Booking App'

/** Sets the name of the browser tab. */
export const usePageTitle = (title: string | undefined): void => {
  useEffect(() => {
    document.title = title ? `${title} | ${APP}` : APP
  }, [title])
}
