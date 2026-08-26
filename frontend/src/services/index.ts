import api from './api'

export interface User {
  id: string
  email: string
  username: string
  first_name: string
  last_name: string
  roles: Role[]
  is_active: boolean
  created_at: string
}

export interface Role {
  id: string
  name: string
  description: string
}

export interface Certificate {
  id: string
  reference: string
  status: 'draft' | 'signed' | 'superseded'
  created_by_detail: User
  signed_by_detail: User | null
  created_at: string
  signed_at: string | null
  description: string
  document: string
  is_editable: boolean
}

// Auth API
export const authAPI = {
  login: (email: string, password: string) =>
    api.post<{ access: string; refresh: string }>('/auth/login/', {
      email,
      password,
    }),

  refresh: (refresh: string) =>
    api.post<{ access: string }>('/auth/refresh/', { refresh }),

  logout: () => api.post('/auth/logout/'),

  me: () => api.get<User>('/auth/me/'),
}

// Users API
export const usersAPI = {
  list: (page = 1) =>
    api.get<{ count: number; results: User[] }>('/users/', { params: { page } }),

  get: (id: string) => api.get<User>(`/users/${id}/`),

  create: (data: {
    email: string
    username: string
    first_name: string
    last_name: string
    password: string
    role_ids: string[]
  }) => api.post<User>('/users/', data),

  update: (id: string, data: Partial<User>) =>
    api.patch<User>(`/users/${id}/`, data),

  delete: (id: string) => api.delete(`/users/${id}/`),
}

// Roles API
export const rolesAPI = {
  list: () => api.get<Role[]>('/roles/'),
}

// Certificates API
export const certificatesAPI = {
  list: (page = 1) =>
    api.get<{ count: number; results: Certificate[] }>('/ledger/certificates/', {
      params: { page },
    }),

  get: (id: string) => api.get<Certificate>(`/ledger/certificates/${id}/`),

  create: (data: FormData) =>
    api.post<Certificate>('/ledger/certificates/', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  sign: (id: string, signature: string) =>
    api.post<Certificate>(`/ledger/certificates/${id}/sign/`, { signature }),

  supersede: (id: string, data: FormData) =>
    api.post<Certificate>(`/ledger/certificates/${id}/supersede/`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
}
