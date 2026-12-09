import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Map,
  ArrowLeft,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ShieldCheck,
  Upload,
  AlertCircle,
  CheckCircle,
  Loader2,
} from 'lucide-react'

import Navbar from '../components/Navbar'
import { useAuth } from '../features/authentication/AuthContext'
import { db, auth } from '../firebase/firebase'

import {
  doc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore'

import {
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth'

function LoginRegister() {
  const navigate = useNavigate()
  const { register, login } = useAuth()

  // Store the selected authentication tab
  const [activeTab, setActiveTab] = useState('login')

  // Store whether the password should be visible
  const [showPassword, setShowPassword] = useState(false)

  // Track form submission
  const [loading, setLoading] = useState(false)

  // Store error and success messages
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Store form information
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  })

  // Update form information when the user types
  function handleChange(event) {
    const { name, value } = event.target

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }))
  }

  // Convert Firebase error codes into readable messages
  function getErrorMessage(errorCode) {
    const errors = {
      'auth/email-already-in-use':
        'This email already has an account. Please sign in instead.',
      'auth/invalid-email':
        'Please enter a valid email address.',
      'auth/invalid-credential':
        'Incorrect email or password. Please try again.',
      'auth/weak-password':
        'Your password is too weak. Use at least 8 characters.',
      'auth/user-not-found':
        'No account was found with this email address.',
      'auth/wrong-password':
        'The password you entered is incorrect.',
      'auth/too-many-requests':
        'Too many attempts. Please try again later.',
      'auth/network-request-failed':
        'Network error. Check your internet connection.',
    }

    return errors[errorCode] || 'Something went wrong. Please try again.'
  }

  // Handle registration and login
  async function handleSubmit(event) {
    event.preventDefault()

    setError('')
    setSuccess('')
    setLoading(true)

    try {
      if (activeTab === 'register') {
        // Create a new Firebase Authentication account
        const userCredential = await register(
          formData.email.trim(),
          formData.password
        )

        const user = userCredential.user

        // Save the user's display name in their Firebase profile
        await updateProfile(user, {
          displayName: formData.name.trim(),
        })

        // Create the user's profile in Firestore
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          name: formData.name.trim(),
          email: formData.email.trim(),
          role: 'visitor',
          createdAt: serverTimestamp(),
        })

        setSuccess('Your account has been created successfully!')

        navigate('/explore', { replace: true })
      } else {
        // Sign in an existing user
        await login(
          formData.email.trim(),
          formData.password
        )

        navigate('/explore', { replace: true })
      }
    } catch (error) {
      console.error('Authentication error:', error)

      setError(getErrorMessage(error.code))
    } finally {
      setLoading(false)
    }
  }

  // Send a password reset email
  async function handleForgotPassword() {
    setError('')
    setSuccess('')

    if (!formData.email.trim()) {
      setError('Enter your email address first.')
      return
    }

    setLoading(true)

    try {
      await sendPasswordResetEmail(
        auth,
        formData.email.trim()
      )

      setSuccess('Password reset instructions have been sent to your email.')
    } catch (error) {
      setError(getErrorMessage(error.code))
    } finally {
      setLoading(false)
    }
  }

  // Switch between login and registration
  function changeTab(tab) {
    setActiveTab(tab)
    setError('')
    setSuccess('')
    setFormData({
      name: '',
      email: '',
      password: '',
    })
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">

      {/* Shared website navbar */}
      <Navbar />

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
                onClick={() => changeTab('login')}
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
                onClick={() => changeTab('register')}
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

              {/* Display name field for registration */}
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

              {/* Password field */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-semibold">
                    Password
                  </label>

                  {activeTab === 'login' && (
                    <button
                      type="button"
                      disabled={loading}
                      className="text-xs text-[var(--primary)] hover:underline disabled:opacity-50"
                      onClick={handleForgotPassword}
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

              {/* Display authentication messages */}
              {error && (
                <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-500">
                  <AlertCircle size={18} className="shrink-0 mt-0.5" />
                  {error}
                </div>
              )}

              {success && (
                <div className="flex items-start gap-2 rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-600">
                  <CheckCircle size={18} className="shrink-0 mt-0.5" />
                  {success}
                </div>
              )}

              {/* Submit button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-lg bg-[var(--primary)] text-white font-semibold hover:opacity-90 transition disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Please wait...
                  </>
                ) : (
                  activeTab === 'login'
                    ? 'Sign In to Blueprint'
                    : 'Create Blueprint Account'
                )}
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