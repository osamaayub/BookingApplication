import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useGlobal } from '../../utils/Context'
import { getSession } from '../../utils/session'

const MainMenu = () => {
  const { menuOpen, setMenuOpen } = useGlobal()
  const user = getSession()

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : 'visible'
  }, [menuOpen])

  if (!menuOpen || !user) return null

  const options = [
    { name: 'Home', path: '/' },
    { name: 'Bookings', path: '/bookings' },
    { name: 'Edit Account', path: '/profile' },
    ...(user.isManager ? [{ name: 'Dashboard', path: '/dashboard' }] : []),
    { name: 'Log Out', path: '/logout' }
  ]

  return (
    <nav className="fixed inset-x-0 top-[60px] bottom-0 z-[9999999] bg-white">
      <div className="mx-auto max-w-[576px] max-[600px]:w-[calc(100vw-32px)]">
        <div className="animate-fade font-semibold text-[grey]" style={{ animationDelay: '200ms' }}>
          <p className="mb-2.5 text-[26px]">Hi, {user.name}</p>
          <p className="mb-[26px] text-lg">@{user.username}</p>
        </div>
        <ul>
          {options.map(({ name, path }, i) => (
            <li key={path} className="animate-fade text-[25px] font-bold" style={{ animationDelay: `${300 * (i + 1)}ms` }}>
              <Link
                to={path}
                onClick={() => setMenuOpen(false)}
                className="block w-full rounded py-2 text-brand transition-all duration-500 hover:scale-105 hover:bg-brand hover:px-1.5 hover:text-white"
              >
                {name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}

export default MainMenu
