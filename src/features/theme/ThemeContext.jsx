import { createContext, useContext, useEffect, useState } from 'react'

// Create a shared context that stores the website theme
const ThemeContext = createContext()

// This provider makes the theme available to the whole application
export function ThemeProvider({ children }) {

  // Read the saved theme when the application starts
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('blueprint-theme')

    // Use the saved theme, or Light Mode if none has been selected
    return savedTheme || 'light'
  })

  // Update the website whenever the theme changes
  useEffect(() => {
    // Add the selected theme to the HTML document
    document.documentElement.setAttribute('data-theme', theme)

    // Save the selected theme in the browser
    localStorage.setItem('blueprint-theme', theme)
  }, [theme])

  // Switch between Light Mode and Dark Mode
  function toggleTheme() {
    setTheme((currentTheme) =>
      currentTheme === 'light' ? 'dark' : 'light'
    )
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

// A custom hook that lets components access the theme
export function useTheme() {
  return useContext(ThemeContext)
}