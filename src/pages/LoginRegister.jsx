import { useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import {
  Map,
  ArrowLeft,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ShieldCheck,
  Upload
} from 'lucide-react'

function LoginRegister() {
  // Store the selected authentication tab
  const [activeTab, setActiveTab] = useState('login')

  // Store whether the password should be visible
  const [showPassword, setShowPassword] = useState(false)

  // Store form information
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'visitor',
    password: ''
  })

  // Update form information when the user types
  function handleChange(event) {
    const { name, value } = event.target

    setFormData({
      ...formData,
      [name]: value
    })
  }

  // Handle form submission for now
  function handleSubmit(event) {
    event.preventDefault()

    alert('Firebase authentication will be connected in the next stage.')
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">

      {/* Header */}
      <Navbar className="bg-[#0B0D10] text-white border-b border-[#2E333D]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">

          <Link to="/" className="flex items-center gap-3">
            <div className="bg-[#C89B6E] text-[#1A120B] p-2 rounded">
              <Map size={21} />
            </div>

            <span className="font-bold tracking-wider">
              BLUEPRINT
            </span>
          </Link>

          <Link
            to="/"
            className="flex items-center gap-2 text-sm text-[#D5C7BA] hover:text-white"
          >
            <ArrowLeft size={17} />
            Back to Home
          </Link>

        </div>
      </Navbar>

      {/* Authentication content */}
      <main className="max-w-5xl mx-auto px-6 py-12 flex items-center justify-center">

        <div className="w-full grid grid-cols-1 lg:grid-cols-12 bg-[var(--surface)] border border-[var(--border)] rounded-xl overflow-hidden shadow-lg">

          {/* Left information panel */}
          <aside className="lg:col-span-5 bg-[#0B0D10] text-white p-8 md:p-10 flex flex-col justify-between gap-12">

            <div>
              <p className="text-xs tracking-widest text-[#C89B6E] mb-5">
                AUTHORIZED ACCESS
              </p>

              <h1 className="text-2xl md:text-3xl font-bold leading-tight mb-5">
                Access Buildings, Plans, and Admin Controls
              </h1>

              <p className="text-sm text-[#D5C7BA] leading-7">
                Sign in to explore buildings, navigate indoor spaces
                or manage building information using Blueprint.
              </p>
            </div>

            <div className="border-t border-[#2E333D] pt-6 space-y-5">

              <div className="flex items-center gap-3">
                <ShieldCheck size={19} className="text-[#C89B6E]" />

                <p className="text-sm text-[#F5ECE2]">
                  Protected account access
                </p>
              </div>

              <div className="flex items-center gap-3">
                <Upload size={19} className="text-[#C89B6E]" />

                <p className="text-sm text-[#F5ECE2]">
                  Building and floor plan management
                </p>
              </div>

            </div>
          </aside>

          {/* Right authentication panel */}
          <section className="lg:col-span-7 p-6 md:p-10">

            {/* Authentication tabs */}
            <div className="grid grid-cols-2 p-1 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] mb-8">

              <button
                type="button"
                onClick={() => setActiveTab('login')}
                className={`py-3 rounded-md text-sm font-semibold transition ${
                  activeTab === 'login'
                    ? 'bg-[var(--primary)] text-white'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Sign In
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('register')}
                className={`py-3 rounded-md text-sm font-semibold transition ${
                  activeTab === 'register'
                    ? 'bg-[var(--primary)] text-white'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Create Account
              </button>

            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Full name field for registration */}
              {activeTab === 'register' && (
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Full Name
                  </label>

                  <div className="relative">
                    <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />

                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      required
                      className="w-full pl-10 pr-4 py-3 rounded-lg border border-[var(--border)] bg-[var(--background)] outline-none focus:border-[var(--primary)]"
                    />
                  </div>
                </div>
              )}

              {/* Email field */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Email Address
                </label>

                <div className="relative">
                  <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-[var(--border)] bg-[var(--background)] outline-none focus:border-[var(--primary)]"
                  />
                </div>
              </div>

              {/* Account role selection */}
              {activeTab === 'register' && (
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Account Role
                  </label>

                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border border-[var(--border)] bg-[var(--background)] outline-none focus:border-[var(--primary)]"
                  >
                    <option value="visitor">
                      Visitor - Explore and Navigate
                    </option>

                    <option value="professional">
                      Professional - Access Technical Plans
                    </option>
                  </select>

                  <p className="text-xs text-[var(--text-secondary)] mt-2">
                    Administrator accounts are created through
                    authorized access, not public registration.
                  </p>
                </div>
              )}

              {/* Password field */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-semibold">
                    Password
                  </label>

                  {activeTab === 'login' && (
                    <button
                      type="button"
                      className="text-xs text-[var(--primary)] hover:underline"
                      onClick={() => alert('Password reset will be connected to Firebase later.')}
                    >
                      Forgot password?
                    </button>
                  )}
                </div>

                <div className="relative">
                  <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />

                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    minLength={8}
                    required
                    className="w-full pl-10 pr-12 py-3 rounded-lg border border-[var(--border)] bg-[var(--background)] outline-none focus:border-[var(--primary)]"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                <p className="text-xs text-[var(--text-secondary)] mt-2">
                  Password must contain at least 8 characters.
                </p>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-[var(--primary)] text-white font-semibold hover:opacity-90 transition"
              >
                {activeTab === 'login'
                  ? 'Sign In to Blueprint'
                  : 'Create Blueprint Account'}
              </button>

            </form>

            <p className="text-center text-xs text-[var(--text-secondary)] mt-8">
              By continuing, you agree to use Blueprint responsibly.
            </p>

          </section>
        </div>
      </main>
    </div>
  )
}

export default LoginRegister