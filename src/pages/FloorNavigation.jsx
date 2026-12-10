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
  Building2,
  ArrowUpDown,
} from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

// Each floor has its own corridor network and room doorways.
const floors = [
  {
    id: 'ground',
    name: 'Ground Floor',
    shortName: 'Ground',
    rooms: [
      { id: 'fashion', name: 'Fashion Boutique', type: 'Shop', node: 'g_fashionDoor', x: 160, y: 145 },
      { id: 'electronics', name: 'Electronics Store', type: 'Shop', node: 'g_electronicsDoor', x: 400, y: 145 },
      { id: 'supermarket', name: 'Supermarket', type: 'Shop', node: 'g_supermarketDoor', x: 640, y: 145 },
      { id: 'information', name: 'Information Desk', type: 'Facility', node: 'g_infoDoor', x: 160, y: 415 },
      { id: 'groundRestrooms', name: 'Restrooms', type: 'Facility', node: 'g_restroomDoor', x: 640, y: 415 },
    ],
  },
  {
    id: 'first',
    name: 'First Floor',
    shortName: 'First',
    rooms: [
      { id: 'foodcourt', name: 'Food Court', type: 'Restaurant', node: 'f_foodDoor', x: 160, y: 145 },
      { id: 'cinema', name: 'Cinema', type: 'Entertainment', node: 'f_cinemaDoor', x: 400, y: 145 },
      { id: 'bookstore', name: 'Bookstore', type: 'Shop', node: 'f_bookDoor', x: 640, y: 145 },
      { id: 'kidszone', name: 'Kids Zone', type: 'Facility', node: 'f_kidsDoor', x: 160, y: 415 },
      { id: 'firstRestrooms', name: 'Restrooms', type: 'Facility', node: 'f_restroomDoor', x: 640, y: 415 },
    ],
  },
]

// Navigation points are positioned along corridors or at room doorways.
// The route algorithm never connects one room directly to another.
const navigationNodes = {
  // Ground floor
  g_entrance: { x: 400, y: 480, floor: 'ground' },
  g_lobby: { x: 400, y: 440, floor: 'ground' },
  g_south: { x: 400, y: 380, floor: 'ground' },
  g_center: { x: 400, y: 290, floor: 'ground' },
  g_left: { x: 190, y: 290, floor: 'ground' },
  g_right: { x: 610, y: 290, floor: 'ground' },
  g_leftLower: { x: 300, y: 380, floor: 'ground' },
  g_rightLower: { x: 500, y: 380, floor: 'ground' },
  g_fashionDoor: { x: 190, y: 240, floor: 'ground' },
  g_electronicsDoor: { x: 400, y: 240, floor: 'ground' },
  g_supermarketDoor: { x: 610, y: 240, floor: 'ground' },
  g_infoDoor: { x: 265, y: 380, floor: 'ground' },
  g_restroomDoor: { x: 535, y: 380, floor: 'ground' },

  // First floor
  f_entrance: { x: 400, y: 480, floor: 'first' },
  f_lobby: { x: 400, y: 440, floor: 'first' },
  f_south: { x: 400, y: 380, floor: 'first' },
  f_center: { x: 400, y: 290, floor: 'first' },
  f_left: { x: 190, y: 290, floor: 'first' },
  f_right: { x: 610, y: 290, floor: 'first' },
  f_leftLower: { x: 300, y: 380, floor: 'first' },
  f_rightLower: { x: 500, y: 380, floor: 'first' },
  f_foodDoor: { x: 190, y: 240, floor: 'first' },
  f_cinemaDoor: { x: 400, y: 240, floor: 'first' },
  f_bookDoor: { x: 610, y: 240, floor: 'first' },
  f_kidsDoor: { x: 265, y: 380, floor: 'first' },
  f_restroomDoor: { x: 535, y: 380, floor: 'first' },
}

