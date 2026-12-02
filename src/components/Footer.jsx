import { Link } from 'react-router-dom'
import { Map } from 'lucide-react'

function Footer() {
  return (
    <footer className="bg-[var(--surface)] border-t border-[var(--border)] mt-auto">

      <div className="max-w-7xl mx-auto px-6 py-12">

        {/* Footer content arranged in columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Blueprint brand information */}
          <div>
            <Link to="/" className="flex items-center gap-3 mb-4">
              <div className="bg-[var(--primary)] text-white p-2 rounded-lg">
                <Map size={22} />
              </div>

              <h2 className="font-bold tracking-wider text-lg">
                BLUEPRINT
              </h2>
            </Link>

            <p className="text-sm text-[var(--text-secondary)] leading-6">
              Explore. Navigate. Understand.
              Making indoor building exploration and navigation easier.
            </p>
          </div>

          {/* Platform links */}
          <div>
            <h3 className="font-semibold mb-4">Platform</h3>

            <ul className="space-y-3 text-sm text-[var(--text-secondary)]">
              <li>
                <Link to="/explore" className="hover:text-[var(--primary)]">
                  Explore Buildings
                </Link>
              </li>

              <li>
                <Link to="/navigation" className="hover:text-[var(--primary)]">
                  2D Navigation
                </Link>
              </li>

              <li>
                <Link to="/3d-explorer" className="hover:text-[var(--primary)]">
                  3D Explorer
                </Link>
              </li>

              <li>
                <Link to="/technical-plans" className="hover:text-[var(--primary)]">
                  Technical Plans
                </Link>
              </li>
            </ul>
          </div>

          {/* Support links */}
          <div>
            <h3 className="font-semibold mb-4">Support</h3>

            <ul className="space-y-3 text-sm text-[var(--text-secondary)]">
              <li>
                <Link to="/ask-blueprint" className="hover:text-[var(--primary)]">
                  Ask Blueprint AI
                </Link>
              </li>

              <li>
                <Link to="/login" className="hover:text-[var(--primary)]">
                  Sign In
                </Link>
              </li>

              <li>
                <Link to="/login" className="hover:text-[var(--primary)]">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          {/* Company information */}
          <div>
            <h3 className="font-semibold mb-4">About Blueprint</h3>

            <p className="text-sm text-[var(--text-secondary)] leading-6">
              Blueprint helps visitors understand building layouts,
              discover facilities and find their way around indoor spaces.
            </p>
          </div>

        </div>

        {/* Bottom footer section */}
        <div className="border-t border-[var(--border)] mt-10 pt-6 flex flex-col md:flex-row justify-between items-center gap-3">

          <p className="text-sm text-[var(--text-secondary)]">
            © {new Date().getFullYear()} Blueprint. All rights reserved.
          </p>

          <p className="text-sm text-[var(--text-secondary)]">
            Explore. Navigate. Understand.
          </p>

        </div>

      </div>
    </footer>
  )
}

export default Footer