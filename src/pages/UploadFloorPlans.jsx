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
  FileText,
  Image,
  X,
  CloudUpload,
  Loader2,
  CheckCircle,
  ExternalLink
} from 'lucide-react'

import Navbar from '../components/Navbar'
import { useAuth } from '../features/authentication/AuthContext'
import { db, storage } from '../firebase/firebase'

import {
  collection,
  query,
  where,
  onSnapshot,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp
} from 'firebase/firestore'

import {
  ref,
  uploadBytes,
  getDownloadURL
} from 'firebase/storage'

function UploadFloorPlans() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [buildings, setBuildings] = useState([])
  const [selectedBuildingId, setSelectedBuildingId] = useState('')
  const [floorName, setFloorName] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [uploadedPlans, setUploadedPlans] = useState([])

  const [loadingBuildings, setLoadingBuildings] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  // Load the professional's buildings from Firestore.
  useEffect(() => {
    if (!user) {
      setBuildings([])
      setLoadingBuildings(false)
      return
    }

    const buildingsQuery = query(
      collection(db, 'buildings'),
      where('createdBy', '==', user.uid)
    )

    const unsubscribe = onSnapshot(
      buildingsQuery,
      (snapshot) => {
        const buildingList = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data()
        }))

        setBuildings(buildingList)
        setLoadingBuildings(false)

        if (
          buildingList.length > 0 &&
          !buildingList.some((item) => item.id === selectedBuildingId)
        ) {
          setSelectedBuildingId(buildingList[0].id)
        }
      },
      (firebaseError) => {
        console.error('Building loading error:', firebaseError)
        setError('Could not load your buildings.')
        setLoadingBuildings(false)
      }
    )

    return unsubscribe
  }, [user, selectedBuildingId])

  // Create and release the local image preview.
  useEffect(() => {
    if (!selectedFile || !selectedFile.type.startsWith('image/')) {
      setPreviewUrl('')
      return
    }

    const url = URL.createObjectURL(selectedFile)
    setPreviewUrl(url)

    return () => URL.revokeObjectURL(url)
  }, [selectedFile])

  // Load uploaded floor plans for the selected building.
  useEffect(() => {
    if (!selectedBuildingId) {
      setUploadedPlans([])
      return
    }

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

        setUploadedPlans(floorList.filter((floor) => floor.plan?.url))
      },
      (firebaseError) => {
        console.error('Floor loading error:', firebaseError)
        setError('Could not load the existing floor plans.')
      }
    )

    return unsubscribe
  }, [selectedBuildingId])

  // Validate the selected file before uploading.
  function handleFile(file) {
    setMessage('')
    setError('')

    if (!file) return

    const allowedTypes = [
      'application/pdf',
      'image/png',
      'image/jpeg'
    ]

    if (!allowedTypes.includes(file.type)) {
      setError('Please select a PDF, PNG or JPG file.')
      return
    }

    if (file.size > 25 * 1024 * 1024) {
      setError('The selected file exceeds the 25 MB limit.')
      return
    }

    setSelectedFile(file)
  }

  function handleFileChange(event) {
    handleFile(event.target.files[0])
    event.target.value = ''
  }

  function handleDrop(event) {
    event.preventDefault()
    handleFile(event.dataTransfer.files[0])
  }

  function removeFile() {
    setSelectedFile(null)
    setMessage('')
    setError('')
  }

  // Upload the plan and save its information in Firestore.
  async function handleSubmit(event) {
    event.preventDefault()

    if (!user || !selectedBuildingId || !floorName.trim() || !selectedFile) {
      setError('Please select a building, enter a floor name and choose a file.')
      return
    }

    setUploading(true)
    setError('')
    setMessage('')

    try {
      const safeFileName = selectedFile.name.replace(/[^a-zA-Z0-9._-]/g, '_')
      const filePath = `floorPlans/${user.uid}/${selectedBuildingId}/${Date.now()}-${safeFileName}`

      const fileReference = ref(storage, filePath)

      await uploadBytes(fileReference, selectedFile, {
        contentType: selectedFile.type
      })

      const downloadURL = await getDownloadURL(fileReference)

      const floorsRef = collection(
        db,
        'buildings',
        selectedBuildingId,
        'floors'
      )

      // Check whether this floor already has a Firestore record.
      const existingFloorQuery = query(
        floorsRef,
        where('name', '==', floorName.trim())
      )

      const existingFloorSnapshot = await getDocs(existingFloorQuery)

      const planInformation = {
        name: selectedFile.name,
        url: downloadURL,
        path: filePath,
        type: selectedFile.type,
        size: selectedFile.size,
        uploadedAt: serverTimestamp()
      }

      if (!existingFloorSnapshot.empty) {
        const existingFloor = existingFloorSnapshot.docs[0]

        await updateDoc(
          doc(db, 'buildings', selectedBuildingId, 'floors', existingFloor.id),
          {
            plan: planInformation,
            updatedAt: serverTimestamp()
          }
        )
      } else {
        await addDoc(floorsRef, {
          name: floorName.trim(),
          plan: planInformation,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        })
      }

      setMessage('Floor plan uploaded and saved successfully.')
      setSelectedFile(null)
      setFloorName('')
    } catch (firebaseError) {
      console.error('Floor plan upload error:', firebaseError)
      setError(
        'Upload failed. Check Firebase Storage and Firestore permissions, then try again.'
      )
    } finally {
      setUploading(false)
    }
  }

  async function handleLogout() {
    try {
      await logout()
      navigate('/login')
    } catch (logoutError) {
      console.error('Logout failed:', logoutError)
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

            <button onClick={handleLogout} className="flex items-center gap-3 px-3 py-2 text-sm text-[#D5C7BA] hover:text-white">
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </aside>

        <div className="flex-1 min-w-0 flex flex-col">
          <header className="h-16 px-6 lg:px-8 bg-[var(--surface)] border-b border-[var(--border)] flex items-center justify-between">
            <h2 className="font-semibold">Upload Floor Plans</h2>
            <span className="text-sm text-[var(--text-secondary)]">
              Building Management
            </span>
          </header>

          <main className="flex-1 p-6 lg:p-8 max-w-7xl w-full mx-auto flex flex-col gap-8">
            <section>
              <h1 className="text-2xl font-bold mb-2">Upload Floor Plans</h1>
              <p className="text-sm text-[var(--text-secondary)] leading-6">
                Select one of your buildings, choose a floor and upload its
                architectural plan. You can then register rooms and navigation
                coordinates for that floor.
              </p>
            </section>

            {error && (
              <div className="rounded-lg border border-red-300 bg-red-50 text-red-700 p-4 text-sm">
                {error}
              </div>
            )}

            {message && (
              <div className="rounded-lg border border-green-300 bg-green-50 text-green-800 p-4 text-sm flex items-center gap-2">
                <CheckCircle size={18} />
                {message}
              </div>
            )}

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <section className="lg:col-span-7 bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6 flex flex-col gap-6">
                <h2 className="font-semibold text-lg">Floor Plan Information</h2>

                <label className="flex flex-col gap-2 text-sm font-medium">
                  Select Building

                  <select
                    value={selectedBuildingId}
                    onChange={(event) => setSelectedBuildingId(event.target.value)}
                    required
                    disabled={loadingBuildings || buildings.length === 0}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 outline-none focus:border-[var(--primary)]"
                  >
                    <option value="">
                      {loadingBuildings ? 'Loading buildings...' : 'Choose a building'}
                    </option>

                    {buildings.map((building) => (
                      <option key={building.id} value={building.id}>
                        {building.name}
                      </option>
                    ))}
                  </select>
                </label>

                {!loadingBuildings && buildings.length === 0 && (
                  <p className="text-sm text-amber-700">
                    You need to add a building before uploading a floor plan.
                    <Link to="/building-management" className="font-semibold underline ml-1">
                      Add a building
                    </Link>
                  </p>
                )}

                <label className="flex flex-col gap-2 text-sm font-medium">
                  Floor Name

                  <input
                    type="text"
                    value={floorName}
                    onChange={(event) => setFloorName(event.target.value)}
                    placeholder="e.g. Ground Floor or First Floor"
                    required
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 outline-none focus:border-[var(--primary)]"
                  />
                </label>

                <div
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={handleDrop}
                  className="border-2 border-dashed border-[var(--primary)]/50 bg-[var(--surface-elevated)] rounded-xl p-8 flex flex-col items-center text-center gap-4"
                >
                  <div className="w-14 h-14 rounded-full bg-[var(--background)] text-[var(--primary)] flex items-center justify-center">
                    <CloudUpload size={30} />
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">
                      Drag and drop your floor plan here
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)]">
                      Or browse your computer to select a file.
                    </p>
                  </div>

                  <label className="px-5 py-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm font-semibold cursor-pointer hover:border-[var(--primary)]">
                    Browse Files
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>

                  <p className="text-xs text-[var(--text-secondary)]">
                    PDF, PNG or JPG · Maximum size 25 MB
                  </p>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={
                      uploading ||
                      !selectedBuildingId ||
                      !floorName.trim() ||
                      !selectedFile
                    }
                    className="flex items-center gap-2 px-5 py-3 rounded-lg bg-[var(--primary)] text-[#1A120B] font-semibold text-sm hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {uploading ? <Loader2 size={17} className="animate-spin" /> : <Upload size={17} />}
                    {uploading ? 'Uploading...' : 'Upload Floor Plan'}
                  </button>
                </div>
              </section>

              <section className="lg:col-span-5 bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6">
                <h2 className="font-semibold text-lg mb-5">Selected File Preview</h2>

                {!selectedFile ? (
                  <div className="min-h-64 rounded-lg border border-dashed border-[var(--border)] flex flex-col items-center justify-center text-center p-6">
                    <FileText size={40} className="text-[var(--primary)] mb-3" />
                    <h3 className="font-medium mb-2">No file selected</h3>
                    <p className="text-sm text-[var(--text-secondary)]">
                      Your selected floor plan will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    {previewUrl ? (
                      <img
                        src={previewUrl}
                        alt="Selected floor plan preview"
                        className="w-full h-56 object-contain rounded-lg border border-[var(--border)] bg-white"
                      />
                    ) : (
                      <div className="h-56 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] flex flex-col items-center justify-center">
                        <FileText size={48} className="text-[var(--primary)] mb-3" />
                        <span className="font-semibold">PDF Document</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[var(--surface-elevated)]">
                      <div className="flex items-center gap-3 min-w-0">
                        {selectedFile.type === 'application/pdf' ? (
                          <FileText size={22} className="text-[var(--primary)] shrink-0" />
                        ) : (
                          <Image size={22} className="text-[var(--primary)] shrink-0" />
                        )}

                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{selectedFile.name}</p>
                          <p className="text-xs text-[var(--text-secondary)]">
                            {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={removeFile}
                        aria-label="Remove selected file"
                        className="text-red-500 hover:text-red-700"
                      >
                        <X size={20} />
                      </button>
                    </div>
                  </div>
                )}
              </section>
            </form>

            <section className="flex flex-col gap-4">
              <div>
                <h2 className="text-lg font-semibold">Existing Uploaded Floor Plans</h2>
                <p className="text-sm text-[var(--text-secondary)] mt-1">
                  {selectedBuilding?.name || 'Select a building'} · Saved floor plans
                </p>
              </div>

              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl overflow-hidden">
                {uploadedPlans.length === 0 ? (
                  <div className="p-8 text-center">
                    <FileText size={36} className="mx-auto mb-3 text-[var(--primary)]" />
                    <h3 className="font-semibold mb-2">No uploaded floor plans yet</h3>
                    <p className="text-sm text-[var(--text-secondary)]">
                      Uploaded plans for this building will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[var(--border)]">
                    {uploadedPlans.map((floor) => (
                      <div key={floor.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-lg bg-[var(--surface-elevated)] text-[var(--primary)] flex items-center justify-center shrink-0">
                            <FileText size={21} />
                          </div>

                          <div className="min-w-0">
                            <p className="font-semibold text-sm">{floor.name}</p>
                            <p className="text-xs text-[var(--text-secondary)] truncate">
                              {floor.plan.name}
                            </p>
                          </div>
                        </div>

                        <a
                          href={floor.plan.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--primary)] hover:underline"
                        >
                          View Plan
                          <ExternalLink size={15} />
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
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

export default UploadFloorPlans