import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Search,
  Navigation,
  MapPin,
  Route,
  Box,
  Compass,
  Clock,
} from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

// Locations are destinations, not navigation connections.
// Each room has a door point that connects to the corridor network.
const locations = [
  { id: 'entrance', name: 'Main Entrance', type: 'Entrance', node: 'entrance' },
  { id: 'reception', name: 'Reception', type: 'Facility', node: 'receptionDoor' },
  { id: 'conference', name: 'Conference Room', type: 'Room', node: 'conferenceDoor' },
  { id: 'office101', name: 'Office 101', type: 'Room', node: 'office101Door' },
  { id: 'office102', name: 'Office 102', type: 'Room', node: 'office102Door' },
  { id: 'restroom', name: 'Restrooms', type: 'Facility', node: 'restroomDoor' },
]

// Every node below belongs to the corridor network or a room doorway.
// Routes cannot travel directly from one room to another.
const navigationNodes = {
  entrance: { x: 400, y: 480 },
  lowerJunction: { x: 400, y: 390 },
  lowerLeftJunction: { x: 300, y: 390 },
  lowerRightJunction: { x: 500, y: 390 },

  centerJunction: { x: 400, y: 340 },
  mainCorridor: { x: 400, y: 290 },
  leftJunction: { x: 160, y: 290 },
  rightJunction: { x: 640, y: 290 },

  receptionDoor: { x: 265, y: 390 },
  restroomDoor: { x: 535, y: 390 },

  conferenceDoor: { x: 160, y: 240 },
  office101Door: { x: 400, y: 240 },
  office102Door: { x: 640, y: 240 },
}

// These are the only allowed walking connections.
// All connections follow the corridors or enter/exit through a doorway.
const corridorConnections = {
  entrance: ['lowerJunction'],

  lowerJunction: ['entrance', 'centerJunction'],
  centerJunction: ['lowerJunction', 'mainCorridor'],

  mainCorridor: ['centerJunction', 'leftJunction', 'rightJunction', 'office101Door'],

  leftJunction: ['mainCorridor', 'conferenceDoor'],
  rightJunction: ['mainCorridor', 'office102Door'],

  lowerLeftJunction: ['lowerJunction', 'receptionDoor'],
  lowerRightJunction: ['lowerJunction', 'restroomDoor'],

  receptionDoor: ['lowerLeftJunction'],
  restroomDoor: ['lowerRightJunction'],

  conferenceDoor: ['leftJunction'],
  office101Door: ['mainCorridor'],
  office102Door: ['rightJunction'],
}

// Calculate the shortest valid path through the corridor network.
function findShortestRoute(startNode, destinationNode) {
  const distances = {}
  const previous = {}
  const unvisited = new Set(Object.keys(navigationNodes))

  Object.keys(navigationNodes).forEach((nodeId) => {
    distances[nodeId] = Infinity
  })

  distances[startNode] = 0

  while (unvisited.size > 0) {
    let current = null

    unvisited.forEach((nodeId) => {
      if (
        current === null ||
        distances[nodeId] < distances[current]
      ) {
        current = nodeId
      }
    })

    if (current === null || distances[current] === Infinity) {
      break
    }

    if (current === destinationNode) {
      break
    }

    unvisited.delete(current)

    const neighbors = corridorConnections[current] || []

    neighbors.forEach((neighborId) => {
      if (!unvisited.has(neighborId)) return

      const currentPoint = navigationNodes[current]
      const neighborPoint = navigationNodes[neighborId]

      const distance = Math.hypot(
        neighborPoint.x - currentPoint.x,
        neighborPoint.y - currentPoint.y
      )

      const newDistance = distances[current] + distance

      if (newDistance < distances[neighborId]) {
        distances[neighborId] = newDistance
        previous[neighborId] = current
      }
    })

    unvisited.delete(current)
  }

  if (startNode !== destinationNode && !previous[destinationNode]) {
    return null
  }

  const path = []
  let current = destinationNode

  while (current !== undefined) {
    path.unshift(current)
    current = previous[current]
  }

  return path
}

// Convert route node IDs into actual drawing coordinates.
function getRouteCoordinates(path) {
  return path.map((nodeId) => navigationNodes[nodeId])
}

