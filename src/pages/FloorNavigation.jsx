import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Search,
  Navigation,
  MapPin,
  Route,
  ZoomIn,
  ZoomOut,
  Box,
  Map,
  Building2,
  Compass,
} from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

function FloorNavigation() {
  const [searchTerm, setSearchTerm] = useState('')
  const [startPoint, setStartPoint] = useState('')
  const [destination, setDestination] = useState('')
  const [message, setMessage] = useState('')

  function handleFindRoute(event) {
    event.preventDefault()

    if (!startPoint.trim() || !destination.trim()) {
      setMessage('Please enter both a starting point and a destination.')
      return
    }

    setMessage(
      'Route navigation will be available once building floor plans and room data are connected.'
    )
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text)]">
      <Navbar />

      {/* Building information */}
      <section className="border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto max-w-7xl px-5 py-5">
          <Link
            to="/explore"
            className="mb-4 inline-flex items-center gap-2 text-sm text-[var(--primary)] hover:underline"
          >
            <ArrowLeft size={16} />
            Back to Buildings
          </Link>

          <div className="flex flex-wrap items-center justify-between gap-5">
            <div>
              <h1 className="text-2xl font-bold">
                2D Floor Navigation
              </h1>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Select a building, floor and destination to plan your route.
              </p>
            </div>

            <Link
              to="/3d-explorer"
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-semibold transition hover:bg-[var(--surface-elevated)]"
            >
              <Box size={18} />
              Switch to 3D
            </Link>
          </div>
        </div>
      </section>

      {/* Navigation workspace */}
      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-5 py-8 lg:grid-cols-12">

        {/* Route planner */}
        <aside className="space-y-5 lg:col-span-4">
          <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold">
                Indoor Route Planner
              </h2>

              <span className="rounded-md bg-[var(--surface-elevated)] px-3 py-1 text-xs font-semibold text-[var(--text-secondary)]">
                2D MAP
              </span>
            </div>

            <form onSubmit={handleFindRoute} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Search Rooms and Facilities
                </label>

                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]"
                  />

                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Search for a room or facility"
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] py-3 pl-10 pr-3 text-sm outline-none focus:border-[var(--primary)]"
                  />
                </div>
              </div>

              <div className="border-t border-[var(--border)] pt-4">
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold">
                  <span className="h-2.5 w-2.5 rounded-full bg-green-600" />
                  Starting Point
                </label>

                <input
                  type="text"
                  value={startPoint}
                  onChange={(event) => setStartPoint(event.target.value)}
                  placeholder="Enter your starting location"
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-3 text-sm outline-none focus:border-[var(--primary)]"
                />
              </div>

              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold">
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--primary)]" />
                  Destination
                </label>

                <input
                  type="text"
                  value={destination}
                  onChange={(event) => setDestination(event.target.value)}
                  placeholder="Enter your destination"
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-3 text-sm outline-none focus:border-[var(--primary)]"
                />
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-5 py-3 font-semibold text-white transition hover:opacity-90"
              >
                <Navigation size={18} />
                Find Route
              </button>

              {message && (
                <p className="rounded-lg bg-[var(--surface-elevated)] p-3 text-sm text-[var(--text-secondary)]">
                  {message}
                </p>
              )}
            </form>
          </section>

          {/* Route information */}
          <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="mb-3 flex items-center gap-2">
              <Route size={20} className="text-[var(--primary)]" />
              <h2 className="font-bold">Route Information</h2>
            </div>

            <div className="py-5 text-center">
              <Compass
                size={34}
                className="mx-auto mb-3 text-[var(--text-secondary)]"
              />

              <p className="font-semibold">
                No route available yet
              </p>

              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Select a building and destination after its floor plan and
                navigation data have been added.
              </p>
            </div>
          </section>
        </aside>

        {/* Floor plan area */}
        <section className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface-elevated)] px-5 py-4">
            <div>
              <h2 className="font-bold">Floor Plan Viewer</h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                2D building layout
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled
                aria-label="Zoom out"
                className="rounded-lg border border-[var(--border)] p-2 opacity-50"
              >
                <ZoomOut size={18} />
              </button>

              <span className="text-xs text-[var(--text-secondary)]">
                100%
              </span>

              <button
                type="button"
                disabled
                aria-label="Zoom in"
                className="rounded-lg border border-[var(--border)] p-2 opacity-50"
              >
                <ZoomIn size={18} />
              </button>
            </div>
          </div>

          <div className="flex min-h-[500px] flex-col items-center justify-center bg-[var(--background)] px-6 py-12 text-center">
            <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-[var(--surface-elevated)]">
              <Map size={38} className="text-[var(--primary)]" />
            </div>

            <h3 className="text-xl font-bold">
              No Floor Plan Selected
            </h3>

            <p className="mt-3 max-w-md text-sm leading-6 text-[var(--text-secondary)]">
              Once a building owner uploads a floor plan and adds its rooms,
              the map will appear here. Visitors will then be able to view
              the layout and find routes between locations.
            </p>

            <Link
              to="/explore"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white hover:opacity-90"
            >
              <Building2 size={18} />
              Explore Buildings
            </Link>
          </div>

          {/* Map legend */}
          <div className="flex flex-wrap gap-6 border-t border-[var(--border)] px-5 py-4">
            <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
              <MapPin size={16} className="text-green-600" />
              Starting Point
            </div>

            <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
              <MapPin size={16} className="text-[var(--primary)]" />
              Destination
            </div>

            <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
              <Route size={16} className="text-[var(--primary)]" />
              Navigation Route
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default FloorNavigation