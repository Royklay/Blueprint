import { Routes, Route } from 'react-router-dom'

// Import our page components
import HomePage from './pages/HomePage'
import ExploreBuildings from './pages/ExploreBuildings'
import LoginRegister from './pages/LoginRegister'

// Main application component
function App() {
  return (
    <Routes>
      {/* Public home page */}
      <Route path="/" element={<HomePage />} />

      {/* Login and registration page */}
      <Route path="/login" element={<LoginRegister />} />

      {/* Building exploration page */}
      <Route path="/explore" element={<ExploreBuildings />} />

      {/* Page displayed when a route does not exist */}
      <Route path="*" element={<h1>404 - Page Not Found</h1>} />
    </Routes>
  )
}

export default App