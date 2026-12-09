import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import {
  Search,
  Building2,
  Map,
  ArrowRight,
  Layers,
  MapPin
} from 'lucide-react'

import {
  collection,
  onSnapshot
} from 'firebase/firestore'

import { db } from '../firebase/firebase'

function ExploreBuildings() {
  const [searchTerm, setSearchTerm] = useState('')
  const [buildings, setBuildings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Retrieve all available buildings from Firestore.
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'buildings'),

      (snapshot) => {
        const buildingList = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data()
        }))

        setBuildings(buildingList)
        setLoading(false)
        setError('')
      },

      (error) => {
        console.error('Error loading buildings:', error)
        setError('Unable to load buildings. Please try again.')
        setLoading(false)
      }
    )

    return unsubscribe
  }, [])

  // Search buildings by name, category or address.
  const filteredBuildings = buildings.filter((building) => {
    const search = searchTerm.toLowerCase()

    return (
      building.name?.toLowerCase().includes(search) ||
      building.category?.toLowerCase().includes(search) ||
      building.address?.toLowerCase().includes(search)
    )
  })

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">

      {/* Page introduction and search */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">

        <div>
          <h1 className="text-3xl md:text-4xl font-bold mb-3">
            Explore Buildings
          </h1>

          <p className="text-[var(--text-secondary)] leading-7 max-w-2xl">
            Find a building and discover its floor plans,
            indoor navigation and 3D exploration features.
          </p>
        </div>

        <div className="relative w-full md:w-96">
          <Search
            size={19}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]"
          />

          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search buildings..."
            className="w-full pl-10 pr-4 py-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] outline-none focus:border-[var(--primary)]"
          />
        </div>

      </section>

      {/* Available buildings */}
      <section className="mt-10">

        <div className="flex items-center justify-between border-b border-[var(--border)] pb-4 mb-6">

          <h2 className="font-semibold">
            Available Buildings
          </h2>

          <span className="text-sm text-[var(--text-secondary)]">
            {filteredBuildings.length} building(s)
          </span>

        </div>

        {/* Loading state */}
        {loading && (
          <div className="text-center py-16">
            <p className="text-[var(--text-secondary)]">
              Loading available buildings...
            </p>
          </div>
        )}

        {/* Error state */}
        {!loading && error && (
          <div className="text-center py-16">
            <Building2
              size={40}
              className="mx-auto mb-4 text-red-500"
            />

            <h3 className="font-semibold text-lg mb-2">
              Something went wrong
            </h3>

            <p className="text-sm text-[var(--text-secondary)]">
              {error}
            </p>
          </div>
        )}

        {/* Building cards */}
        {!loading && !error && filteredBuildings.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {filteredBuildings.map((building) => (
              <article
                key={building.id}
                className="bg-[var(--surface)] border border-[var(--border)] rounded-xl overflow-hidden"
              >

                {/* Building image placeholder */}
                <div className="h-48 bg-[var(--surface-elevated)] flex items-center justify-center">
                  <Building2
                    size={64}
                    strokeWidth={1}
                    className="text-[var(--primary)]"
                  />
                </div>

                <div className="p-6">

                  <div className="flex items-center justify-between gap-3 mb-4">

                    <span className="text-xs font-medium px-3 py-1 rounded-full bg-[var(--surface-elevated)]">
                      {building.category}
                    </span>

                    <span className="text-xs text-[var(--text-secondary)]">
                      {building.floors} floor(s)
                    </span>

                  </div>

                  <h3 className="text-xl font-semibold mb-3">
                    {building.name}
                  </h3>

                  <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)] mb-3">
                    <MapPin size={16} />
                    {building.address}
                  </div>

                  <p className="text-sm text-[var(--text-secondary)] leading-6 mb-4">
                    {building.description || 'No description available.'}
                  </p>

                  <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)] mb-6">
                    <span>
                      {building.floors} floors
                    </span>

                    <span>
                      {building.rooms} rooms
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-t border-[var(--border)] pt-4">

                    <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                      <Map size={16} />
                      Indoor exploration
                    </div>

                    <Link
                      to="/2d-navigation"
                      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--primary)] text-white text-sm font-semibold hover:opacity-90 transition"
                    >
                      Explore
                      <ArrowRight size={16} />
                    </Link>

                  </div>

                </div>
              </article>
            ))}

          </div>
        )}

        {/* Empty state */}
        {!loading && !error && filteredBuildings.length === 0 && (
          <div className="text-center py-16">

            <Layers
              size={40}
              className="mx-auto mb-4 text-[var(--text-secondary)]"
            />

            <h3 className="font-semibold text-lg mb-2">
              {buildings.length === 0
                ? 'No buildings available yet'
                : 'No buildings found'}
            </h3>

            <p className="text-sm text-[var(--text-secondary)]">
              {buildings.length === 0
                ? 'Buildings added by professionals will appear here.'
                : 'Try searching with a different building name or location.'}
            </p>

          </div>
        )}

      </section>
    </div>
  )
}

export default ExploreBuildings