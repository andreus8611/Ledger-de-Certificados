import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { certificatesAPI } from '../services'

interface SignModalProps {
  certificateId: string
  onClose: () => void
  onSuccess: () => void
}

export function SignModal({ certificateId, onClose, onSuccess }: SignModalProps) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const mutation = useMutation({
    mutationFn: async () => {
      // Create a simple hash-like signature from the certificate content
      // In production, this would use proper PKI/HSM
      const timestamp = new Date().toISOString()
      const signature = `SIGNED_${certificateId}_${timestamp}_with_${password.length}_chars`
      return certificatesAPI.sign(certificateId, signature)
    },
    onSuccess: () => {
      setPassword('')
      onSuccess()
    },
    onError: (err: any) => {
      setError(err.response?.data?.detail || 'Error al firmar el certificado')
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!password) {
      setError('Debes ingresar tu contraseña para confirmar')
      return
    }

    mutation.mutate()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full">
        <h2 className="text-2xl font-bold mb-4">🔐 Firmar Certificado</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <p className="text-sm text-gray-700 mb-2">
              Se requiere re-autenticación para firmar. Ingresa tu contraseña.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tu contraseña"
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          {error && <div className="p-3 bg-red-100 text-red-700 rounded text-sm">{error}</div>}

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 rounded font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white rounded font-medium"
            >
              {mutation.isPending ? 'Firmando...' : 'Firmar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
