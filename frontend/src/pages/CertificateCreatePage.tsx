import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { certificatesAPI } from '../services'
import { Navbar } from '../components/Navbar'

export function CertificateCreatePage() {
  const navigate = useNavigate()
  const [reference, setReference] = useState('')
  const [description, setDescription] = useState('')
  const [documentText, setDocumentText] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (!reference.trim() || !description.trim() || !documentText.trim()) {
        throw new Error('All fields are required')
      }

      const formData = new FormData()
      formData.append('reference', reference)
      formData.append('description', description)

      const blob = new Blob([documentText], { type: 'text/plain' })
      const file = new File([blob], `${reference}.txt`, { type: 'text/plain' })
      formData.append('document', file)

      await certificatesAPI.create(formData)
      navigate('/')
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Error creating certificate')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Nuevo Certificado</h1>
          <p className="text-gray-600 mt-2">Crear un nuevo certificado en estado borrador</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="card space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Referencia *
            </label>
            <input
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="ej: CERT-2026-001"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              disabled={loading}
            />
            <p className="text-xs text-gray-500 mt-1">
              Identificador único del certificado
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descripción *
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descripción del certificado de conformidad..."
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Documento *
            </label>
            <textarea
              value={documentText}
              onChange={(e) => setDocumentText(e.target.value)}
              placeholder="Contenido del documento de certificado..."
              rows={8}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
              required
              disabled={loading}
            />
            <p className="text-xs text-gray-500 mt-1">
              Se guardará como archivo de texto
            </p>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex-1 disabled:opacity-50"
            >
              {loading ? 'Creando...' : 'Crear Certificado'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              disabled={loading}
              className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 font-medium hover:bg-gray-50 disabled:opacity-50"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
