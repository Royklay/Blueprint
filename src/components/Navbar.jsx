import { Link, NavLink } from 'react-router-dom'
import { Menu, X, Map, Moon, Sun } from 'lucide-react'
import { useState } from 'react'

// Import our theme hook
import { useTheme } from '../features/theme/ThemeContext'

function Navbar() {

  // Store whether the mobile menu is open
  const [menuOpen, setMenuOpen] = useState(false)

  // Get the current theme and theme switching function
  const { theme, toggleTheme } = useTheme()

  // Shared styling for navigation links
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
        </div>

        {/* Theme and account buttons */}
        <div className="hidden lg:flex items-center gap-3">

          {/* Switch between light and dark mode */}
          <button
            onClick={toggleTheme}
            aria-label="Switch website theme"
            className="p-2 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-elevated)]"
          >
            {theme === 'light' ? <Moon size={19} /> : <Sun size={19} />}
          </button>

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

          <NavLink to="/navigation" className={linkStyle} onClick={() => setMenuOpen(false)}>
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

          <Link
            to="/login"
            onClick={() => setMenuOpen(false)}
            className="text-sm font-medium"
          >
            Sign In / Get Started
          </Link>
        </div>
      )}
    </header>
  )
}

export default Navbar