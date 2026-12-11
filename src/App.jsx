import { Routes, Route } from 'react-router-dom'

// Layout
import PublicLayout from './layouts/PublicLayout'

// Authentication protection
import RequireAuth from './features/authentication/RequireAuth'
import ProtectRoute from './features/authentication/ProtectRoute'

// Public pages
import HomePage from './pages/HomePage'
import LoginRegister from './pages/LoginRegister'
import Contact from './pages/Contact'

// Visitor pages
import ExploreBuildings from './pages/ExploreBuildings'
import FloorNavigation from './pages/FloorNavigation'
import ThreeDExplorer from './pages/ThreeDExplorer'
import AskBlueprint from './pages/AskBlueprint'
import TechnicalPlans from './pages/TechnicalPlans'
import Floors from './pages/Floors'
import Rooms from './pages/Rooms'

// Professional pages
import AdminDashboard from './pages/AdminDashboard'
import BuildingManagement from './pages/BuildingManagement'
import UploadFloorPlans from './pages/UploadFloorPlans'

function App() {
  return (
    <Routes>

      {/* Public pages: no login required */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/contact" element={<Contact />} />
      </Route>

      {/* Login page */}
      <Route path="/login" element={<LoginRegister />} />

      {/* Visitor pages: login required */}
      <Route element={<RequireAuth />}>
        <Route element={<PublicLayout />}>
          <Route path="/explore" element={<ExploreBuildings />} />
        </Route>

        <Route path="/2d-navigation" element={<FloorNavigation />} />
        <Route path="/3d-explorer" element={<ThreeDExplorer />} />
        <Route path="/ask-blueprint" element={<AskBlueprint />} />
        <Route path="/technical-plans" element={<TechnicalPlans />} />
        <Route path="/floors" element={<Floors />} />
        <Route path="/rooms" element={<Rooms />} />
      </Route>

      {/* Professional pages: professional account required */}
      <Route element={<ProtectRoute />}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/building-management" element={<BuildingManagement />} />
        <Route path="/upload-plans" element={<UploadFloorPlans />} />
      </Route>

      {/* 404 page */}
      <Route
        path="*"
        element={
          <div className="min-h-screen flex items-center justify-center">
            <h1 className="text-2xl font-bold">
              404 - Page Not Found
            </h1>
          </div>
        }
      />

    </Routes>
  )
}

export default App