// Each edge represents a walkable corridor or doorway connection.
const floorConnections = [
  // Ground floor corridor network
  ['g_entrance', 'g_lobby'],
  ['g_lobby', 'g_south'],
  ['g_south', 'g_center'],
  ['g_center', 'g_left'],
  ['g_center', 'g_right'],
  ['g_left', 'g_fashionDoor'],
  ['g_center', 'g_electronicsDoor'],
  ['g_right', 'g_supermarketDoor'],
  ['g_south', 'g_leftLower'],
  ['g_south', 'g_rightLower'],
  ['g_leftLower', 'g_infoDoor'],
  ['g_rightLower', 'g_restroomDoor'],

  // First floor corridor network
  ['f_entrance', 'f_lobby'],
  ['f_lobby', 'f_south'],
  ['f_south', 'f_center'],
  ['f_center', 'f_left'],
  ['f_center', 'f_right'],
  ['f_left', 'f_foodDoor'],
  ['f_center', 'f_cinemaDoor'],
  ['f_right', 'f_bookDoor'],
  ['f_south', 'f_leftLower'],
  ['f_south', 'f_rightLower'],
  ['f_leftLower', 'f_kidsDoor'],
  ['f_rightLower', 'f_restroomDoor'],

  // Vertical connection between floors using the escalator.
  ['g_south', 'f_south'],
]

// Build a graph from the allowed connections.
function createNavigationGraph() {
  const graph = {}

  Object.keys(navigationNodes).forEach((nodeId) => {
    graph[nodeId] = []
  })

  floorConnections.forEach(([from, to]) => {
    const pointA = navigationNodes[from]
    const pointB = navigationNodes[to]

    let distance

    if (pointA.floor !== pointB.floor) {
      // Give the escalator a realistic additional travel cost.
      distance = 30
    } else {
      distance = Math.hypot(
        pointB.x - pointA.x,
        pointB.y - pointA.y
      )
    }

    graph[from].push({ node: to, distance })
    graph[to].push({ node: from, distance })
  })

  return graph
}

const navigationGraph = createNavigationGraph()

