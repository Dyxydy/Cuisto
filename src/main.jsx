import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider, createBrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import AuthPage from './components/AuthPage'
import MainMenu from './components/MainMenu'

const router = createBrowserRouter([
  { path: '/', element: <App /> },
  { path: '/menu', element: <MainMenu /> },
  { path: '/auth', element: <AuthPage /> }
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
