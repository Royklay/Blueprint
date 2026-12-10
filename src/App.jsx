import AdminDashboard from "./pages/AdminDashboard";
import BuildingManagement from "./pages/BuildingManagement";
import UploadFloorPlans from "./pages/UploadFloorPlans";
import FloorNavigation from "./pages/FloorNavigation";
import ThreeDExplorer from "./pages/ThreeDExplorer";
import AskBlueprint from "./pages/AskBlueprint";
import TechnicalPlans from "./pages/TechnicalPlans";
import ProtectedRoute from "./features/authentication/ProtectRoute";
import Floors from "./pages/Floors"
import Rooms from "./pages/Rooms";
import Contact from "./pages/Contact";
import { Routes, Route } from "react-router-dom";

// Import our shared public layout
import PublicLayout from "./layouts/PublicLayout";

// Import page components
import HomePage from "./pages/HomePage";
import ExploreBuildings from "./pages/ExploreBuildings";
import LoginRegister from "./pages/LoginRegister";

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

      <Route element={<ProtectedRoute />}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/building-management" element={<BuildingManagement />} />
        <Route path="/upload-plans" element={<UploadFloorPlans />} />
      </Route>
      {/* Display navigation route */}
      <Route path="/2d-navigation" element={<FloorNavigation />} />

      {/* Display 3d navigation route */}
      <Route path="/3d-explorer" element={<ThreeDExplorer />} />

      {/* Display AskBlueprint route */}
      <Route path="/ask-blueprint" element={<AskBlueprint />} />

      {/* Display technicalplans route */}
      <Route path="/technical-plans" element={<TechnicalPlans />} />

      <Route path="/floors" element ={<Floors/>}/>

      <Route path="/rooms" element={<Rooms/>}/>

      <Route path="/contact" element={<Contact/>}/>
    </Routes>
  );
}

export default App;
