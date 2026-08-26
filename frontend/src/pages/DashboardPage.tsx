import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { certificatesAPI } from '../services'
import { Navbar } from '../components/Navbar'

export function DashboardPage() {
  const navigate = useNavigate()
  const { data, isLoading, error } = useQuery({
    queryKey: ['certificates'],
    queryFn: () => certificatesAPI.list(),
  })

  return (
    <div>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">📜 Certificados</h1>
          <button
            onClick={() => navigate('/certificates/new')}
            className="btn-primary"
          >
            + Nuevo Certificado
          </button>
        </div>

        {isLoading && <div>Loading...</div>}
        {error && <div className="text-red-600">Error loading certificates</div>}

        {data?.data.results && (
          <div className="space-y-4">
            {data.data.results.map((cert) => (
              <div
                key={cert.id}
                onClick={() => navigate(`/certificates/${cert.id}`)}
                className="card cursor-pointer hover:shadow-lg hover:bg-gray-50 transition-all"
              >
                <h3 className="font-bold text-lg hover:text-blue-600">{cert.reference}</h3>
                <p className="text-sm text-gray-600">{cert.description}</p>
                <div className="mt-2 flex gap-2 items-center">
                  <span className={`text-xs px-2 py-1 rounded ${
                    cert.status === 'draft' ? 'bg-blue-100 text-blue-700' :
                    cert.status === 'signed' ? 'bg-green-100 text-green-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {cert.status === 'draft' ? 'BORRADOR' :
                     cert.status === 'signed' ? 'FIRMADO' :
                     'REEMPLAZADO'}
                  </span>
                  <span className="text-xs text-gray-500">
                    {new Date(cert.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {data?.data.results && data.data.results.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            No hay certificados aún. Crea uno nuevo para comenzar.
          </div>
        )}
      </div>
    </div>
  )
}