function FloorNavigation() {
  const [startPoint, setStartPoint] = useState('entrance')
  const [destination, setDestination] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [route, setRoute] = useState([])
  const [message, setMessage] = useState('')

  const filteredLocations = useMemo(() => {
    return locations.filter((location) =>
      location.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [searchTerm])

  const startLocation = locations.find(
    (location) => location.id === startPoint
  )

  const destinationLocation = locations.find(
    (location) => location.id === destination
  )

  const routeCoordinates = getRouteCoordinates(route)

  function handleFindRoute(event) {
    event.preventDefault()

    if (!destination) {
      setMessage('Please select a destination first.')
      setRoute([])
      return
    }

    if (startPoint === destination) {
      setMessage('You are already at this location.')
      setRoute([])
      return
    }

    const start = locations.find(
      (location) => location.id === startPoint
    )

    const end = locations.find(
      (location) => location.id === destination
    )

    if (!start || !end) {
      setMessage('Please select valid locations.')
      setRoute([])
      return
    }

    const result = findShortestRoute(start.node, end.node)

    if (!result) {
      setMessage('No valid corridor route could be found.')
      setRoute([])
      return
    }

    setRoute(result)

    setMessage(
      `Route found! Walk through the corridors to reach ${end.name}.`
    )
  }

  function selectSearchResult(location) {
    setDestination(location.id)
    setSearchTerm(location.name)
    setRoute([])
    setMessage('')
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text)]">
      <Navbar />

      <section className="border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto max-w-7xl px-5 py-6">
          <Link
            to="/explore"
            className="mb-4 inline-flex items-center gap-2 text-sm text-[var(--primary)] hover:underline"
          >
            <ArrowLeft size={16} />
            Back to Buildings
          </Link>

          <div className="flex flex-wrap items-center justify-between gap-5">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[var(--primary)]">
                Blueprint Office Centre
              </p>

              <h1 className="text-2xl font-bold">
                2D Floor Navigation
              </h1>

              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Ground Floor · Demonstration Building
              </p>
            </div>

            <Link
              to="/3d-explorer"
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-4 py-3 text-sm font-semibold hover:bg-[var(--surface-elevated)]"
            >
              <Box size={18} />
              Switch to 3D
            </Link>
          </div>
        </div>
      </section>

      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-5 py-8 lg:grid-cols-12">
        <aside className="space-y-5 lg:col-span-4">
          <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="mb-5 flex items-center gap-2">
              <Compass size={20} className="text-[var(--primary)]" />
              <h2 className="text-lg font-bold">
                Indoor Route Planner
              </h2>
            </div>

            <form onSubmit={handleFindRoute} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Search for a room
                </label>

                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]"
                  />

                  <input
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Try Office 101..."
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] py-3 pl-10 pr-3 text-sm outline-none focus:border-[var(--primary)]"
                  />
                </div>

                {searchTerm && (
                  <div className="mt-2 max-h-44 overflow-y-auto rounded-lg border border-[var(--border)]">
                    {filteredLocations.length ? (
                      filteredLocations.map((location) => (
                        <button
                          key={location.id}
                          type="button"
                          onClick={() => selectSearchResult(location)}
                          className="block w-full border-b border-[var(--border)] px-3 py-3 text-left text-sm last:border-0 hover:bg-[var(--surface-elevated)]"
                        >
                          <span className="block font-medium">
                            {location.name}
                          </span>

                          <span className="text-xs text-[var(--text-secondary)]">
                            {location.type}
                          </span>
                        </button>
                      ))
                    ) : (
                      <p className="p-3 text-sm text-[var(--text-secondary)]">
                        No matching rooms found.
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold">
                  <span className="h-2.5 w-2.5 rounded-full bg-green-600" />
                  Starting Point
                </label>

                <select
                  value={startPoint}
                  onChange={(event) => {
                    setStartPoint(event.target.value)
                    setRoute([])
                    setMessage('')
                  }}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-3 text-sm"
                >
                  {locations.map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold">
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--primary)]" />
                  Destination
                </label>

                <select
                  value={destination}
                  onChange={(event) => {
                    setDestination(event.target.value)
                    setRoute([])
                    setMessage('')
                  }}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-3 text-sm"
                >
                  <option value="">Choose a destination</option>

                  {locations.map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-5 py-3 font-semibold text-white hover:opacity-90"
              >
                <Navigation size={18} />
                Find Shortest Route
              </button>

              {message && (
                <p className="rounded-lg bg-[var(--surface-elevated)] p-3 text-sm text-[var(--text-secondary)]">
                  {message}
                </p>
              )}
            </form>
          </section>

          <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="mb-3 flex items-center gap-2">
              <Route size={20} className="text-[var(--primary)]" />
              <h2 className="font-bold">Route Information</h2>
            </div>

            {route.length > 0 && startLocation && destinationLocation ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <MapPin size={17} className="text-green-600" />
                  {startLocation.name}
                </div>

                <div className="ml-2 border-l-2 border-[var(--primary)] py-2 pl-4">
                  <p className="text-sm">
                    Follow the connecting corridors.
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    The route avoids room interiors.
                  </p>
                </div>

                <div className="flex items-center gap-2 text-sm font-semibold">
                  <MapPin size={17} className="text-[var(--primary)]" />
                  {destinationLocation.name}
                </div>

                <div className="border-t border-[var(--border)] pt-3 text-sm text-[var(--text-secondary)]">
                  <Clock size={15} className="mr-2 inline" />
                  {route.length - 1} navigation sections
                </div>
              </div>
            ) : (
              <div className="py-5 text-center">
                <Compass
                  size={32}
                  className="mx-auto mb-3 text-[var(--text-secondary)]"
                />

                <p className="font-semibold">No route selected</p>

                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  Search for a room, select it and press Find Shortest Route.
                </p>
              </div>
            )}
          </section>
        </aside>

        <section className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] lg:col-span-8">
          <div className="border-b border-[var(--border)] bg-[var(--surface-elevated)] px-5 py-4">
            <h2 className="font-bold">
              Blueprint Office Centre · Ground Floor
            </h2>

            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Illustrative floor plan · Not to scale
            </p>
          </div>

          <div className="bg-[#F5EFE8] p-2 sm:p-5">
            <svg
              viewBox="0 0 800 560"
              className="w-full rounded-lg bg-[#FBF8F5]"
              role="img"
              aria-label="Blueprint Office Centre ground floor plan"
            >
              <rect
                x="35"
                y="45"
                width="730"
                height="465"
                rx="5"
                fill="#E9DED1"
                stroke="#8A5A32"
                strokeWidth="8"
              />

              {/* Connecting corridors */}
              <rect
                x="55"
                y="240"
                width="690"
                height="100"
                fill="#F9F5EF"
                stroke="#BDA58F"
                strokeWidth="2"
              />

              <rect
                x="300"
                y="340"
                width="200"
                height="150"
                fill="#F9F5EF"
                stroke="#BDA58F"
                strokeWidth="2"
              />

              {/* Rooms */}
              <rect
                x="55"
                y="65"
                width="210"
                height="175"
                fill="#E5D2BE"
                stroke="#8A5A32"
                strokeWidth="3"
              />

              <rect
                x="285"
                y="65"
                width="230"
                height="175"
                fill="#E5D2BE"
                stroke="#8A5A32"
                strokeWidth="3"
              />

              <rect
                x="535"
                y="65"
                width="210"
                height="175"
                fill="#E5D2BE"
                stroke="#8A5A32"
                strokeWidth="3"
              />

              <rect
                x="55"
                y="340"
                width="210"
                height="150"
                fill="#E5D2BE"
                stroke="#8A5A32"
                strokeWidth="3"
              />

              <rect
                x="535"
                y="340"
                width="210"
                height="150"
                fill="#E5D2BE"
                stroke="#8A5A32"
                strokeWidth="3"
              />

              {/* Room labels */}
              <g
                fill="#39291D"
                fontSize="17"
                fontWeight="600"
                textAnchor="middle"
              >
                <text x="160" y="145">Conference Room</text>
                <text x="400" y="145">Office 101</text>
                <text x="640" y="145">Office 102</text>
                <text x="160" y="415">Reception</text>
                <text x="640" y="415">Restrooms</text>
              </g>

              <text
                x="400"
                y="292"
                fill="#6D5947"
                fontSize="16"
                fontWeight="600"
                textAnchor="middle"
              >
                MAIN CORRIDOR
              </text>

              <text
                x="400"
                y="370"
                fill="#6D5947"
                fontSize="12"
                textAnchor="middle"
              >
                CONNECTING CORRIDOR
              </text>

              <text
                x="400"
                y="535"
                fill="#39291D"
                fontSize="14"
                fontWeight="600"
                textAnchor="middle"
              >
                MAIN ENTRANCE
              </text>

              {/* Room door openings */}
              <g stroke="#8A5A32" strokeWidth="5">
                <path d="M 265 380 L 265 400" />
                <path d="M 535 380 L 535 400" />
                <path d="M 150 240 L 170 240" />
                <path d="M 390 240 L 410 240" />
                <path d="M 630 240 L 650 240" />
              </g>

              {/* Main entrance */}
              <path
                d="M 365 510 L 435 510"
                stroke="#15803D"
                strokeWidth="7"
              />

              <circle
                cx="400"
                cy="480"
                r="10"
                fill="#15803D"
                stroke="white"
                strokeWidth="3"
              />

              {/* Draw the calculated corridor route */}
              {routeCoordinates.length > 1 && (
                <>
                  <polyline
                    points={routeCoordinates
                      .map((point) => `${point.x},${point.y}`)
                      .join(' ')}
                    fill="none"
                    stroke="#B45309"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="14 8"
                  />

                  {routeCoordinates.map((point, index) => (
                    <circle
                      key={`${point.x}-${point.y}-${index}`}
                      cx={point.x}
                      cy={point.y}
                      r={index === 0 || index === routeCoordinates.length - 1 ? 11 : 6}
                      fill={
                        index === 0
                          ? '#15803D'
                          : index === routeCoordinates.length - 1
                            ? '#B45309'
                            : '#FFFFFF'
                      }
                      stroke="#39291D"
                      strokeWidth="3"
                    />
                  ))}
                </>
              )}
            </svg>
          </div>

          <div className="flex flex-wrap gap-5 border-t border-[var(--border)] px-5 py-4">
            <span className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <span className="h-3 w-3 rounded-full bg-green-600" />
              Starting point
            </span>

            <span className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <span className="h-3 w-3 rounded-full bg-amber-700" />
              Destination / route
            </span>

            <span className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <span className="h-3 w-3 rounded-full border border-[#8A5A32] bg-[#E5D2BE]" />
              Rooms
            </span>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default FloorNavigation