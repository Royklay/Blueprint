import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react'

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth'

import { auth } from '../../firebase/firebase'

// Create a shared authentication context
const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Listen for changes in the user's login status
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setLoading(false)
    })

    // Stop listening when the provider is removed
    return unsubscribe
  }, [])

  // Register a new user
  function register(email, password) {
    return createUserWithEmailAndPassword(auth, email, password)
  }

  // Log in an existing user
  function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password)
  }

  // Log out the current user
  function logout() {
    return signOut(auth)
  }

  const value = {
    user,
    loading,
    register,
    login,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// Custom hook for accessing authentication
export function useAuth() {
  return useContext(AuthContext)
}