import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  Building2,
  Map,
  ArrowRight,
  Layers
} from 'lucide-react'

function ExploreBuildings() {
  // Store what the visitor types in the search field
  const [searchTerm, setSearchTerm] = useState('')

  // Temporary building data for our first version
  const buildings = [
    {
      id: 1,
      name: 'Blueprint Demo Building',
      category: 'Institution',
      floors: 'To be added',
      description:
        'Our demonstration building. Explore its floors, rooms and indoor facilities as the platform develops.'
    }
  ]

//   Filter buildings based on the search input
  const filteredBuildings = buildings.filter((building) =>
    building.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">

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

      <section className="mt-10">

        <div className="flex items-center justify-between border-b border-[var(--border)] pb-4 mb-6">
          <h2 className="font-semibold">
            Available Buildings
          </h2>

          <span className="text-sm text-[var(--text-secondary)]">
            {filteredBuildings.length} building(s)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {filteredBuildings.map((building) => (
            <article
              key={building.id}
              className="bg-[var(--surface)] border border-[var(--border)] rounded-xl overflow-hidden"
            >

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
                    {building.floors}
                  </span>

                </div>

                <h3 className="text-xl font-semibold mb-3">
                  {building.name}
                </h3>

                <p className="text-sm text-[var(--text-secondary)] leading-6 mb-6">
                  {building.description}
                </p>

                <div className="flex items-center justify-between border-t border-[var(--border)] pt-4">

                  <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                    <Map size={16} />
                    Indoor exploration
                  </div>

                  <Link
                    to="/navigation"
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

        {filteredBuildings.length === 0 && (
          <div className="text-center py-16">
            <Layers
              size={40}
              className="mx-auto mb-4 text-[var(--text-secondary)]"
            />

            <h3 className="font-semibold text-lg mb-2">
              No buildings found
            </h3>

            <p className="text-sm text-[var(--text-secondary)]">
              Try searching with a different building name.
            </p>
          </div>
        )}

      </section>
    </div>
  )
}

export default ExploreBuildings