// Find the shortest available route using Dijkstra's algorithm.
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

    navigationGraph[current].forEach(({ node, distance }) => {
      if (!unvisited.has(node)) return

      const newDistance = distances[current] + distance

      if (newDistance < distances[node]) {
        distances[node] = newDistance
        previous[node] = current
      }
    })
  }

  if (startNode !== destinationNode && previous[destinationNode] === undefined) {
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

// Combine all searchable destinations.
const allLocations = floors.flatMap((floor) =>
  floor.rooms.map((room) => ({
    ...room,
    floorId: floor.id,
    floorName: floor.name,
  }))
)

const entranceLocations = floors.map((floor) => ({
  id: `${floor.id}Entrance`,
  name: `${floor.name} Entrance`,
  type: 'Entrance',
  node: `${floor.id === 'ground' ? 'g' : 'f'}_entrance`,
  floorId: floor.id,
  floorName: floor.name,
}))

const selectableLocations = [...entranceLocations, ...allLocations]

function FloorNavigation() {
  const [currentFloor, setCurrentFloor] = useState('ground')
  const [startPoint, setStartPoint] = useState('groundEntrance')
  const [destination, setDestination] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [route, setRoute] = useState([])
  const [message, setMessage] = useState('')

  const activeFloor = floors.find((floor) => floor.id === currentFloor)

  const filteredLocations = useMemo(() => {
    return selectableLocations.filter((location) =>
      location.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [searchTerm])

  const startLocation = selectableLocations.find(
    (location) => location.id === startPoint
  )

  const destinationLocation = selectableLocations.find(
    (location) => location.id === destination
  )

  // Keep only the route points belonging to the floor currently displayed.
  const routeSegments = useMemo(() => {
    const segments = []
    let currentSegment = []

    route.forEach((nodeId) => {
      const node = navigationNodes[nodeId]

      if (node.floor === currentFloor) {
        currentSegment.push(node)
      } else if (currentSegment.length > 0) {
        segments.push(currentSegment)
        currentSegment = []
      }
    })

    if (currentSegment.length > 0) {
      segments.push(currentSegment)
    }

    return segments
  }, [route, currentFloor])

  const floorRoute = route.filter(
    (nodeId) => navigationNodes[nodeId].floor === currentFloor
  )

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

    const start = selectableLocations.find(
      (location) => location.id === startPoint
    )

    const end = selectableLocations.find(
      (location) => location.id === destination
    )

    if (!start || !end) {
      setMessage('Please select valid locations.')
      setRoute([])
      return
    }

    const result = findShortestRoute(start.node, end.node)

    if (!result) {
      setMessage('No valid route could be found.')
      setRoute([])
      return
    }

    setRoute(result)
    setCurrentFloor(start.floorId)

    const crossesFloors = start.floorId !== end.floorId

    setMessage(
      crossesFloors
        ? `Route found! Use the escalator to travel from ${start.floorName} to ${end.floorName}.`
        : `Route found! Follow the corridors to ${end.name}.`
    )
  }

  function selectSearchResult(location) {
    setDestination(location.id)
    setSearchTerm(location.name)
    setMessage('')
    setRoute([])
  }

  function changeFloor(floorId) {
    setCurrentFloor(floorId)
  }

  function clearRoute() {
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
                Blueprint Shopping Mall
              </p>

              <h1 className="text-2xl font-bold">
                2D Mall Navigation
              </h1>

              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Two-floor shopping mall · Interactive demonstration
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
                Mall Route Planner
              </h2>
            </div>

            <form onSubmit={handleFindRoute} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Search for a destination
                </label>

                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]"
                  />

                  <input
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Try Food Court..."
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
                            {location.floorName} · {location.type}
                          </span>
                        </button>
                      ))
                    ) : (
                      <p className="p-3 text-sm text-[var(--text-secondary)]">
                        No matching destinations found.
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
                    clearRoute()
                  }}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-3 text-sm"
                >
                  {selectableLocations.map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.name} ({location.floorName})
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
                    clearRoute()
                  }}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-3 text-sm"
                >
                  <option value="">Choose a destination</option>

                  {selectableLocations.map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.name} ({location.floorName})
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
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <MapPin size={17} className="text-green-600" />
                  {startLocation.name}
                </div>

                <div className="ml-2 border-l-2 border-[var(--primary)] py-2 pl-4">
                  <p className="text-sm">
                    Follow the marked corridor route.
                  </p>

                  {startLocation.floorId !== destinationLocation.floorId && (
                    <div className="mt-3 flex items-center gap-2 text-sm font-semibold">
                      <ArrowUpDown size={17} className="text-[var(--primary)]" />
                      Take the escalator to {destinationLocation.floorName}.
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 text-sm font-semibold">
                  <MapPin size={17} className="text-[var(--primary)]" />
                  {destinationLocation.name}
                </div>

                <div className="border-t border-[var(--border)] pt-3 text-sm text-[var(--text-secondary)]">
                  <Clock size={15} className="mr-2 inline" />
                  {route.length - 1} navigation sections
                </div>

                <button
                  type="button"
                  onClick={clearRoute}
                  className="w-full rounded-lg border border-[var(--border)] px-4 py-2 text-sm hover:bg-[var(--surface-elevated)]"
                >
                  Clear Route
                </button>
              </div>
            ) : (
              <div className="py-5 text-center">
                <Compass
                  size={32}
                  className="mx-auto mb-3 text-[var(--text-secondary)]"
                />

                <p className="font-semibold">No route selected</p>

                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  Select a starting point and destination to get directions.
                </p>
              </div>
            )}
          </section>

          <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="mb-3 flex items-center gap-2">
              <Building2 size={20} className="text-[var(--primary)]" />
              <h2 className="font-bold">Mall Facilities</h2>
            </div>

            <div className="space-y-2 text-sm text-[var(--text-secondary)]">
              <p>10 destinations across two floors</p>
              <p>Central escalator connection</p>
              <p>Corridor-based route calculation</p>
            </div>
          </section>
        </aside>

        <section className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface-elevated)] px-5 py-4">
            <div>
              <h2 className="font-bold">
                Blueprint Shopping Mall · {activeFloor.name}
              </h2>

              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Illustrative mall layout · Not to scale
              </p>
            </div>

            <div className="flex gap-2">
              {floors.map((floor) => (
                <button
                  key={floor.id}
                  type="button"
                  onClick={() => changeFloor(floor.id)}
                  className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                    currentFloor === floor.id
                      ? 'bg-[var(--primary)] text-white'
                      : 'border border-[var(--border)] hover:bg-[var(--surface)]'
                  }`}
                >
                  {floor.shortName}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[#F5EFE8] p-2 sm:p-5">
            <svg
              viewBox="0 0 800 560"
              className="w-full rounded-lg bg-[#FBF8F5]"
              role="img"
              aria-label={`${activeFloor.name} shopping mall floor plan`}
            >
              {/* Outer building boundary */}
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

              {/* Main horizontal corridor */}
              <rect
                x="55"
                y="240"
                width="690"
                height="100"
                fill="#F9F5EF"
                stroke="#BDA58F"
                strokeWidth="2"
              />

              {/* Lower connecting corridor */}
              <rect
                x="300"
                y="340"
                width="200"
                height="150"
                fill="#F9F5EF"
                stroke="#BDA58F"
                strokeWidth="2"
              />

              {/* Upper shops */}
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

              {/* Lower facilities */}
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

              {/* Dynamic room names */}
              <g
                fill="#39291D"
                fontSize="17"
                fontWeight="600"
                textAnchor="middle"
              >
                {activeFloor.rooms.map((room) => (
                  <text
                    key={room.id}
                    x={room.x}
                    y={room.y}
                  >
                    {room.name}
                  </text>
                ))}
              </g>

              {/* Corridor labels */}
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
                y="365"
                fill="#6D5947"
                fontSize="12"
                textAnchor="middle"
              >
                CONNECTING CORRIDOR
              </text>

              {/* Escalator area */}
              <rect
                x="350"
                y="405"
                width="100"
                height="55"
                rx="5"
                fill="#D6B995"
                stroke="#8A5A32"
                strokeWidth="2"
              />

              <path
                d="M 365 445 L 435 415 M 365 455 L 435 425"
                stroke="#765035"
                strokeWidth="3"
                fill="none"
              />

              <text
                x="400"
                y="475"
                fill="#39291D"
                fontSize="12"
                fontWeight="600"
                textAnchor="middle"
              >
                ESCALATOR
              </text>

              {/* Entrance marker */}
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

              {/* Draw the calculated route for this floor */}
              {routeSegments.map((segment, index) => (
                <polyline
                  key={index}
                  points={segment
                    .map((point) => `${point.x},${point.y}`)
                    .join(' ')}
                  fill="none"
                  stroke="#B45309"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="14 8"
                />
              ))}

              {/* Route waypoint markers */}
              {floorRoute.map((nodeId, index) => {
                const point = navigationNodes[nodeId]

                return (
                  <circle
                    key={`${nodeId}-${index}`}
                    cx={point.x}
                    cy={point.y}
                    r={index === 0 || index === floorRoute.length - 1 ? 11 : 6}
                    fill={
                      index === 0
                        ? '#15803D'
                        : index === floorRoute.length - 1
                          ? '#B45309'
                          : '#FFFFFF'
                    }
                    stroke="#39291D"
                    strokeWidth="3"
                  />
                )
              })}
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
              Shops and facilities
            </span>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default FloorNavigation