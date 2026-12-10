import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, X, Map, Moon, Sun, LogOut } from 'lucide-react'

import { useTheme } from '../features/theme/ThemeContext'
import { useAuth } from '../features/authentication/AuthContext'
import { db } from '../firebase/firebase'
import { doc, getDoc } from 'firebase/firestore'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [role, setRole] = useState(null)

  const { theme, toggleTheme } = useTheme()
  const { user, logout } = useAuth()

  // Get the logged-in user's role from Firestore.
  useEffect(() => {
    let isMounted = true

    async function getUserRole() {
      if (!user) {
        setRole(null)
        return
      }

      try {
        const userDocument = await getDoc(doc(db, 'users', user.uid))

        if (isMounted && userDocument.exists()) {
          setRole(userDocument.data().role)
        }
      } catch (error) {
        console.error('Could not load user role:', error)
        if (isMounted) setRole(null)
      }
    }

    getUserRole()

    return () => {
      isMounted = false
    }
  }, [user])

  // Sign out the current user.
  async function handleLogout() {
    try {
      await logout()
      setMenuOpen(false)
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  const displayName =
    user?.displayName || user?.email?.split('@')[0] || 'User'

  // Shared styling for navigation links.
  const linkStyle = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive
        ? 'text-[var(--primary)]'
        : 'text-[var(--text-secondary)] hover:text-[var(--primary)]'
    }`

  return (
    <header className="w-full border-b border-[var(--border)] bg-[var(--background)]">
      <nav className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

        {/* Blueprint logo and brand name */}
        <Link to="/" className="flex items-center gap-3">
          <div className="bg-[var(--primary)] text-white p-2 rounded-lg">
            <Map size={23} />
          </div>

          <div>
            <h1 className="font-bold tracking-wider text-lg">
              BLUEPRINT
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Explore. Navigate. Understand.
            </p>
          </div>
        </Link>

        {/* Desktop navigation links */}
        <div className="hidden lg:flex items-center gap-6">
          <NavLink to="/" className={linkStyle}>Home</NavLink>
          <NavLink to="/explore" className={linkStyle}>Explore Buildings</NavLink>
          <NavLink to="/2d-navigation" className={linkStyle}>2D Navigation</NavLink>
          <NavLink to="/3d-explorer" className={linkStyle}>3D Explorer</NavLink>
          <NavLink to="/ask-blueprint" className={linkStyle}>Ask Blueprint</NavLink>
          <NavLink to="/technical-plans" className={linkStyle}>Technical Plans</NavLink>
          <NavLink to="/contact" className={linkStyle}>Contact</NavLink>
        </div>

        {/* Desktop theme and account buttons */}
        <div className="hidden lg:flex items-center gap-3">

          <button
            onClick={toggleTheme}
            aria-label="Switch website theme"
            className="p-2 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-elevated)]"
          >
            {theme === 'light' ? <Moon size={19} /> : <Sun size={19} />}
          </button>

          {user ? (
            <>
              <span className="text-sm text-[var(--text-secondary)]">
                Hi, {displayName}
              </span>

              {role === 'professional' && (
                <Link
                  to="/admin"
                  className="text-sm font-semibold px-4 py-2 rounded-lg bg-[var(--primary)] text-white hover:opacity-90"
                >
                  Admin Dashboard
                </Link>
              )}

              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-elevated)]"
              >
                <LogOut size={16} />
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-medium px-4 py-2 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-elevated)]"
              >
                Sign In
              </Link>

              <Link
                to="/login"
                className="text-sm font-semibold px-4 py-2 rounded-lg bg-[var(--primary)] text-white hover:opacity-90"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu controls */}
        <div className="flex lg:hidden items-center gap-2">

          <button
            onClick={toggleTheme}
            aria-label="Switch website theme"
            className="p-2 rounded-lg border border-[var(--border)]"
          >
            {theme === 'light' ? <Moon size={19} /> : <Sun size={19} />}
          </button>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation menu"
            className="p-2 rounded-lg border border-[var(--border)]"
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </nav>

      {/* Mobile navigation menu */}
      {menuOpen && (
        <div className="lg:hidden border-t border-[var(--border)] px-6 py-4 flex flex-col gap-4">

          <NavLink to="/" className={linkStyle} onClick={() => setMenuOpen(false)}>
            Home
          </NavLink>

          <NavLink to="/explore" className={linkStyle} onClick={() => setMenuOpen(false)}>
            Explore Buildings
          </NavLink>

          <NavLink to="/2d-navigation" className={linkStyle} onClick={() => setMenuOpen(false)}>
            2D Navigation
          </NavLink>

          <NavLink to="/3d-explorer" className={linkStyle} onClick={() => setMenuOpen(false)}>
            3D Explorer
          </NavLink>

          <NavLink to="/ask-blueprint" className={linkStyle} onClick={() => setMenuOpen(false)}>
            Ask Blueprint
          </NavLink>

          <NavLink to="/technical-plans" className={linkStyle} onClick={() => setMenuOpen(false)}>
            Technical Plans
          </NavLink>

          <NavLink to="/contact" className={linkStyle} onClick={() => setMenuOpen(false)}>
            Contact
          </NavLink>

          {user ? (
            <>
              <p className="text-sm text-[var(--text-secondary)]">
                Signed in as {displayName}
              </p>

              {role === 'professional' && (
                <NavLink
                  to="/admin"
                  className={linkStyle}
                  onClick={() => setMenuOpen(false)}
                >
                  Admin Dashboard
                </NavLink>
              )}

              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-sm font-medium text-left"
              >
                <LogOut size={16} />
                Sign Out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              onClick={() => setMenuOpen(false)}
              className="text-sm font-medium"
            >
              Sign In / Get Started
            </Link>
          )}
        </div>
      )}
    </header>
  )
}

export default Navbar