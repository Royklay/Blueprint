import { Link, NavLink } from 'react-router-dom'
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
  FileText
} from 'lucide-react'

import Navbar from '../components/Navbar'

function AdminDashboard() {

  // Navigation links for the admin sidebar
  const adminLinks = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'My Buildings', path: '/building-management', icon: Building2 },
    { name: 'Floors', path: '/floors', icon: Layers },
    { name: 'Rooms', path: '/rooms', icon: DoorOpen },
    { name: 'Upload Floor Plans', path: '/upload-plans', icon: Upload },
    { name: 'Settings', path: '/admin-settings', icon: Settings }
  ]

  // Temporary dashboard statistics
  const statistics = [
    {
      title: 'Total Buildings',
      value: '12',
      description: 'All 12 published',
      icon: Building2
    },
    {
      title: 'Total Floors',
      value: '86',
      description: '82 with 2D and 3D maps',
      icon: Layers
    },
    {
      title: 'Total Rooms',
      value: '1,420',
      description: 'Indexed for routing',
      icon: DoorOpen
    }
  ]

  // Temporary building records
  const buildings = [
    {
      name: 'Meridian Commerce Tower',
      category: 'Office',
      floors: 18,
      rooms: 240,
      status: 'Published'
    },
    {
      name: 'Civic Innovation Hub',
      category: 'Institution',
      floors: 6,
      rooms: 94,
      status: 'Published'
    },
    {
      name: 'Vertex R&D Campus',
      category: 'Office',
      floors: 9,
      rooms: 156,
      status: 'Pending Floor 9'
    }
  ]

  // Quick actions available to administrators
  const quickActions = [
    {
      title: 'Upload Floor Plan',
      description: 'PDF, PNG or JPG',
      icon: Upload,
      path: '/upload-plans'
    },
    {
      title: 'Manage Buildings',
      description: 'Add floors and rooms',
      icon: Building2,
      path: '/building-management'
    },
    {
      title: 'Test 2D Routing',
      description: 'Verify room paths',
      icon: Route,
      path: '/navigation'
    },
    {
      title: 'Technical Plans',
      description: 'Manage permissions',
      icon: FileText,
      path: '/technical-plans'
    }
  ]

  // Style for active and inactive sidebar links
  const navLinkStyle = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[var(--primary)] text-[#1A120B]'
        : 'text-[#D5C7BA] hover:bg-[#1A1E24] hover:text-white'
    }`

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)]">

      {/* Shared homepage navigation */}
      <Navbar />

      <div className="flex flex-1 min-h-screen">

        {/* Admin sidebar */}
        <aside className="w-64 shrink-0 bg-[#0B0D10] text-white hidden lg:flex flex-col justify-between">

          <div>
            {/* Sidebar branding */}
            <div className="h-16 px-6 flex items-center gap-3 border-b border-[#2E333D]">
              <div className="w-8 h-8 rounded bg-[#C89B6E] text-[#1A120B] flex items-center justify-center">
                <Building2 size={19} />
              </div>

              <span className="font-bold tracking-wider">
                ADMIN PORTAL
              </span>
            </div>

            {/* Admin navigation links */}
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
                    <span>{item.name}</span>
                  </NavLink>
                )
              })}
            </nav>
          </div>

          {/* Sidebar bottom links */}
          <div className="p-4 border-t border-[#2E333D] flex flex-col gap-2">
            <Link
              to="/"
              className="flex items-center gap-3 px-3 py-2 text-sm text-[#D5C7BA] hover:text-white hover:bg-[#1A1E24] rounded-lg"
            >
              <Globe size={18} />
              Public Portal
            </Link>

            <Link
              to="/login"
              className="flex items-center gap-3 px-3 py-2 text-sm text-[#D5C7BA] hover:text-white hover:bg-[#1A1E24] rounded-lg"
            >
              <LogOut size={18} />
              Logout
            </Link>
          </div>
        </aside>

        {/* Main dashboard content */}
        <div className="flex-1 min-w-0 flex flex-col">

          {/* Dashboard top bar */}
          <header className="h-16 px-6 lg:px-8 bg-[var(--surface)] border-b border-[var(--border)] flex items-center justify-between">
            <h2 className="font-semibold text-sm sm:text-base">
              Administrator Workspace
            </h2>

            <div className="flex items-center gap-3">
              <span className="hidden sm:block text-sm text-[var(--text-secondary)]">
                Building Administrator
              </span>

              <div className="w-9 h-9 rounded-full bg-[var(--surface-elevated)] text-[var(--primary)] flex items-center justify-center font-semibold text-sm">
                BA
              </div>
            </div>
          </header>

          <main className="flex-1 w-full max-w-7xl mx-auto p-6 lg:p-8 flex flex-col gap-8">

            {/* Welcome section */}
            <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold mb-2">
                  Welcome back, Administrator
                </h1>

                <p className="text-sm text-[var(--text-secondary)] leading-6">
                  Manage your buildings, floors, rooms and uploaded architectural plans.
                </p>
              </div>

              <Link
                to="/building-management"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[var(--primary)] text-[#1A120B] font-semibold text-sm hover:opacity-90 transition"
              >
                <Plus size={18} />
                Add Building
              </Link>
            </section>

            {/* Statistics cards */}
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
                        {item.value}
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
                  Recently Added Buildings
                </h2>

                <Link
                  to="/building-management"
                  className="text-sm text-[var(--primary)] font-semibold hover:underline"
                >
                  View All Buildings
                </Link>
              </div>

              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl overflow-x-auto">
                <table className="w-full text-left min-w-[650px]">
                  <thead className="bg-[var(--surface-elevated)] border-b border-[var(--border)]">
                    <tr>
                      <th className="px-5 py-4 text-xs font-semibold">Building Name</th>
                      <th className="px-5 py-4 text-xs font-semibold">Category</th>
                      <th className="px-5 py-4 text-xs font-semibold">Floors</th>
                      <th className="px-5 py-4 text-xs font-semibold">Rooms</th>
                      <th className="px-5 py-4 text-xs font-semibold">Status</th>
                      <th className="px-5 py-4 text-xs font-semibold text-right">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {buildings.map((building) => (
                      <tr
                        key={building.name}
                        className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-elevated)]"
                      >
                        <td className="px-5 py-4 text-sm font-medium">
                          {building.name}
                        </td>

                        <td className="px-5 py-4 text-sm text-[var(--text-secondary)]">
                          {building.category}
                        </td>

                        <td className="px-5 py-4 text-sm text-[var(--text-secondary)]">
                          {building.floors}
                        </td>

                        <td className="px-5 py-4 text-sm text-[var(--text-secondary)]">
                          {building.rooms}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${
                              building.status === 'Published'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {building.status}
                          </span>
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
              </div>
            </section>
          </main>

          {/* Admin footer */}
          <footer className="bg-[#0B0D10] text-white border-t border-[#2E333D] px-6 lg:px-8 py-8">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between gap-5">
              <div>
                <h2 className="font-bold tracking-wider mb-2">
                  BLUEPRINT
                </h2>

                <p className="text-sm text-[#D5C7BA] max-w-md leading-6">
                  Indoor Navigation and Building Visualization Platform.
                  Explore. Navigate. Understand.
                </p>
              </div>

              <div className="flex flex-col gap-2 text-sm text-[#D5C7BA]">
                <Link to="/explore" className="hover:text-white">
                  Explore Buildings
                </Link>

                <Link to="/navigation" className="hover:text-white">
                  2D Floor Navigation
                </Link>

                <Link to="/3d-explorer" className="hover:text-white">
                  3D Building Explorer
                </Link>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard