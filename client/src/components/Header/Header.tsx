import { Link } from 'react-router-dom'
import logo from '../../assets/logo.png'
import { useGlobal } from '../../utils/Context'
import { getSession } from '../../utils/session'
import { cn } from '../ui'

const Header = ({ page }: { page: string }) => {
  const { menuOpen, setMenuOpen } = useGlobal()
  const user = getSession()
  const onHome = page === 'Home' && !menuOpen
  const bar = 'h-[3px] w-5 rounded-full transition-all duration-100 ease-in'

  return (
    <header className={cn('fixed top-0 z-[9999] w-full bg-white px-4 py-3', onHome && 'bg-transparent')}>
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex h-9 items-center"><img src={logo} alt="Home" className="h-full" /></Link>
          <div className={cn('max-w-[50vw] truncate rounded px-3 pt-2 pb-1.5 font-bold capitalize', onHome && 'text-white')}>
            {page}
          </div>
        </div>
        {user && (
          <div className="flex items-center">
            {onHome && (
              <p className="mr-4 rounded bg-brand px-2.5 py-2 text-white">Hello, {user.name.split(' ')[0]}</p>
            )}
            <button
              type="button"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
              className="relative flex h-9 w-9 flex-col items-center justify-center rounded-full border-2 border-brand"
            >
              <span className={cn(bar, 'mb-0.5 bg-brand', menuOpen && 'absolute mb-0 -rotate-45 bg-[#f25c66]')} />
              <span className={cn(bar, 'mt-0.5 w-4 bg-brand', menuOpen && 'absolute mt-0 w-5 rotate-45 bg-[#f25c66]')} />
            </button>
          </div>
        )}
      </div>
    </header>
  )
}

export default Header
