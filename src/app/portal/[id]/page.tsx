'use client'
import { useState, useEffect, use } from 'react'
import { createClient } from '@/utils/supabase/client'
import { 
  ShieldCheck, 
  FileUp, 
  CheckCircle2, 
  AlertCircle, 
  Fingerprint, 
  Lock, 
  Loader2,
  Clock
} from 'lucide-react'
import { subirDocumentoGuardia } from './actions'

export default function PortalGuardia({ params }: { params: Promise<{ id: string }> }) {
  // Des envolver params según Next.js 15/16
  const resolvedParams = use(params);
  const guardiaId = resolvedParams.id;

  const [guardia, setGuardia] = useState<any>(null)
  const [requisitosConfigurados, setRequisitosConfigurados] = useState<any[]>([])
  const [documentosSubidos, setDocumentosSubidos] = useState<any[]>([])
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [cedulaInput, setCedulaInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [verificandoLogin, setVerificandoLogin] = useState(false)
  const [error, setError] = useState('')

  const supabase = createClient()

  // Cargar matriz de requisitos y documentos del guardia
  const loadPortalData = async () => {
    setLoading(true)
    
    // 1. Datos del guardia
    const { data: g } = await supabase
      .from('guardias')
      .select('id, nombre_completo, cedula')
      .eq('id', guardiaId)
      .single()
    
    // 2. Matriz de requisitos (lo que configuraste en el dashboard)
    const { data: tipos } = await supabase
      .from('tipos_documentos')
      .select('*')
      .order('nombre', { ascending: true })

    // 3. Documentos que este guardia ya subió
    const { data: subidos } = await supabase
      .from('documentos_guardia')
      .select('*')
      .eq('guardia_id', guardiaId)

    setGuardia(g)
    setRequisitosConfigurados(tipos || [])
    setDocumentosSubidos(subidos || [])
    setLoading(false)
  }

  useEffect(() => {
    loadPortalData()
  }, [guardiaId])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setVerificandoLogin(true)
    setError('')

    const inputLimpio = cedulaInput.trim()
    const cedulaDB = guardia?.cedula?.toString().trim()

    if (guardia && inputLimpio === cedulaDB) {
      setIsAuthenticated(true)
    } else {
      setError('La cédula no coincide con nuestros registros.')
    }
    setVerificandoLogin(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin text-indigo-600" size={40} />
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-left">
        <div className="w-full max-w-md space-y-8 text-center">
          <div className="flex justify-center">
            <div className="w-20 h-20 bg-indigo-600 rounded-[2.5rem] flex items-center justify-center text-white shadow-2xl shadow-indigo-200">
              <ShieldCheck size={40} />
            </div>
          </div>
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Vigia Pro</h1>
            <p className="text-slate-500 font-medium mt-2 text-sm uppercase tracking-widest">Portal de Autogestión</p>
          </div>
          
          <form onSubmit={handleLogin} className="bg-white p-8 rounded-[2rem] border border-slate-100 space-y-6 shadow-sm">
            <div className="text-left">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Verificación de Identidad</label>
              <div className="relative group">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-300 group-focus-within:text-indigo-500 transition-colors">
                  <Fingerprint size={20} />
                </span>
                <input 
                  type="text" 
                  required
                  value={cedulaInput}
                  onChange={(e) => setCedulaInput(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-lg font-bold text-slate-900 outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all"
                  placeholder="Introduce tu Cédula"
                />
              </div>
              {error && <p className="text-red-500 text-[10px] font-bold mt-2 ml-1 uppercase">{error}</p>}
            </div>
            <button 
              type="submit" 
              disabled={verificandoLogin}
              className="w-full py-4 bg-indigo-600 text-white font-black text-xs uppercase tracking-[0.2em] rounded-2xl hover:bg-indigo-700 shadow-xl shadow-indigo-200 transition-all active:scale-[0.98] disabled:opacity-50"
            >
              {verificandoLogin ? 'Verificando...' : 'Acceder a mi Expediente'}
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 space-y-6 text-left">
      <div className="max-w-2xl mx-auto flex items-center justify-between bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white">
            <Lock size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">{guardia?.nombre_completo}</h2>
            <p className="text-[10px] text-emerald-600 font-black uppercase tracking-widest">Sesión Segura Activa</p>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto space-y-4">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Requisitos de cumplimiento</h3>
        
        {requisitosConfigurados.map((tipo) => {
          // Buscamos si ya existe un documento cargado para este tipo
          const docExistente = documentosSubidos.find(d => d.tipo_id === tipo.id);
          
          return (
            <DocumentRow 
              key={tipo.id} 
              tipo={tipo} 
              guardiaId={guardiaId} 
              archivoPrevio={docExistente}
              onUploadSuccess={loadPortalData}
            />
          );
        })}

        {requisitosConfigurados.length === 0 && (
          <div className="text-center py-20 bg-white rounded-[2rem] border border-dashed border-slate-200">
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">No hay requisitos configurados</p>
          </div>
        )}
      </div>
    </div>
  )
}

function DocumentRow({ tipo, guardiaId, archivoPrevio, onUploadSuccess }: any) {
  const [status, setStatus] = useState<'idle' | 'uploading' | 'success'>(archivoPrevio ? 'success' : 'idle')

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setStatus('uploading')
    const formData = new FormData()
    formData.append('archivo', file)

    try {
      await subirDocumentoGuardia(formData, guardiaId, tipo.id)
      setStatus('success')
      onUploadSuccess() // Recarga la lista para mostrar el estado real desde la DB
    } catch (err) {
      alert("Error al subir el archivo")
      setStatus('idle')
    }
  }

  return (
    <div className={`bg-white p-6 rounded-[2rem] border transition-all ${
      status === 'success' ? 'border-emerald-100 bg-emerald-50/10' : 'border-slate-100'
    }`}>
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="flex gap-4">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
            status === 'success' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-50 text-slate-400'
          }`}>
            {status === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800">{tipo.nombre}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <span className={`text-[9px] font-black uppercase tracking-tighter px-2 py-0.5 rounded ${
                status === 'success' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
              }`}>
                {status === 'success' 
                  ? (archivoPrevio?.estado_validacion === 'pendiente' ? 'En Revisión' : 'Vigente') 
                  : 'Pendiente'}
              </span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter flex items-center gap-1">
                <Clock size={10} /> cada {tipo.duracion_meses} meses
              </span>
            </div>
          </div>
        </div>
      </div>
      
      {status !== 'success' && (
        <label className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-slate-200 p-4 rounded-2xl text-slate-500 hover:bg-indigo-50 hover:border-indigo-200 cursor-pointer transition-all group">
          {status === 'uploading' ? (
            <Loader2 size={20} className="animate-spin text-indigo-600" />
          ) : (
            <>
              <FileUp size={20} className="group-hover:text-indigo-600" />
              <span className="text-[10px] font-black uppercase tracking-widest group-hover:text-indigo-600">Subir PDF o Imagen</span>
            </>
          )}
          <input 
            type="file" 
            className="hidden" 
            accept="application/pdf,image/*" 
            disabled={status === 'uploading'}
            onChange={handleFileChange}
          />
        </label>
      )}

      {status === 'success' && (
        <div className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest flex items-center gap-2 ml-1">
          <CheckCircle2 size={14} /> Documento recibido correctamente
        </div>
      )}
    </div>
  )
}