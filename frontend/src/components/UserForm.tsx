import { useState, useEffect } from 'react'
import { useMutation } from '@tanstack/react-query'
import { usersAPI, User, Role } from '../services'

interface UserFormProps {
  user?: User | null
  roles: Role[]
  onSuccess: () => void
  onCancel: () => void
}

export default function UserForm({ user, roles, onSuccess, onCancel }: UserFormProps) {
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    first_name: '',
    last_name: '',
    password: '',
    role_ids: [] as string[],
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (user) {
      setFormData({
        email: user.email,
        username: user.username,
        first_name: user.first_name,
        last_name: user.last_name,
        password: '',
        role_ids: user.roles.map((r) => r.id),
      })
    }
  }, [user])

  const createMutation = useMutation({
    mutationFn: (data: {
      email: string
      username: string
      first_name: string
      last_name: string
      password: string
      role_ids: string[]
    }) => usersAPI.create(data),
    onSuccess,
    onError: (error: any) => {
      setErrors(error.response?.data || { general: 'Error al crear usuario' })
    },
  })

  const updateMutation = useMutation({
    mutationFn: (data: Partial<User> & { password?: string }) =>
      usersAPI.update(user!.id, data),
    onSuccess,
    onError: (error: any) => {
      setErrors(error.response?.data || { general: 'Error al actualizar usuario' })
    },
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  const handleRoleToggle = (roleId: string) => {
    setFormData((prev) => ({
      ...prev,
      role_ids: prev.role_ids.includes(roleId)
        ? prev.role_ids.filter((id) => id !== roleId)
        : [...prev.role_ids, roleId],
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})

    if (!formData.email || !formData.username || !formData.first_name || !formData.last_name) {
      setErrors({ general: 'Todos los campos son requeridos' })
      return
    }

    if (!user && !formData.password) {
      setErrors({ password: 'La contraseña es requerida para nuevos usuarios' })
      return
    }

    if (user) {
      // Update: password is optional
      const updateData: any = {
        email: formData.email,
        username: formData.username,
        first_name: formData.first_name,
        last_name: formData.last_name,
        role_ids: formData.role_ids,
      }
      if (formData.password) {
        updateData.password = formData.password
      }
      updateMutation.mutate(updateData)
    } else {
      // Create: password is required
      const createData = {
        email: formData.email,
        username: formData.username,
        first_name: formData.first_name,
        last_name: formData.last_name,
        password: formData.password,
        role_ids: formData.role_ids,
      }
      createMutation.mutate(createData)
    }
  }

  const isLoading = createMutation.isPending || updateMutation.isPending

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">
        {user ? 'Editar Usuario' : 'Crear Nuevo Usuario'}
      </h2>

      {errors.general && (
        <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-lg">
          {errors.general}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-gray-700">Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            disabled={!!user}
            className="w-full mt-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
            placeholder="usuario@ejemplo.com"
          />
          {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
        </div>

        {/* Username */}
        <div>
          <label className="block text-sm font-medium text-gray-700">Usuario</label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            disabled={!!user}
            className="w-full mt-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
            placeholder="usuario"
          />
          {errors.username && <p className="text-red-500 text-sm mt-1">{errors.username}</p>}
        </div>

        {/* Names */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Nombre</label>
            <input
              type="text"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              className="w-full mt-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Juan"
            />
            {errors.first_name && (
              <p className="text-red-500 text-sm mt-1">{errors.first_name}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Apellido</label>
            <input
              type="text"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              className="w-full mt-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Pérez"
            />
            {errors.last_name && (
              <p className="text-red-500 text-sm mt-1">{errors.last_name}</p>
            )}
          </div>
        </div>

        {/* Password */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Contraseña {user && '(dejar en blanco para mantener la actual)'}
          </label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            className="w-full mt-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder={user ? '(opcional)' : 'Ingresa una contraseña segura'}
          />
          {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
        </div>

        {/* Roles */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Roles</label>
          <div className="space-y-2">
            {roles.map((role) => (
              <label key={role.id} className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.role_ids.includes(role.id)}
                  onChange={() => handleRoleToggle(role.id)}
                  className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-2 focus:ring-blue-500"
                />
                <span className="ml-3 text-sm text-gray-700">
                  <strong>{role.name}</strong> - {role.description}
                </span>
              </label>
            ))}
          </div>
          {errors.role_ids && <p className="text-red-500 text-sm mt-1">{errors.role_ids}</p>}
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={isLoading}
            className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
          >
            {isLoading ? 'Guardando...' : user ? 'Actualizar' : 'Crear Usuario'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="flex-1 bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300 transition"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  )
}
