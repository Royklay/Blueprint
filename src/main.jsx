import React from 'react'
import ReactDOM from 'react-dom/client'

// Import BrowserRouter to enable page navigation
import { BrowserRouter } from 'react-router-dom'

// Import our main application
import App from './App'

// Import our global styles
import './index.css'

// Render the application inside the HTML root element
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* BrowserRouter makes routing available throughout Blueprint */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)