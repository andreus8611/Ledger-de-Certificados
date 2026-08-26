import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { certificatesAPI } from '../services'
import { Navbar } from '../components/Navbar'
import { SignModal } from '../components/SignModal'
import { SupersedeModal } from '../components/SupersedeModal'
import { useState } from 'react'

export function CertificateDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [showSignModal, setShowSignModal] = useState(false)
  const [showSupersedModal, setShowSupersedModal] = useState(false)

  const { data: cert, isLoading, error, refetch } = useQuery({
    queryKey: ['certificate', id],
    queryFn: () => certificatesAPI.get(id!),
    enabled: !!id,
  })

  if (isLoading) return <div className="p-4">Loading...</div>
  if (error) return <div className="p-4 text-red-600">Error loading certificate</div>
  if (!cert?.data) return <div className="p-4">Certificate not found</div>

  const certificate = cert.data

  return (
    <div>
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate('/')}
          className="mb-6 px-3 py-1 text-sm bg-gray-200 hover:bg-gray-300 rounded"
        >
          ← Volver
        </button>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold">{certificate.reference}</h1>
            <span className={`px-3 py-1 rounded text-sm font-semibold ${
              certificate.status === 'draft' ? 'bg-blue-100 text-blue-700' :
              certificate.status === 'signed' ? 'bg-green-100 text-green-700' :
              'bg-gray-100 text-gray-700'
            }`}>
              {certificate.status === 'draft' ? 'BORRADOR' :
               certificate.status === 'signed' ? 'FIRMADO' :
               'REEMPLAZADO'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <p className="text-sm text-gray-600">Descripción</p>
              <p className="font-medium">{certificate.description}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Creado por</p>
              <p className="font-medium">{certificate.created_by_detail.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Fecha de creación</p>
              <p className="font-medium">{new Date(certificate.created_at).toLocaleString()}</p>
            </div>
            {certificate.signed_by_detail && (
              <div>
                <p className="text-sm text-gray-600">Firmado por</p>
                <p className="font-medium">{certificate.signed_by_detail.email}</p>
              </div>
            )}
            {certificate.signed_at && (
              <div>
                <p className="text-sm text-gray-600">Fecha de firma</p>
                <p className="font-medium">{new Date(certificate.signed_at).toLocaleString()}</p>
              </div>
            )}
          </div>

          <div className="mb-6 p-4 bg-gray-50 rounded border border-gray-200">
            <p className="text-sm text-gray-600 mb-2">Contenido</p>
            <p className="whitespace-pre-wrap text-sm">{certificate.document}</p>
          </div>

          <div className="flex gap-3">
            {certificate.status === 'draft' && certificate.is_editable && (
              <>
                <button
                  onClick={() => setShowSignModal(true)}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded font-medium"
                >
                  ✓ Firmar Certificado
                </button>
                <button
                  onClick={() => navigate(`/certificates/${id}/edit`)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium"
                >
                  ✏️ Editar
                </button>
              </>
            )}

            {certificate.status === 'signed' && (
              <button
                onClick={() => setShowSupersedModal(true)}
                className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded font-medium"
              >
                🔄 Corregir (Superseder)
              </button>
            )}
          </div>
        </div>

        {showSignModal && (
          <SignModal
            certificateId={id!}
            onClose={() => setShowSignModal(false)}
            onSuccess={() => {
              setShowSignModal(false)
              refetch()
            }}
          />
        )}

        {showSupersedModal && (
          <SupersedeModal
            certificateId={id!}
            currentReference={certificate.reference}
            onClose={() => setShowSupersedModal(false)}
            onSuccess={() => {
              setShowSupersedModal(false)
              refetch()
            }}
          />
        )}
      </div>
    </div>
  )
}
