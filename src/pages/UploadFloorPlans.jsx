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
import { db } from '../firebase/firebase'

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

// Compress the selected image so it can fit safely inside a Firestore document.
async function compressFloorPlan(file) {
  const imageUrl = URL.createObjectURL(file)

  try {
    const image = await new Promise((resolve, reject) => {
      const img = new window.Image()

      img.onload = () => resolve(img)
      img.onerror = () => reject(new Error('Could not read the selected image.'))
      img.src = imageUrl
    })

    let scale = Math.min(1, 1400 / Math.max(image.width, image.height))
    let quality = 0.82
    let dataUrl = ''

    // Reduce image dimensions and quality until the image is small enough.
    for (let attempt = 0; attempt < 10; attempt++) {
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(image.width * scale))
      canvas.height = Math.max(1, Math.round(image.height * scale))

      const context = canvas.getContext('2d')

      if (!context) {
        throw new Error('Could not process the selected image.')
      }

      // Use a white background so transparent PNGs remain readable.
      context.fillStyle = '#FFFFFF'
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.drawImage(image, 0, 0, canvas.width, canvas.height)

      dataUrl = canvas.toDataURL('image/jpeg', quality)

      // Estimate the decoded image size from its Base64 data URL.
      const base64 = dataUrl.split(',')[1] || ''
      const estimatedBytes = Math.floor(base64.length * 0.75)

      if (estimatedBytes <= 350 * 1024) {
        return {
          dataUrl,
          sizeBytes: estimatedBytes,
          width: canvas.width,
          height: canvas.height
        }
      }

      if (quality > 0.5) {
        quality -= 0.08
      } else {
        scale *= 0.85
      }
    }

    throw new Error(
      'This image is too large to save safely. Please choose a simpler or smaller floor plan.'
    )
  } finally {
    URL.revokeObjectURL(imageUrl)
  }
}

