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
  Plus,
  Pencil,
  Save,
  X,
  Loader2,
  FileImage
} from 'lucide-react'

import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp
} from 'firebase/firestore'

import Navbar from '../components/Navbar'
import { db } from '../firebase/firebase'
import { useAuth } from '../features/authentication/AuthContext'

function Floors() {
  const { user, logout } = useAuth()

  const [buildings, setBuildings] = useState([])
  const [selectedBuildingId, setSelectedBuildingId] = useState('')
  const [floors, setFloors] = useState([])

  const [floorName, setFloorName] = useState('')
  const [editingId, setEditingId] = useState(null)

  const [loadingBuildings, setLoadingBuildings] = useState(true)
  const [loadingFloors, setLoadingFloors] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  // Load buildings belonging to the signed-in professional.
  useEffect(() => {
    if (!user) {
      setBuildings([])
      setLoadingBuildings(false)
      return
    }

    const unsubscribe = onSnapshot(
      collection(db, 'buildings'),
      (snapshot) => {
        const myBuildings = snapshot.docs
          .map((item) => ({ id: item.id, ...item.data() }))
          .filter((building) => building.createdBy === user.uid)

        setBuildings(myBuildings)
        setSelectedBuildingId((current) => {
          if (myBuildings.some((building) => building.id === current)) {
            return current
          }

          return myBuildings[0]?.id || ''
        })

        setLoadingBuildings(false)
        setError('')
      },
      (firebaseError) => {
        console.error('Error loading buildings:', firebaseError)
        setError('Could not load your buildings.')
        setLoadingBuildings(false)
      }
    )

    return unsubscribe
  }, [user])

  // Load floors belonging to the selected building.
  useEffect(() => {
    if (!selectedBuildingId) {
      setFloors([])
      setLoadingFloors(false)
      return
    }

    setLoadingFloors(true)

    const floorsRef = collection(
      db,
      'buildings',
      selectedBuildingId,
      'floors'
    )

    const unsubscribe = onSnapshot(
      floorsRef,
      (snapshot) => {
        const floorList = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data()
        }))

        setFloors(floorList)
        setLoadingFloors(false)
        setError('')
      },
      (firebaseError) => {
        console.error('Error loading floors:', firebaseError)
        setError('Could not load floors for this building.')
        setLoadingFloors(false)
      }
    )

    return unsubscribe
  }, [selectedBuildingId])

  // Save a new floor or rename an existing floor.
  async function handleSubmit(event) {
    event.preventDefault()

    if (!selectedBuildingId || !floorName.trim()) {
      setError('Select a building and enter a floor name.')
      return
    }

    setSaving(true)
    setError('')
    setMessage('')

    try {
      const floorsRef = collection(
        db,
        'buildings',
        selectedBuildingId,
        'floors'
      )

      if (editingId) {
        await updateDoc(
          doc(db, 'buildings', selectedBuildingId, 'floors', editingId),
          {
            name: floorName.trim(),
            updatedAt: serverTimestamp()
          }
        )

        setMessage('Floor name updated successfully.')
      } else {
        const alreadyExists = floors.some(
          (floor) => floor.name.toLowerCase() === floorName.trim().toLowerCase()
        )

        if (alreadyExists) {
          setError('A floor with that name already exists.')
          setSaving(false)
          return
        }

        await addDoc(floorsRef, {
          name: floorName.trim(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        })

        setMessage('Floor added successfully.')
      }

      setFloorName('')
      setEditingId(null)
    } catch (firebaseError) {
      console.error('Error saving floor:', firebaseError)
      setError('Could not save the floor. Check your Firestore permissions.')
    } finally {
      setSaving(false)
    }
  }

  // Prepare a floor for editing.
  function handleEdit(floor) {
    setFloorName(floor.name)
    setEditingId(floor.id)
    setMessage('')
    setError('')
  }

  // Clear the form.
  function resetForm() {
    setFloorName('')
    setEditingId(null)
    setError('')
    setMessage('')
  }

  async function handleLogout() {
    try {
      await logout()
    } catch (firebaseError) {
      console.error('Logout failed:', firebaseError)
      setError('Could not sign out. Please try again.')
    }
  }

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

  const selectedBuilding = buildings.find(
    (building) => building.id === selectedBuildingId
  )

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)]">
      <Navbar />

      <div className="flex flex-1">
        <aside className="w-64 shrink-0 bg-[#0B0D10] text-white hidden lg:flex flex-col justify-between">
          <div>
            <div className="h-16 px-6 flex items-center gap-3 border-b border-[#2E333D]">
              <div className="w-8 h-8 rounded bg-[#C89B6E] text-[#1A120B] flex items-center justify-center">
                <Building2 size={19} />
              </div>
              <span className="font-bold tracking-wider">ADMIN PORTAL</span>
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
            <Link to="/" className="flex items-center gap-3 px-3 py-2 text-sm text-[#D5C7BA] hover:text-white">
              <Globe size={18} />
              Public Portal
            </Link>

            <button onClick={handleLogout} className="flex items-center gap-3 px-3 py-2 text-sm text-[#D5C7BA] hover:text-white text-left">
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </aside>

        <div className="flex-1 min-w-0 flex flex-col">
          <header className="h-16 px-6 lg:px-8 bg-[var(--surface)] border-b border-[var(--border)] flex items-center justify-between">
            <h2 className="font-semibold">Floor Management</h2>
            <span className="text-sm text-[var(--text-secondary)]">
              Manage building floors
            </span>
          </header>

          <main className="flex-1 max-w-7xl w-full mx-auto p-6 lg:p-8 flex flex-col gap-8">
            <section>
              <h1 className="text-2xl font-bold mb-2">Floor Management</h1>
              <p className="text-sm text-[var(--text-secondary)]">
                Add floors to your buildings and manage their uploaded floor plans.
              </p>
            </section>

            {error && (
              <p className="rounded-lg border border-red-300 bg-red-50 text-red-700 p-3 text-sm">
                {error}
              </p>
            )}

            {message && (
              <p className="rounded-lg border border-green-300 bg-green-50 text-green-800 p-3 text-sm">
                {message}
              </p>
            )}

            <section className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6">
              <label className="block text-sm font-semibold mb-2">
                Select Building
              </label>

              {loadingBuildings ? (
                <p className="text-sm text-[var(--text-secondary)]">Loading buildings...</p>
              ) : buildings.length === 0 ? (
                <div className="text-sm text-[var(--text-secondary)]">
                  You have not added a building yet.{' '}
                  <Link to="/building-management" className="text-[var(--primary)] font-semibold hover:underline">
                    Add a building
                  </Link>
                </div>
              ) : (
                <select
                  value={selectedBuildingId}
                  onChange={(event) => {
                    setSelectedBuildingId(event.target.value)
                    resetForm()
                  }}
                  className="w-full max-w-xl rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 outline-none focus:border-[var(--primary)]"
                >
                  {buildings.map((building) => (
                    <option key={building.id} value={building.id}>
                      {building.name}
                    </option>
                  ))}
                </select>
              )}
            </section>

            {selectedBuilding && (
              <section className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                <div className="xl:col-span-7 flex flex-col gap-4">
                  <div>
                    <h2 className="text-lg font-semibold">
                      Floors in {selectedBuilding.name}
                    </h2>
                    <p className="text-sm text-[var(--text-secondary)]">
                      {floors.length} floor{floors.length === 1 ? '' : 's'} registered
                    </p>
                  </div>

                  {loadingFloors ? (
                    <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                      <Loader2 size={18} className="animate-spin" />
                      Loading floors...
                    </div>
                  ) : floors.length === 0 ? (
                    <div className="bg-[var(--surface)] border border-dashed border-[var(--border)] rounded-xl p-10 text-center">
                      <Layers size={38} className="mx-auto mb-3 text-[var(--primary)]" />
                      <h3 className="font-semibold mb-2">No floors added yet</h3>
                      <p className="text-sm text-[var(--text-secondary)]">
                        Use the form to add the first floor to this building.
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {floors.map((floor) => (
                        <article
                          key={floor.id}
                          className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-11 h-11 rounded-lg bg-[var(--surface-elevated)] text-[var(--primary)] flex items-center justify-center">
                              <Layers size={22} />
                            </div>

                            <div>
                              <h3 className="font-semibold">{floor.name}</h3>
                              <p className="text-xs text-[var(--text-secondary)] mt-1 flex items-center gap-1">
                                <FileImage size={14} />
                                {floor.plan?.originalName || 'No floor plan uploaded'}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() => handleEdit(floor)}
                              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--surface-elevated)] text-sm hover:opacity-80"
                            >
                              <Pencil size={15} />
                              Rename
                            </button>

                            <Link
                              to="/upload-plans"
                              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--primary)] text-[#1A120B] text-sm font-semibold hover:opacity-90"
                            >
                              <Upload size={15} />
                              Floor Plan
                            </Link>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>

                <aside className="xl:col-span-5">
                  <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6">
                    <div className="flex items-center gap-3 mb-5">
                      <Layers size={21} className="text-[var(--primary)]" />
                      <h2 className="text-lg font-semibold">
                        {editingId ? 'Rename Floor' : 'Add New Floor'}
                      </h2>
                    </div>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                      <label className="flex flex-col gap-2 text-sm font-medium">
                        Floor Name
                        <input
                          type="text"
                          value={floorName}
                          onChange={(event) => setFloorName(event.target.value)}
                          placeholder="e.g. Ground Floor"
                          required
                          className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 outline-none focus:border-[var(--primary)]"
                        />
                      </label>

                      <button
                        type="submit"
                        disabled={saving}
                        className="w-full flex items-center justify-center gap-2 rounded-lg bg-[var(--primary)] text-[#1A120B] font-semibold py-3 disabled:opacity-60"
                      >
                        {saving ? (
                          <Loader2 size={17} className="animate-spin" />
                        ) : editingId ? (
                          <Save size={17} />
                        ) : (
                          <Plus size={17} />
                        )}
                        {saving ? 'Saving...' : editingId ? 'Update Floor' : 'Add Floor'}
                      </button>

                      {editingId && (
                        <button
                          type="button"
                          onClick={resetForm}
                          className="w-full flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] py-3 text-sm"
                        >
                          <X size={17} />
                          Cancel
                        </button>
                      )}
                    </form>
                  </div>
                </aside>
              </section>
            )}
          </main>

          <footer className="bg-[#0B0D10] text-white border-t border-[#2E333D] px-6 lg:px-8 py-8">
            <div className="max-w-7xl mx-auto">
              <h2 className="font-bold tracking-wider mb-2">BLUEPRINT</h2>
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

export default Floors