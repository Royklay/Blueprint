import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from './AuthContext'

function RequireAuth() {
  const { user, loading } = useAuth()

  // Wait until Firebase confirms whether a user is signed in.
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-[var(--text-secondary)]">
          Checking your account...
        </p>
      </div>
    )
  }

  // Redirect users who are not signed in.
  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

export default RequireAuth