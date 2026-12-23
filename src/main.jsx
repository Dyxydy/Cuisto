import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider, createBrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import AuthPage from './components/AuthPage'
import MainMenu from './components/MainMenu'
import UserProfile from './components/UserProfile'
import InfoPage from './components/InfoPage'

const router = createBrowserRouter([
  { path: '/', element: <App /> },
  { path: '/menu', element: <MainMenu /> },
  { path: '/user', element: <UserProfile /> },
  { path: '/auth', element: <AuthPage /> },
  { path: '/mentions-legales', element: <InfoPage page="legal" /> },
  { path: '/confidentialite', element: <InfoPage page="privacy" /> },
  { path: '/cgu', element: <InfoPage page="terms" /> },
  { path: '/contact', element: <InfoPage page="contact" /> },
  { path: '*', element: <InfoPage page="not-found" /> }
])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>
)
