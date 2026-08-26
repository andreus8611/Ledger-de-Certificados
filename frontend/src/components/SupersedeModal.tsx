import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { certificatesAPI } from '../services'

interface SupersedeModalProps {
  certificateId: string
  currentReference: string
  onClose: () => void
  onSuccess: () => void
}

export function SupersedeModal({ certificateId, currentReference, onClose, onSuccess }: SupersedeModalProps) {
  const [reference, setReference] = useState(`${currentReference}-v2`)
  const [description, setDescription] = useState('')
  const [document, setDocument] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const mutation = useMutation({
    mutationFn: async () => {
      const formData = new FormData()
      formData.append('reference', reference)
      formData.append('description', description)
      
      // Create a File object from the document text
      const blob = new Blob([document], { type: 'text/plain' })
      const file = new File([blob], `${reference}.txt`, { type: 'text/plain' })
      formData.append('document', file)
      
      return certificatesAPI.supersede(certificateId, formData)
    },
    onSuccess: () => {
      setSuccess('Certificado corregido exitosamente (supersesión creada)')
      setTimeout(() => {
        setReference('')
        setDescription('')
        setDocument('')
        onSuccess()
      }, 1500)
    },
    onError: (err: any) => {
      setError(err.response?.data?.detail || 'Error al corregir el certificado')
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!reference.trim()) {
      setError('El identificador del certificado es obligatorio')
      return
    }

    if (!description.trim()) {
      setError('La descripción es obligatoria')
      return
    }

    if (!document.trim()) {
      setError('El contenido del certificado es obligatorio')
      return
    }

    mutation.mutate()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold mb-2">🔄 Corregir Certificado (Supersesión)</h2>
        <p className="text-sm text-gray-600 mb-4">
          Se creará una nueva versión corregida. El certificado original permanecerá intacto como registro histórico.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Identificador del Certificado</label>
            <input
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="Ej: TEST-001-v2"
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <p className="text-xs text-gray-500 mt-1">Identificador único para la nueva versión</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Descripción</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Nueva descripción del certificado corregido"
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <p className="text-xs text-gray-500 mt-1">Ej: CERT-0001-v2 (Certificado corregido)</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Contenido Corregido</label>
            <textarea
              value={document}
              onChange={(e) => setDocument(e.target.value)}
              placeholder="Ingresa el contenido corregido del certificado"
              rows={8}
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 font-mono text-sm"
            />
          </div>

          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-800">
            <strong>⚠️ Nota:</strong> Esta acción crea una versión supersedida. El certificado original se marcará como reemplazado pero permanecerá en el historial.
          </div>

          {error && <div className="p-3 bg-red-100 text-red-700 rounded text-sm">{error}</div>}
          {success && <div className="p-3 bg-green-100 text-green-700 rounded text-sm">{success}</div>}

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={mutation.isPending}
              className="flex-1 px-4 py-2 bg-gray-300 hover:bg-gray-400 disabled:bg-gray-400 text-gray-800 rounded font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="flex-1 px-4 py-2 bg-orange-600 hover:bg-orange-700 disabled:bg-gray-400 text-white rounded font-medium"
            >
              {mutation.isPending ? 'Creando versión corregida...' : 'Crear Versión Corregida'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
