import AdminDashboard from './pages/AdminDashboard'
import BuildingManagement from './pages/BuildingManagement'
import UploadFloorPlans from './pages/UploadFloorPlans'
import FloorNavigation from './pages/FloorNavigation'
import ThreeDExplorer from './pages/ThreeDExplorer'
import AskBlueprint from './pages/AskBlueprint'
import TechnicalPlans from './pages/TechnicalPlans'
import { Routes, Route } from 'react-router-dom'

// Import our shared public layout
import PublicLayout from './layouts/PublicLayout'

// Import page components
import HomePage from './pages/HomePage'
import ExploreBuildings from './pages/ExploreBuildings'
import LoginRegister from './pages/LoginRegister'

// Main application component
function App() {
  return (
    <Routes>

      {/* Pages that share the public Navbar and Footer */}
      <Route element={<PublicLayout />}>

        {/* Public home page */}
        <Route path="/" element={<HomePage />} />

        {/* Building exploration page */}
        <Route path="/explore" element={<ExploreBuildings />} />

      </Route>

      {/* Login page has its own layout */}
      <Route path="/login" element={<LoginRegister />} />

      {/* Display this page when a route does not exist */}
      <Route
        path="*"
        element={
          <div className="min-h-screen flex items-center justify-center">
            <h1 className="text-2xl font-bold">404 - Page Not Found</h1>
          </div>
        }
      />

      {/* Display dashboard route */}
      <Route path="/admin" element={<AdminDashboard/>}/>

      {/* Display admin management route */}
      <Route path="/building-management" element={<BuildingManagement/>}/>

      {/* Display upload plans route */}
      <Route path="/upload-plans" element={<UploadFloorPlans/>}/>

      {/* Display navigation route */}
      <Route path="/2d-navigation" element={<FloorNavigation/>}/>

      {/* Display 3d navigation route */}
      <Route path="/3d-explorer" element={<ThreeDExplorer/>}/>

      {/* Display AskBlueprint route */}
      <Route path="/ask-blueprint" element={<AskBlueprint/>}/>

      {/* Display technicalplans route */}
      <Route path="/technical-plans" element={<TechnicalPlans/>}/>

    </Routes>
  )
}

export default App