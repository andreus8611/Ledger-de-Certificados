import { User } from '../services'

interface UserListProps {
  users: User[]
  onEdit: (user: User) => void
  onDelete: (userId: string) => void
  isDeleting: boolean
}

export default function UserList({
  users,
  onEdit,
  onDelete,
  isDeleting,
}: UserListProps) {
  const getRoleColor = (roleId: string) => {
    switch (roleId) {
      case 'admin':
        return 'bg-red-100 text-red-800'
      case 'elaborador':
        return 'bg-blue-100 text-blue-800'
      case 'firmante':
        return 'bg-green-100 text-green-800'
      case 'auditor':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (users.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg">
        <p className="text-gray-500 text-lg">No hay usuarios registrados</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto bg-white rounded-lg shadow">
      <table className="w-full">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
              Email
            </th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
              Nombre
            </th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
              Usuario
            </th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
              Roles
            </th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
              Estado
            </th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {users.map((user) => (
            <tr key={user.id} className="hover:bg-gray-50 transition">
              {/* Email */}
              <td className="px-6 py-4 text-sm text-gray-900 font-medium">
                {user.email}
              </td>

              {/* Full Name */}
              <td className="px-6 py-4 text-sm text-gray-700">
                {user.first_name} {user.last_name}
              </td>

              {/* Username */}
              <td className="px-6 py-4 text-sm text-gray-500">{user.username}</td>

              {/* Roles */}
              <td className="px-6 py-4 text-sm">
                <div className="flex flex-wrap gap-2">
                  {user.roles.length > 0 ? (
                    user.roles.map((role) => (
                      <span
                        key={role.id}
                        className={`px-3 py-1 rounded-full text-xs font-medium ${getRoleColor(
                          role.id
                        )}`}
                      >
                        {role.name}
                      </span>
                    ))
                  ) : (
                    <span className="text-gray-400 italic">Sin roles</span>
                  )}
                </div>
              </td>

              {/* Status */}
              <td className="px-6 py-4 text-sm">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    user.is_active
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {user.is_active ? 'Activo' : 'Inactivo'}
                </span>
              </td>

              {/* Actions */}
              <td className="px-6 py-4 text-sm flex gap-2">
                <button
                  onClick={() => onEdit(user)}
                  className="text-blue-600 hover:text-blue-800 font-medium transition"
                >
                  Editar
                </button>
                <button
                  onClick={() => onDelete(user.id)}
                  disabled={isDeleting}
                  className="text-red-600 hover:text-red-800 font-medium transition disabled:opacity-50"
                >
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