function UploadFloorPlans() {
  const { user, logout, loading: authLoading } = useAuth()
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

  // Load buildings owned by the signed-in professional.
  useEffect(() => {
    if (authLoading) return

    if (!user) {
      setBuildings([])
      setLoadingBuildings(false)
      navigate('/login')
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

        setSelectedBuildingId((currentId) => {
          if (buildingList.some((building) => building.id === currentId)) {
            return currentId
          }

          return buildingList[0]?.id || ''
        })
      },
      (firebaseError) => {
        console.error('Building loading error:', firebaseError)
        setError('Could not load your buildings.')
        setLoadingBuildings(false)
      }
    )

    return unsubscribe
  }, [user, authLoading, navigate])

  // Create a temporary preview of the selected image.
  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl('')
      return
    }

    const url = URL.createObjectURL(selectedFile)
    setPreviewUrl(url)

    return () => URL.revokeObjectURL(url)
  }, [selectedFile])

  // Load saved floor plans for the selected building.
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

        setUploadedPlans(
          floorList.filter((floor) => floor.plan?.dataUrl || floor.plan?.url)
        )
      },
      (firebaseError) => {
        console.error('Floor loading error:', firebaseError)
        setError('Could not load the saved floor plans.')
      }
    )

    return unsubscribe
  }, [selectedBuildingId])

  // Validate the selected image.
  function handleFile(file) {
    setMessage('')
    setError('')

    if (!file) return

    const allowedTypes = ['image/png', 'image/jpeg']

    if (!allowedTypes.includes(file.type)) {
      setError('Please select a JPG or PNG image.')
      return
    }

    if (file.size > 15 * 1024 * 1024) {
      setError('Please select an image smaller than 15 MB.')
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

  // Compress the image and save it in the selected building's floor record.
  async function handleSubmit(event) {
    event.preventDefault()

    if (!user || !selectedBuildingId || !floorName.trim() || !selectedFile) {
      setError('Select a building, enter a floor name and choose an image.')
      return
    }

    setUploading(true)
    setError('')
    setMessage('')

    try {
      const compressedImage = await compressFloorPlan(selectedFile)

      const floorsRef = collection(
        db,
        'buildings',
        selectedBuildingId,
        'floors'
      )

      // Reuse an existing floor record if its name already exists.
      const existingFloorQuery = query(
        floorsRef,
        where('name', '==', floorName.trim())
      )

      const existingFloorSnapshot = await getDocs(existingFloorQuery)

      const planInformation = {
        dataUrl: compressedImage.dataUrl,
        originalName: selectedFile.name,
        contentType: 'image/jpeg',
        sizeBytes: compressedImage.sizeBytes,
        width: compressedImage.width,
        height: compressedImage.height,
        uploadedBy: user.uid,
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
        firebaseError.message ||
        'Upload failed. Please check your Firestore permissions.'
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
                Select one of your buildings, name its floor and upload a JPG
                or PNG plan. You can then add room names and navigation
                coordinates to the floor.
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
                    Add a building before uploading a floor plan.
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
                    placeholder="e.g. Ground Floor"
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
                      Or browse your computer to select an image.
                    </p>
                  </div>

                  <label className="px-5 py-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm font-semibold cursor-pointer hover:border-[var(--primary)]">
                    Browse Images
                    <input
                      type="file"
                      accept=".png,.jpg,.jpeg,image/png,image/jpeg"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>

                  <p className="text-xs text-[var(--text-secondary)]">
                    JPG or PNG · Maximum original size 15 MB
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
                    {uploading
                      ? <Loader2 size={17} className="animate-spin" />
                      : <Upload size={17} />}
                    {uploading ? 'Saving image...' : 'Save Floor Plan'}
                  </button>
                </div>
              </section>

              <section className="lg:col-span-5 bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6">
                <h2 className="font-semibold text-lg mb-5">Selected File Preview</h2>

                {!selectedFile ? (
                  <div className="min-h-64 rounded-lg border border-dashed border-[var(--border)] flex flex-col items-center justify-center text-center p-6">
                    <FileText size={40} className="text-[var(--primary)] mb-3" />
                    <h3 className="font-medium mb-2">No image selected</h3>
                    <p className="text-sm text-[var(--text-secondary)]">
                      Your selected floor plan will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    {previewUrl && (
                      <img
                        src={previewUrl}
                        alt="Selected floor plan preview"
                        className="w-full h-56 object-contain rounded-lg border border-[var(--border)] bg-white"
                      />
                    )}

                    <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[var(--surface-elevated)]">
                      <div className="flex items-center gap-3 min-w-0">
                        <Image size={22} className="text-[var(--primary)] shrink-0" />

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
                  {selectedBuilding?.name || 'Select a building'} · Saved plans
                </p>
              </div>

              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl overflow-hidden">
                {uploadedPlans.length === 0 ? (
                  <div className="p-8 text-center">
                    <FileText size={36} className="mx-auto mb-3 text-[var(--primary)]" />
                    <h3 className="font-semibold mb-2">No uploaded floor plans yet</h3>
                    <p className="text-sm text-[var(--text-secondary)]">
                      Plans saved for this building will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[var(--border)]">
                    {uploadedPlans.map((floor) => (
                      <div key={floor.id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                        {floor.plan.dataUrl ? (
                          <img
                            src={floor.plan.dataUrl}
                            alt={`${floor.name} floor plan`}
                            className="w-28 h-20 object-contain bg-white border border-[var(--border)] rounded"
                          />
                        ) : (
                          <FileText size={30} className="text-[var(--primary)]" />
                        )}

                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm">{floor.name}</p>
                          <p className="text-xs text-[var(--text-secondary)] truncate">
                            {floor.plan.originalName || floor.plan.name || 'Floor plan'}
                          </p>
                          {floor.plan.sizeBytes && (
                            <p className="text-xs text-[var(--text-secondary)]">
                              {(floor.plan.sizeBytes / 1024).toFixed(0)} KB compressed
                            </p>
                          )}
                        </div>

                        {floor.plan.dataUrl ? (
                          <a
                            href={floor.plan.dataUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--primary)] hover:underline"
                          >
                            View Plan
                            <ExternalLink size={15} />
                          </a>
                        ) : (
                          <a
                            href={floor.plan.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--primary)] hover:underline"
                          >
                            View Plan
                            <ExternalLink size={15} />
                          </a>
                        )}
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