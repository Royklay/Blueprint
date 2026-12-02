import { Outlet } from 'react-router-dom'

// Import shared website components
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col">

      {/* Display the navigation bar at the top */}
      <Navbar />

      {/* Display the selected page between Navbar and Footer */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Display the footer at the bottom */}
      <Footer />

    </div>
  )
}

export default PublicLayout