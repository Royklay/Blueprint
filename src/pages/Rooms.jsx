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
  MapPin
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

function Rooms() {
  const { user, logout } = useAuth()

  const [buildings, setBuildings] = useState([])
  const [floors, setFloors] = useState([])
  const [rooms, setRooms] = useState([])

  const [selectedBuildingId, setSelectedBuildingId] = useState('')
  const [selectedFloorId, setSelectedFloorId] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    type: 'Office',
    x: '50',
    y: '50',
    description: ''
  })

  const [editingId, setEditingId] = useState(null)
  const [loadingBuildings, setLoadingBuildings] = useState(true)
  const [loadingFloors, setLoadingFloors] = useState(false)
  const [loadingRooms, setLoadingRooms] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  // Load buildings owned by the signed-in professional.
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

        setSelectedBuildingId((current) =>
          myBuildings.some((building) => building.id === current)
            ? current
            : myBuildings[0]?.id || ''
        )

        setLoadingBuildings(false)
      },
      (firebaseError) => {
        console.error('Error loading buildings:', firebaseError)
        setError('Could not load your buildings.')
        setLoadingBuildings(false)
      }
    )

    return unsubscribe
  }, [user])

  // Load floors whenever the selected building changes.
  useEffect(() => {
    if (!selectedBuildingId) {
      setFloors([])
      setSelectedFloorId('')
      setLoadingFloors(false)
      return
    }

    setLoadingFloors(true)
    setSelectedFloorId('')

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
        setSelectedFloorId((current) =>
          floorList.some((floor) => floor.id === current)
            ? current
            : floorList[0]?.id || ''
        )

        setLoadingFloors(false)
      },
      (firebaseError) => {
        console.error('Error loading floors:', firebaseError)
        setError('Could not load floors.')
        setLoadingFloors(false)
      }
    )

    return unsubscribe
  }, [selectedBuildingId])

  // Load rooms belonging to the selected floor.
  useEffect(() => {
    if (!selectedBuildingId || !selectedFloorId) {
      setRooms([])
      setLoadingRooms(false)
      return
    }

    setLoadingRooms(true)

    const roomsRef = collection(
      db,
      'buildings',
      selectedBuildingId,
      'floors',
      selectedFloorId,
      'rooms'
    )

    const unsubscribe = onSnapshot(
      roomsRef,
      (snapshot) => {
        const roomList = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data()
        }))

        setRooms(roomList)
        setLoadingRooms(false)
      },
      (firebaseError) => {
        console.error('Error loading rooms:', firebaseError)
        setError('Could not load rooms.')
        setLoadingRooms(false)
      }
    )

    return unsubscribe
  }, [selectedBuildingId, selectedFloorId])

  function handleChange(event) {
    const { name, value } = event.target

    setFormData((current) => ({
      ...current,
      [name]: value
    }))
  }

  function resetForm() {
    setFormData({
      name: '',
      type: 'Office',
      x: '50',
      y: '50',
      description: ''
    })

    setEditingId(null)
  }

  // Save a room or update an existing room.
  async function handleSubmit(event) {
    event.preventDefault()

    if (!selectedBuildingId || !selectedFloorId) {
      setError('Select a building and floor first.')
      return
    }

    const x = Number(formData.x)
    const y = Number(formData.y)

    if (
      !Number.isFinite(x) ||
      !Number.isFinite(y) ||
      x < 0 || x > 100 ||
      y < 0 || y > 100
    ) {
      setError('Coordinates must be between 0 and 100.')
      return
    }

    setSaving(true)
    setError('')
    setMessage('')

    try {
      const roomsRef = collection(
        db,
        'buildings',
        selectedBuildingId,
        'floors',
        selectedFloorId,
        'rooms'
      )

      const roomData = {
        name: formData.name.trim(),
        type: formData.type,
        x,
        y,
        description: formData.description.trim(),
        updatedAt: serverTimestamp()
      }

      if (editingId) {
        await updateDoc(
          doc(
            db,
            'buildings',
            selectedBuildingId,
            'floors',
            selectedFloorId,
            'rooms',
            editingId
          ),
          roomData
        )

        setMessage('Room updated successfully.')
      } else {
        const duplicate = rooms.some(
          (room) => room.name.toLowerCase() === roomData.name.toLowerCase()
        )

        if (duplicate) {
          setError('A room with that name already exists on this floor.')
          setSaving(false)
          return
        }

        await addDoc(roomsRef, {
          ...roomData,
          createdAt: serverTimestamp()
        })

        setMessage('Room added successfully.')
      }

      resetForm()
    } catch (firebaseError) {
      console.error('Error saving room:', firebaseError)
      setError('Could not save the room. Check your Firestore permissions.')
    } finally {
      setSaving(false)
    }
  }

  function handleEdit(room) {
    setFormData({
      name: room.name || '',
      type: room.type || 'Office',
      x: String(room.x ?? 50),
      y: String(room.y ?? 50),
      description: room.description || ''
    })

    setEditingId(room.id)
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

  const selectedFloor = floors.find(
    (floor) => floor.id === selectedFloorId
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
            <h2 className="font-semibold">Room Management</h2>
            <span className="text-sm text-[var(--text-secondary)]">
              Manage rooms and locations
            </span>
          </header>

          <main className="flex-1 max-w-7xl w-full mx-auto p-6 lg:p-8 flex flex-col gap-8">
            <section>
              <h1 className="text-2xl font-bold mb-2">Room Management</h1>
              <p className="text-sm text-[var(--text-secondary)]">
                Register rooms and assign their positions on a floor plan.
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

            <section className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
              <label className="flex flex-col gap-2 text-sm font-semibold">
                Select Building

                {loadingBuildings ? (
                  <span className="text-[var(--text-secondary)] font-normal">Loading buildings...</span>
                ) : (
                  <select
                    value={selectedBuildingId}
                    onChange={(event) => {
                      setSelectedBuildingId(event.target.value)
                      resetForm()
                    }}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 outline-none"
                  >
                    <option value="">Choose a building</option>
                    {buildings.map((building) => (
                      <option key={building.id} value={building.id}>
                        {building.name}
                      </option>
                    ))}
                  </select>
                )}
              </label>

              <label className="flex flex-col gap-2 text-sm font-semibold">
                Select Floor

                {loadingFloors ? (
                  <span className="text-[var(--text-secondary)] font-normal">Loading floors...</span>
                ) : (
                  <select
                    value={selectedFloorId}
                    onChange={(event) => {
                      setSelectedFloorId(event.target.value)
                      resetForm()
                    }}
                    disabled={!floors.length}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 outline-none disabled:opacity-50"
                  >
                    <option value="">Choose a floor</option>
                    {floors.map((floor) => (
                      <option key={floor.id} value={floor.id}>
                        {floor.name}
                      </option>
                    ))}
                  </select>
                )}
              </label>
            </section>

            {!loadingBuildings && buildings.length === 0 && (
              <div className="bg-[var(--surface)] border border-dashed border-[var(--border)] rounded-xl p-8 text-center">
                <Building2 size={36} className="mx-auto mb-3 text-[var(--primary)]" />
                <p className="font-semibold mb-2">No buildings available</p>
                <Link to="/building-management" className="text-[var(--primary)] text-sm font-semibold hover:underline">
                  Add a building
                </Link>
              </div>
            )}

            {selectedBuildingId && !loadingFloors && floors.length === 0 && (
              <div className="bg-[var(--surface)] border border-dashed border-[var(--border)] rounded-xl p-8 text-center">
                <Layers size={36} className="mx-auto mb-3 text-[var(--primary)]" />
                <p className="font-semibold mb-2">No floors in this building</p>
                <Link to="/floors" className="text-[var(--primary)] text-sm font-semibold hover:underline">
                  Add a floor first
                </Link>
              </div>
            )}

            {selectedBuilding && selectedFloor && (
              <section className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                <div className="xl:col-span-7 flex flex-col gap-4">
                  <div>
                    <h2 className="text-lg font-semibold">
                      Rooms — {selectedFloor.name}
                    </h2>
                    <p className="text-sm text-[var(--text-secondary)]">
                      {selectedBuilding.name} · {rooms.length} registered rooms
                    </p>
                  </div>

                  {loadingRooms ? (
                    <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                      <Loader2 size={18} className="animate-spin" />
                      Loading rooms...
                    </div>
                  ) : rooms.length === 0 ? (
                    <div className="bg-[var(--surface)] border border-dashed border-[var(--border)] rounded-xl p-10 text-center">
                      <DoorOpen size={38} className="mx-auto mb-3 text-[var(--primary)]" />
                      <h3 className="font-semibold mb-2">No rooms added yet</h3>
                      <p className="text-sm text-[var(--text-secondary)]">
                        Add your first room using the form.
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {rooms.map((room) => (
                        <article
                          key={room.id}
                          className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 flex items-center justify-between gap-4"
                        >
                          <div className="min-w-0">
                            <h3 className="font-semibold">{room.name}</h3>
                            <p className="text-xs text-[var(--text-secondary)] mt-1">
                              {room.type} · X: {room.x}% · Y: {room.y}%
                            </p>
                            {room.description && (
                              <p className="text-sm text-[var(--text-secondary)] mt-2">
                                {room.description}
                              </p>
                            )}
                          </div>

                          <button
                            onClick={() => handleEdit(room)}
                            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--surface-elevated)] text-sm shrink-0"
                          >
                            <Pencil size={15} />
                            Edit
                          </button>
                        </article>
                      ))}
                    </div>
                  )}
                </div>

                <aside className="xl:col-span-5">
                  <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6">
                    <div className="flex items-center gap-3 mb-5">
                      <DoorOpen size={21} className="text-[var(--primary)]" />
                      <h2 className="text-lg font-semibold">
                        {editingId ? 'Edit Room' : 'Add New Room'}
                      </h2>
                    </div>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                      <label className="flex flex-col gap-2 text-sm font-medium">
                        Room Name
                        <input
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="e.g. Reception"
                          required
                          className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 outline-none"
                        />
                      </label>

                      <label className="flex flex-col gap-2 text-sm font-medium">
                        Room Type
                        <select
                          name="type"
                          value={formData.type}
                          onChange={handleChange}
                          className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 outline-none"
                        >
                          <option>Office</option>
                          <option>Shop</option>
                          <option>Restroom</option>
                          <option>Reception</option>
                          <option>Restaurant</option>
                          <option>Food Court</option>
                          <option>Conference Room</option>
                          <option>Elevator</option>
                          <option>Stairs</option>
                          <option>Other</option>
                        </select>
                      </label>

                      <div className="grid grid-cols-2 gap-3">
                        <label className="flex flex-col gap-2 text-sm font-medium">
                          X Coordinate (%)
                          <input
                            type="number"
                            name="x"
                            min="0"
                            max="100"
                            value={formData.x}
                            onChange={handleChange}
                            required
                            className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 outline-none"
                          />
                        </label>

                        <label className="flex flex-col gap-2 text-sm font-medium">
                          Y Coordinate (%)
                          <input
                            type="number"
                            name="y"
                            min="0"
                            max="100"
                            value={formData.y}
                            onChange={handleChange}
                            required
                            className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 outline-none"
                          />
                        </label>
                      </div>

                      <p className="text-xs text-[var(--text-secondary)] flex items-start gap-2">
                        <MapPin size={15} className="shrink-0 mt-0.5" />
                        Coordinates represent the room's position as percentages
                        across the floor plan. We will add a visual coordinate
                        picker later.
                      </p>

                      <label className="flex flex-col gap-2 text-sm font-medium">
                        Description
                        <textarea
                          name="description"
                          value={formData.description}
                          onChange={handleChange}
                          rows="3"
                          placeholder="Optional room details"
                          className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 outline-none"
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
                        {saving ? 'Saving...' : editingId ? 'Update Room' : 'Add Room'}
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

export default Rooms