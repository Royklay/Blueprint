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
  FileText,
  Image,
  X,
  CloudUpload
} from 'lucide-react'

import Navbar from '../components/Navbar'

function UploadFloorPlans() {
  const [buildingName, setBuildingName] = useState('')
  const [floorName, setFloorName] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [message, setMessage] = useState('')

  // Admin sidebar navigation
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

  // Create a temporary preview for image files
  const previewUrl = selectedFile && selectedFile.type.startsWith('image/')
    ? URL.createObjectURL(selectedFile)
    : null

  // Release the preview URL when the file changes
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  // Validate the selected file
  function handleFile(file) {
    setMessage('')

    if (!file) return

    const allowedTypes = [
      'application/pdf',
      'image/png',
      'image/jpeg'
    ]

    if (!allowedTypes.includes(file.type)) {
      setMessage('Please select a PDF, PNG or JPG file.')
      return
    }

    if (file.size > 25 * 1024 * 1024) {
      setMessage('The selected file exceeds the 25 MB limit.')
      return
    }

    setSelectedFile(file)
  }

  // Handle file selection from the browse button
  function handleFileChange(event) {
    handleFile(event.target.files[0])
  }

  // Handle files dropped into the upload area
  function handleDrop(event) {
    event.preventDefault()
    handleFile(event.dataTransfer.files[0])
  }

  // Clear the selected file
  function removeFile() {
    setSelectedFile(null)
    setMessage('')
  }

  // Prepare the upload information
  function handleSubmit(event) {
    event.preventDefault()

    if (!selectedFile) {
      setMessage('Please select a floor plan before continuing.')
      return
    }

    setMessage(
      'Your file is ready. Firebase Storage will be connected to complete the upload.'
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)]">

      {/* Shared homepage navigation */}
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
                    <span>{item.name}</span>
                  </NavLink>
                )
              })}
            </nav>
          </div>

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

        {/* Main workspace */}
        <div className="flex-1 min-w-0 flex flex-col">

          <header className="h-16 px-6 lg:px-8 bg-[var(--surface)] border-b border-[var(--border)] flex items-center justify-between">
            <h2 className="font-semibold">
              Upload Floor Plans
            </h2>

            <span className="text-sm text-[var(--text-secondary)]">
              Building Management
            </span>
          </header>

          <main className="flex-1 p-6 lg:p-8 max-w-7xl w-full mx-auto flex flex-col gap-8">

            {/* Page introduction */}
            <section>
              <h1 className="text-2xl font-bold mb-2">
                Upload Floor Plans
              </h1>

              <p className="text-sm text-[var(--text-secondary)] leading-6">
                Assign architectural or technical floor plans to a building
                and floor level. Supported formats: PDF, PNG and JPG.
              </p>
            </section>

            {/* Upload form and preview */}
            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            >

              {/* File information and upload area */}
              <section className="lg:col-span-7 bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6 flex flex-col gap-6">

                <h2 className="font-semibold text-lg">
                  Floor Plan Information
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                  <label className="flex flex-col gap-2 text-sm font-medium">
                    Building Name

                    <input
                      type="text"
                      value={buildingName}
                      onChange={(event) => setBuildingName(event.target.value)}
                      placeholder="Enter building name"
                      required
                      className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 outline-none focus:border-[var(--primary)]"
                    />
                  </label>

                  <label className="flex flex-col gap-2 text-sm font-medium">
                    Floor

                    <input
                      type="text"
                      value={floorName}
                      onChange={(event) => setFloorName(event.target.value)}
                      placeholder="e.g. Floor 1"
                      required
                      className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 outline-none focus:border-[var(--primary)]"
                    />
                  </label>

                </div>

                {/* File upload area */}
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

                {/* Display validation or upload messages */}
                {message && (
                  <p className="text-sm text-[var(--primary)]">
                    {message}
                  </p>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!buildingName.trim() || !floorName.trim() || !selectedFile}
                    className="flex items-center gap-2 px-5 py-3 rounded-lg bg-[var(--primary)] text-[#1A120B] font-semibold text-sm hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Upload size={17} />
                    Prepare Upload
                  </button>
                </div>
              </section>

              {/* Selected file preview */}
              <section className="lg:col-span-5 bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6">

                <h2 className="font-semibold text-lg mb-5">
                  Selected File Preview
                </h2>

                {!selectedFile ? (
                  <div className="min-h-64 rounded-lg border border-dashed border-[var(--border)] flex flex-col items-center justify-center text-center p-6">
                    <FileText size={40} className="text-[var(--primary)] mb-3" />

                    <h3 className="font-medium mb-2">
                      No file selected
                    </h3>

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
                          <p className="text-sm font-medium truncate">
                            {selectedFile.name}
                          </p>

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

            {/* Existing uploaded plans */}
            <section className="flex flex-col gap-4">
              <h2 className="text-lg font-semibold">
                Existing Uploaded Floor Plans
              </h2>

              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-8 text-center">
                <FileText size={36} className="mx-auto mb-3 text-[var(--primary)]" />

                <h3 className="font-semibold mb-2">
                  No uploaded floor plans yet
                </h3>

                <p className="text-sm text-[var(--text-secondary)]">
                  Floor plans will appear here after they are uploaded and saved.
                </p>
              </div>
            </section>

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
    </div>
  )
}

export default UploadFloorPlans