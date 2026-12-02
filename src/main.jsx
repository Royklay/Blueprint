import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

// Import the theme provider
import { ThemeProvider } from './features/theme/ThemeContext'

// Import the main application
import App from './App'

// Import global CSS
import './index.css'

// Render Blueprint
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* Make the theme available throughout the application */}
    <ThemeProvider>
      {/* Enable navigation between pages */}
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>
)