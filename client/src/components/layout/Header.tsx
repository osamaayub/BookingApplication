import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import logo from '@/assets/logo.png'
import { getSession } from '@/lib'
import { cn, IconButton } from '../ui'

export const Header = () => {
  const { key } = useLocation()
  // Remembers the page it was opened on, so going to another page closes it.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const user = getSession()
  const open = openOn === key

  const links = user ? [
    { name: 'Find a hotel', path: '/' },
    { name: 'Your bookings', path: '/bookings' },
    ...(user.isManager ? [{ name: 'Your hotel', path: '/dashboard' }] : []),
    { name: 'Account', path: '/profile' },
    { name: 'Log out', path: '/logout' }
  ] : [
    { name: 'Find a hotel', path: '/' },
    { name: 'Log in', path: '/login' },
    { name: 'Create an account', path: '/register' }
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between px-5">
        <Link to="/" aria-label="Home"><img src={logo} alt="" className="h-9" /></Link>
        <IconButton
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="main-menu"
          onClick={() => setOpenOn(open ? null : key)}
          className="md:hidden"
        >
          {open ? <X /> : <Menu />}
        </IconButton>
        <nav
          id="main-menu"
          aria-label="Main"
          className={cn(
            'flex gap-7 max-md:absolute max-md:inset-x-0 max-md:top-full max-md:flex-col max-md:gap-0 max-md:border-b max-md:border-line max-md:bg-white max-md:px-5 max-md:py-2',
            !open && 'max-md:hidden'
          )}
        >
          {links.map(({ name, path }) => (
            <NavLink
              key={path}
              to={path}
              end
              className={({ isActive }) => cn(
                'flex h-16 items-center border-b-[3px] border-transparent pt-[3px] text-[15px] font-medium hover:text-plum max-md:h-12 max-md:border-0 max-md:pt-0 max-md:text-base',
                isActive && 'border-plum font-semibold text-plum'
              )}
            >
              {name}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  )
}
