import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { doc, getDoc } from 'firebase/firestore'

import { useAuth } from './AuthContext'
import { db } from '../../firebase/firebase'

function ProtectRoute() {
  const { user, loading } = useAuth()

  const [checkingRole, setCheckingRole] = useState(true)
  const [isProfessional, setIsProfessional] = useState(false)

  useEffect(() => {
    let isMounted = true

    async function checkRole() {
      if (!user) {
        setIsProfessional(false)
        setCheckingRole(false)
        return
      }

      try {
        const userDocument = await getDoc(
          doc(db, 'users', user.uid)
        )

        if (isMounted) {
          const userData = userDocument.exists()
            ? userDocument.data()
            : null

          setIsProfessional(
            userData?.role === 'professional'
          )
        }
      } catch (error) {
        console.error('Role verification failed:', error)

        if (isMounted) {
          setIsProfessional(false)
        }
      } finally {
        if (isMounted) {
          setCheckingRole(false)
        }
      }
    }

    if (!loading) {
      setCheckingRole(true)
      checkRole()
    }

    return () => {
      isMounted = false
    }
  }, [user, loading])

  // Wait for Firebase and the professional role check.
  if (loading || checkingRole) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-[var(--text-secondary)]">
          Checking permissions...
        </p>
      </div>
    )
  }

  // Not signed in? Go to login.
  if (!user) {
    return <Navigate to="/login" replace />
  }

  // Signed in as a visitor? Go to Explore.
  if (!isProfessional) {
    return <Navigate to="/explore" replace />
  }

  return <Outlet />
}

export default ProtectRoute