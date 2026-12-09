import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'

import {
  LayoutDashboard,
  Building2,
  Layers,
  DoorOpen,
  Upload,
  Settings,
  Globe,
  LogOut,
  Plus,
  Route,
  Box,
  Loader2
} from 'lucide-react'

import { collection, onSnapshot } from 'firebase/firestore'

import Navbar from '../components/Navbar'
import { db } from '../firebase/firebase'
import { useAuth } from '../features/authentication/AuthContext'

function AdminDashboard() {
  const { user, logout, loading: authLoading } = useAuth()
  const navigate = useNavigate()

  const [buildings, setBuildings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Load buildings belonging to the signed-in professional.
  useEffect(() => {
    if (authLoading) return

    if (!user) {
      setBuildings([])
      setLoading(false)
      navigate('/login')
      return
    }

    const unsubscribe = onSnapshot(
      collection(db, 'buildings'),
      (snapshot) => {
        const allBuildings = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data()
        }))

        const myBuildings = allBuildings
          .filter((building) => building.createdBy === user.uid)
          .sort((a, b) => {
            const dateA = a.createdAt?.toMillis?.() || 0
            const dateB = b.createdAt?.toMillis?.() || 0
            return dateB - dateA
          })

        setBuildings(myBuildings)
        setLoading(false)
        setError('')
      },
      (firebaseError) => {
        console.error('Dashboard error:', firebaseError)
        setError('Could not load your building information.')
        setLoading(false)
      }
    )

    return unsubscribe
  }, [user, authLoading, navigate])

  // Calculate dashboard statistics from the professional's buildings.
  const totalBuildings = buildings.length

  const totalFloors = buildings.reduce(
    (total, building) => total + (Number(building.floors) || 0),
    0
  )

  const totalRooms = buildings.reduce(
    (total, building) => total + (Number(building.rooms) || 0),
    0
  )

  const statistics = [
    {
      title: 'My Buildings',
      value: totalBuildings,
      description: 'Buildings you have added',
      icon: Building2
    },
    {
      title: 'Total Floors',
      value: totalFloors,
      description: 'Floors registered',
      icon: Layers
    },
    {
      title: 'Total Rooms',
      value: totalRooms,
      description: 'Rooms registered',
      icon: DoorOpen
    }
  ]

  const adminLinks = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'My Buildings', path: '/building-management', icon: Building2 },
    { name: 'Floors', path: '/floors', icon: Layers },
    { name: 'Rooms', path: '/rooms', icon: DoorOpen },
    { name: 'Upload Floor Plans', path: '/upload-plans', icon: Upload },
    { name: 'Settings', path: '/admin-settings', icon: Settings }
  ]

  const quickActions = [
    {
      title: 'Add Building',
      description: 'Register a new building',
      icon: Building2,
      path: '/building-management'
    },
    {
      title: 'Upload Floor Plan',
      description: 'Add a building floor plan',
      icon: Upload,
      path: '/upload-plans'
    },
    {
      title: 'Test 2D Navigation',
      description: 'Search for a room and find a route',
      icon: Route,
      path: '/2d-navigation'
    },
    {
      title: '3D Building Explorer',
      description: 'View the demonstration building',
      icon: Box,
      path: '/3d-explorer'
    }
  ]

  const navLinkStyle = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[var(--primary)] text-[#1A120B]'
        : 'text-[#D5C7BA] hover:bg-[#1A1E24] hover:text-white'
    }`

  async function handleLogout() {
    try {
      await logout()
      navigate('/login')
    } catch (logoutError) {
      console.error('Logout failed:', logoutError)
      setError('Could not sign out. Please try again.')
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)]">

      <Navbar />

      <div className="flex flex-1">

        {/* Administrator sidebar */}
        <aside className="w-64 shrink-0 bg-[#0B0D10] text-white hidden lg:flex flex-col justify-between">

          <div>
            <div className="h-16 px-6 flex items-center gap-3 border-b border-[#2E333D]">
              <div className="w-8 h-8 rounded bg-[#C89B6E] text-[#1A120B] flex items-center justify-center">
                <Building2 size={19} />
              </div>

              <span className="font-bold tracking-wider">
                ADMIN PORTAL
              </span>
            </div>

            <nav className="p-4 flex flex-col gap-1">
              {adminLinks.map((item) => {
                const Icon = item.icon

                return (
                  <NavLink
                    key={item.name}
                    to={item.path}
                    end={item.path === '/admin'}
                    className={navLinkStyle}
                  >
                    <Icon size={19} />
                    {item.name}
                  </NavLink>
                )
              })}
            </nav>
          </div>

          <div className="p-4 border-t border-[#2E333D] flex flex-col gap-2">
            <Link
              to="/"
              className="flex items-center gap-3 px-3 py-2 text-sm text-[#D5C7BA] hover:text-white"
            >
              <Globe size={18} />
              Public Portal
            </Link>

            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-3 py-2 text-sm text-[#D5C7BA] hover:text-white text-left"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </aside>

        {/* Dashboard workspace */}
        <div className="flex-1 min-w-0 flex flex-col">

          <header className="h-16 px-6 lg:px-8 bg-[var(--surface)] border-b border-[var(--border)] flex items-center justify-between">
            <h2 className="font-semibold text-sm sm:text-base">
              Administrator Workspace
            </h2>

            <span className="text-sm text-[var(--text-secondary)]">
              {user?.displayName || user?.email || 'Professional'}
            </span>
          </header>

          <main className="flex-1 w-full max-w-7xl mx-auto p-6 lg:p-8 flex flex-col gap-8">

            {/* Welcome section */}
            <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold mb-2">
                  Welcome back
                </h1>

                <p className="text-sm text-[var(--text-secondary)] leading-6">
                  Manage your buildings, floors, rooms and architectural plans.
                </p>
              </div>

              <Link
                to="/building-management"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[var(--primary)] text-[#1A120B] font-semibold text-sm hover:opacity-90"
              >
                <Plus size={18} />
                Add Building
              </Link>
            </section>

            {/* Loading and error messages */}
            {loading && (
              <div className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
                <Loader2 size={19} className="animate-spin" />
                Loading your dashboard...
              </div>
            )}

            {error && (
              <div className="rounded-lg border border-red-300 bg-red-50 text-red-700 p-4 text-sm">
                {error}
              </div>
            )}

            {/* Statistics */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {statistics.map((item) => {
                const Icon = item.icon

                return (
                  <article
                    key={item.title}
                    className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-sm text-[var(--text-secondary)] mb-2">
                        {item.title}
                      </p>

                      <h2 className="text-3xl font-bold mb-2">
                        {loading ? '—' : item.value}
                      </h2>

                      <p className="text-xs text-[var(--text-secondary)]">
                        {item.description}
                      </p>
                    </div>

                    <div className="w-12 h-12 rounded-lg bg-[var(--surface-elevated)] text-[var(--primary)] flex items-center justify-center">
                      <Icon size={24} />
                    </div>
                  </article>
                )
              })}
            </section>

            {/* Quick actions */}
            <section>
              <h2 className="text-lg font-semibold mb-4">
                Quick Actions
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {quickActions.map((item) => {
                  const Icon = item.icon

                  return (
                    <Link
                      key={item.title}
                      to={item.path}
                      className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 flex items-center gap-4 hover:border-[var(--primary)] hover:bg-[var(--surface-elevated)] transition"
                    >
                      <Icon size={23} className="text-[var(--primary)] shrink-0" />

                      <div>
                        <h3 className="font-semibold text-sm">
                          {item.title}
                        </h3>

                        <p className="text-xs text-[var(--text-secondary)] mt-1">
                          {item.description}
                        </p>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </section>

            {/* Recently added buildings */}
            <section>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <h2 className="text-lg font-semibold">
                  My Buildings
                </h2>

                <Link
                  to="/building-management"
                  className="text-sm text-[var(--primary)] font-semibold hover:underline"
                >
                  Manage Buildings
                </Link>
              </div>

              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl overflow-x-auto">

                {loading ? (
                  <p className="p-6 text-sm text-[var(--text-secondary)]">
                    Loading buildings...
                  </p>
                ) : buildings.length === 0 ? (
                  <div className="p-10 text-center">
                    <Building2
                      size={38}
                      className="mx-auto mb-3 text-[var(--primary)]"
                    />

                    <h3 className="font-semibold mb-2">
                      No buildings added yet
                    </h3>

                    <p className="text-sm text-[var(--text-secondary)] mb-5">
                      Add your first building to get started.
                    </p>

                    <Link
                      to="/building-management"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--primary)] text-white text-sm font-semibold"
                    >
                      <Plus size={16} />
                      Add Building
                    </Link>
                  </div>
                ) : (
                  <table className="w-full text-left min-w-[650px]">
                    <thead className="bg-[var(--surface-elevated)] border-b border-[var(--border)]">
                      <tr>
                        <th className="px-5 py-4 text-xs font-semibold">Building Name</th>
                        <th className="px-5 py-4 text-xs font-semibold">Category</th>
                        <th className="px-5 py-4 text-xs font-semibold">Floors</th>
                        <th className="px-5 py-4 text-xs font-semibold">Rooms</th>
                        <th className="px-5 py-4 text-xs font-semibold text-right">Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {buildings.map((building) => (
                        <tr
                          key={building.id}
                          className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-elevated)]"
                        >
                          <td className="px-5 py-4 text-sm font-medium">
                            {building.name}
                          </td>

                          <td className="px-5 py-4 text-sm text-[var(--text-secondary)]">
                            {building.category}
                          </td>

                          <td className="px-5 py-4 text-sm text-[var(--text-secondary)]">
                            {building.floors ?? 0}
                          </td>

                          <td className="px-5 py-4 text-sm text-[var(--text-secondary)]">
                            {building.rooms ?? 0}
                          </td>

                          <td className="px-5 py-4 text-right">
                            <Link
                              to="/building-management"
                              className="text-sm font-semibold text-[var(--primary)] hover:underline"
                            >
                              Manage
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

              </div>
            </section>
          </main>

          <footer className="bg-[#0B0D10] text-white border-t border-[#2E333D] px-6 lg:px-8 py-8">
            <div className="max-w-7xl mx-auto">
              <h2 className="font-bold tracking-wider mb-2">
                BLUEPRINT
              </h2>

              <p className="text-sm text-[#D5C7BA]">
                Indoor Navigation and Building Visualization Platform.
                Explore. Navigate. Understand.
              </p>
            </div>
          </footer>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard