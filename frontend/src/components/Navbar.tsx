import { useAuth } from '../contexts/AuthContext'
import { Link, useLocation } from 'react-router-dom'

export function Navbar() {
  const { user, logout, isAuthenticated } = useAuth()
  const location = useLocation()
  const isAdmin = user?.roles.some((role) => role.id === 'admin')

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex-shrink-0 font-bold text-lg hover:opacity-80 transition">
            🔐 Ledger
          </Link>
          <div className="flex items-center gap-6">
            {isAuthenticated && (
              <>
                {/* Navigation Links */}
                <div className="flex items-center gap-4">
                  <Link
                    to="/"
                    className={`text-sm font-medium transition ${
                      location.pathname === '/'
                        ? 'text-blue-600'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Certificados
                  </Link>

                  {isAdmin && (
                    <Link
                      to="/admin/users"
                      className={`text-sm font-medium transition ${
                        location.pathname === '/admin/users'
                          ? 'text-blue-600'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      Administración
                    </Link>
                  )}
                </div>

                {/* User Info */}
                <div className="border-l pl-4 flex items-center gap-3">
                  <div className="text-right text-sm">
                    <p className="font-medium text-gray-900">
                      {user?.first_name} {user?.last_name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {user?.roles.map((r) => r.name).join(', ') || 'Sin rol'}
                    </p>
                  </div>
                  <button
                    onClick={logout}
                    className="text-sm text-red-600 hover:text-red-700 font-medium transition"
                  >
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
