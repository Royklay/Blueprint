import { useEffect, useState } from 'react'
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
  Pencil,
  Trash2,
  X,
  Save
} from 'lucide-react'

import Navbar from '../components/Navbar'
import { useAuth } from '../features/authentication/AuthContext'
import { db } from '../firebase/firebase'

import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp
} from 'firebase/firestore'

function BuildingManagement() {
  const { user, logout } = useAuth()

  const [buildings, setBuildings] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    category: 'Office',
    address: '',
    floors: '',
    rooms: '',
    description: ''
  })

  const [editingId, setEditingId] = useState(null)
  const [deleteId, setDeleteId] = useState(null)

  // Load buildings belonging to the signed-in professional.
  useEffect(() => {
    if (!user) {
      setBuildings([])
      setLoading(false)
      return
    }

    const buildingsQuery = query(
      collection(db, 'buildings'),
      where('createdBy', '==', user.uid)
    )

    const unsubscribe = onSnapshot(
      buildingsQuery,
      (snapshot) => {
        const buildingList = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data()
        }))

        setBuildings(buildingList)
        setLoading(false)
      },
      (error) => {
        console.error('Error loading buildings:', error)
        setError('Could not load your buildings.')
        setLoading(false)
      }
    )

    return unsubscribe
  }, [user])

  // Update form values when the professional types.
  function handleChange(event) {
    const { name, value } = event.target

    setFormData((current) => ({
      ...current,
      [name]: value
    }))
  }

  // Clear the form after saving or cancelling.
  function resetForm() {
    setFormData({
      name: '',
      category: 'Office',
      address: '',
      floors: '',
      rooms: '',
      description: ''
    })

    setEditingId(null)
  }

  // Save a new building or update an existing one.
  async function handleSubmit(event) {
    event.preventDefault()

    if (!user) {
      setError('Please sign in before managing buildings.')
      return
    }

    setSaving(true)
    setError('')

    try {
      const buildingData = {
        ...formData,
        floors: Number(formData.floors),
        rooms: Number(formData.rooms),
        updatedAt: serverTimestamp()
      }

      if (editingId) {
        await updateDoc(
          doc(db, 'buildings', editingId),
          buildingData
        )
      } else {
        await addDoc(collection(db, 'buildings'), {
          ...buildingData,
          createdBy: user.uid,
          createdAt: serverTimestamp()
        })
      }

      resetForm()
    } catch (error) {
      console.error('Error saving building:', error)
      setError('Could not save the building. Check your Firebase permissions.')
    } finally {
      setSaving(false)
    }
  }

  // Load a selected building into the form.
  function handleEdit(building) {
    setFormData({
      name: building.name,
      category: building.category,
      address: building.address,
      floors: String(building.floors),
      rooms: String(building.rooms),
      description: building.description || ''
    })

    setEditingId(building.id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Delete a building from Firestore.
  async function handleDelete() {
    try {
      await deleteDoc(doc(db, 'buildings', deleteId))

      if (editingId === deleteId) {
        resetForm()
      }

      setDeleteId(null)
      setError('')
    } catch (error) {
      console.error('Error deleting building:', error)
      setError('Could not delete this building.')
    }
  }

  // Sign out of the professional account.
  async function handleLogout() {
    try {
      await logout()
    } catch (error) {
      console.error('Logout failed:', error)
      setError('Could not sign out. Please try again.')
    }
  }

  // Admin sidebar navigation.
  const adminLinks = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'My Buildings', path: '/building-management', icon: Building2 },
    { name: 'Floors', path: '/floors', icon: Layers },
    { name: 'Rooms', path: '/rooms', icon: DoorOpen },
    { name: 'Upload Floor Plans', path: '/upload-plans', icon: Upload },
    { name: 'Settings', path: '/admin-settings', icon: Settings }
  ]

  const navLinkStyle = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[var(--primary)] text-[#1A120B]'
        : 'text-[#D5C7BA] hover:bg-[#1A1E24] hover:text-white'
    }`

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)]">

      <Navbar />

      <div className="flex flex-1">

        {/* Admin sidebar */}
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
              className="flex items-center gap-3 px-3 py-2 text-sm text-[#D5C7BA] hover:text-white"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </aside>

        {/* Main workspace */}
        <div className="flex-1 min-w-0 flex flex-col">

          <header className="h-16 px-6 lg:px-8 bg-[var(--surface)] border-b border-[var(--border)] flex items-center justify-between">
            <h2 className="font-semibold">Building Management</h2>

            <span className="text-sm text-[var(--text-secondary)]">
              Manage your buildings
            </span>
          </header>

          <main className="flex-1 max-w-7xl w-full mx-auto p-6 lg:p-8 grid grid-cols-1 xl:grid-cols-12 gap-8">

            {/* Managed buildings list */}
            <section className="xl:col-span-8 flex flex-col gap-6">

              <div>
                <h1 className="text-2xl font-bold mb-2">
                  Managed Buildings
                </h1>

                <p className="text-sm text-[var(--text-secondary)]">
                  Add, edit and manage your building information.
                </p>
              </div>

              {error && (
                <p className="rounded-lg border border-red-300 bg-red-50 text-red-700 p-3 text-sm">
                  {error}
                </p>
              )}

              {loading ? (
                <p className="text-sm text-[var(--text-secondary)]">
                  Loading your buildings...
                </p>
              ) : buildings.length === 0 ? (
                <div className="bg-[var(--surface)] border border-dashed border-[var(--border)] rounded-xl p-10 text-center">
                  <Building2
                    size={40}
                    className="mx-auto mb-4 text-[var(--primary)]"
                  />

                  <h2 className="font-semibold text-lg mb-2">
                    No buildings added yet
                  </h2>

                  <p className="text-sm text-[var(--text-secondary)] max-w-sm mx-auto">
                    Your buildings will appear here after you add them using the form.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {buildings.map((building) => (
                    <article
                      key={building.id}
                      className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6 flex flex-col gap-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="inline-block text-xs font-semibold text-[var(--primary)] bg-[var(--surface-elevated)] px-3 py-1 rounded-full mb-3">
                            {building.category}
                          </span>

                          <h2 className="text-lg font-semibold">
                            {building.name}
                          </h2>

                          <p className="text-sm text-[var(--text-secondary)] mt-1">
                            {building.address}
                          </p>
                        </div>

                        <Building2
                          size={28}
                          className="text-[var(--primary)] shrink-0"
                        />
                      </div>

                      <div className="flex flex-wrap gap-4 text-sm text-[var(--text-secondary)]">
                        <span>{building.floors} floors</span>
                        <span>{building.rooms} rooms</span>
                      </div>

                      {building.description && (
                        <p className="text-sm text-[var(--text-secondary)]">
                          {building.description}
                        </p>
                      )}

                      <div className="border-t border-[var(--border)] pt-4 flex flex-wrap gap-3">
                        <button
                          onClick={() => handleEdit(building)}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--surface-elevated)] text-[var(--text)] text-sm hover:opacity-80"
                        >
                          <Pencil size={16} />
                          Edit
                        </button>

                        <button
                          onClick={() => setDeleteId(building.id)}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg border border-red-300 text-red-600 text-sm hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                          Delete
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* Add or edit building form */}
            <aside className="xl:col-span-4">
              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6 sticky top-6">

                <div className="flex items-center gap-2 pb-4 border-b border-[var(--border)] mb-5">
                  <Building2 size={20} className="text-[var(--primary)]" />

                  <h2 className="text-lg font-semibold">
                    {editingId ? 'Edit Building' : 'Add New Building'}
                  </h2>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">

                  <label className="flex flex-col gap-2 text-sm font-medium">
                    Building Name

                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter building name"
                      required
                      className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-3 outline-none focus:border-[var(--primary)]"
                    />
                  </label>

                  <label className="flex flex-col gap-2 text-sm font-medium">
                    Category

                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-3 outline-none focus:border-[var(--primary)]"
                    >
                      <option>Office</option>
                      <option>Commercial Building</option>
                      <option>Institution</option>
                      <option>Hospital</option>
                      <option>Residential</option>
                      <option>Other</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-2 text-sm font-medium">
                    Building Address

                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="Enter building address"
                      required
                      className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-3 outline-none focus:border-[var(--primary)]"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="flex flex-col gap-2 text-sm font-medium">
                      Total Floors

                      <input
                        type="number"
                        name="floors"
                        value={formData.floors}
                        onChange={handleChange}
                        min="1"
                        required
                        className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-3 outline-none focus:border-[var(--primary)]"
                      />
                    </label>

                    <label className="flex flex-col gap-2 text-sm font-medium">
                      Initial Rooms

                      <input
                        type="number"
                        name="rooms"
                        value={formData.rooms}
                        onChange={handleChange}
                        min="0"
                        required
                        className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-3 outline-none focus:border-[var(--primary)]"
                      />
                    </label>
                  </div>

                  <label className="flex flex-col gap-2 text-sm font-medium">
                    Description

                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      rows="3"
                      placeholder="Describe the building"
                      className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-3 outline-none focus:border-[var(--primary)]"
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full flex items-center justify-center gap-2 rounded-lg bg-[var(--primary)] text-[#1A120B] font-semibold py-3 hover:opacity-90 disabled:opacity-60"
                  >
                    <Save size={17} />
                    {saving
                      ? 'Saving...'
                      : editingId
                        ? 'Update Building'
                        : 'Save Building'}
                  </button>

                  {editingId && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="w-full flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] py-3 text-sm"
                    >
                      <X size={17} />
                      Cancel Editing
                    </button>
                  )}
                </form>
              </div>
            </aside>
          </main>

          {/* Admin footer */}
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

      {/* Delete confirmation dialog */}
      {deleteId !== null && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-5">
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6 max-w-md w-full">

            <h2 className="text-lg font-semibold mb-3">
              Delete Building?
            </h2>

            <p className="text-sm text-[var(--text-secondary)] mb-6">
              Are you sure you want to delete this building?
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 rounded-lg border border-[var(--border)] text-sm"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default BuildingManagement