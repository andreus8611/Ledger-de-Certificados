import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { LoginPage } from './pages/LoginPage'
import { DashboardPage } from './pages/DashboardPage'
import { CertificateDetailPage } from './pages/CertificateDetailPage'
import { CertificateCreatePage } from './pages/CertificateCreatePage'
import UsersAdminPage from './pages/UsersAdminPage'
import './index.css'

const queryClient = new QueryClient()

// Componente protegido solo para admins
function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const isAdmin = user?.roles.some((role) => role.id === 'admin')

  if (!isAdmin) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/certificates/:id"
        element={
          <ProtectedRoute>
            <CertificateDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/certificates/new"
        element={
          <ProtectedRoute>
            <CertificateCreatePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute>
            <AdminRoute>
              <UsersAdminPage />
            </AdminRoute>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  )
}

export default App
