import { createClient } from '@/utils/supabase/server';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { 
  ChevronLeft, User, Mail, Phone, FileText, 
  ExternalLink, AlertCircle, Calendar, ShieldCheck, 
  MapPin, Fingerprint, MessageCircle 
} from 'lucide-react';

export default async function ExpedientePage({ params }: { params: { id: string } }) {
  // Manejo de params para Next.js 15
  const { id } = await params;
  const supabase = await createClient();

  // Consulta con ALIAS 'tipo' para resolver la ambigüedad de fkeys
  const { data: guardia, error } = await supabase
    .from('guardias')
    .select(`
      *,
      documentos_guardia (
        id,
        fecha_emision,
        fecha_vencimiento,
        url_storage,
        estado_validacion,
        tipo:tipos_documentos!documentos_guardia_tipo_id_fkey (
          nombre
        )
      )
    `)
    .eq('id', id)
    .single();

  // Validación de errores y existencia
  if (error || !guardia) {
    console.error("DEBUG - Error Supabase:", JSON.stringify(error, null, 2));
    return notFound();
  }

  // Lógica de comunicación (WhatsApp)
  const urlPortal = `https://vigiapro.com/portal/${guardia.id}`;
  const mensajeWA = `Hola ${guardia.nombre_completo}, tienes documentos pendientes en Vigia Pro. Puedes renovarlos aquí: ${urlPortal}. Accede con tu cédula: ${guardia.cedula}`;
  const linkWhatsApp = `https://wa.me/${guardia.telefono?.replace(/\s+/g, '')}?text=${encodeURIComponent(mensajeWA)}`;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* NAVEGACIÓN SUPERIOR */}
      <div className="flex items-center justify-between px-2">
        <Link 
          href="/dashboard/guardias" 
          className="group flex items-center gap-2 text-slate-400 hover:text-indigo-600 transition-colors text-[10px] font-bold uppercase tracking-[0.2em]"
        >
          <ChevronLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
          Regresar al listado
        </Link>
        <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">
          ID: {guardia.id.slice(0, 8)}
        </span>
      </div>

      {/* TARJETA DE PERFIL PRINCIPAL */}
      <div className="bg-white rounded-3xl p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 border border-slate-100">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-2xl bg-slate-900 flex items-center justify-center text-white shadow-2xl shadow-slate-200/50">
            <User size={36} strokeWidth={1.5} />
          </div>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{guardia.nombre_completo}</h2>
              <span className={`px-2.5 py-0.5 rounded-md text-[9px] font-black uppercase tracking-tighter ${
                guardia.estado_activo ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
              }`}>
                {guardia.estado_activo ? 'Operativo' : 'Inactivo'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-500 font-medium">
              <span className="flex items-center gap-1.5"><Fingerprint size={14} className="text-slate-400" /> {guardia.cedula}</span>
              <span className="flex items-center gap-1.5"><MapPin size={14} className="text-slate-400" /> {guardia.puesto_asignado || 'Sin asignar'}</span>
            </div>
          </div>
        </div>

        <a 
          href={linkWhatsApp}
          target="_blank"
          className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all active:scale-95 shadow-lg shadow-indigo-100"
        >
          <MessageCircle size={18} />
          Solicitar Documentos
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* COLUMNA IZQUIERDA: CONTACTO */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 h-fit">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
            Información de Contacto
          </h3>
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100/50">
              <p className="text-[9px] text-slate-400 font-bold uppercase mb-1">Teléfono</p>
              <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
                <Phone size={14} className="text-indigo-500" />
                {guardia.telefono || 'No registrado'}
              </div>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100/50 overflow-hidden">
              <p className="text-[9px] text-slate-400 font-bold uppercase mb-1">Email Corporativo</p>
              <div className="flex items-center gap-2 text-slate-800 font-bold text-sm truncate">
                <Mail size={14} className="text-indigo-500" />
                {guardia.email || 'No registrado'}
              </div>
            </div>
          </div>
        </div>

        {/* COLUMNA DERECHA: DOCUMENTOS */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-50 flex justify-between items-center bg-white">
              <div className="flex items-center gap-3">
                <ShieldCheck size={20} className="text-indigo-600" />
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest">Expediente Digital</h3>
              </div>
              <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-3 py-1 rounded-full border border-slate-100">
                {guardia.documentos_guardia?.length || 0} Archivos cargados
              </span>
            </div>
            
            <div className="divide-y divide-slate-50">
              {guardia.documentos_guardia?.map((doc: any) => {
                const esVencido = doc.fecha_vencimiento && new Date(doc.fecha_vencimiento) < new Date();
                
                return (
                  <div key={doc.id} className="p-6 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:bg-slate-50/50 transition-colors">
                    <div className="flex items-start gap-4">
                      <div className={`mt-1 w-10 h-10 rounded-xl flex items-center justify-center ${esVencido ? 'bg-red-50 text-red-500' : 'bg-indigo-50 text-indigo-500'}`}>
                        <FileText size={20} />
                      </div>
                      <div>
                        {/* Uso del alias 'tipo' definido en el select */}
                        <p className="text-sm font-bold text-slate-800 mb-1">
                          {doc.tipo?.nombre || 'Documento sin clasificar'}
                        </p>
                        <div className="flex items-center gap-3">
                          <span className={`text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-tighter ${
                            esVencido 
                              ? 'bg-red-50 text-red-600' 
                              : doc.estado_validacion === 'pendiente' 
                                ? 'bg-amber-50 text-amber-600' 
                                : 'bg-slate-100 text-slate-500'
                          }`}>
                            {esVencido ? 'Caducado' : doc.estado_validacion === 'pendiente' ? 'En Revisión' : 'Vigente'}
                          </span>
                          <span className="text-[10px] text-slate-400 flex items-center gap-1 font-bold">
                            <Calendar size={12} />
                            Vence: {doc.fecha_vencimiento ? new Date(doc.fecha_vencimiento).toLocaleDateString('es-CO') : 'No aplica'}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <a 
                      href={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/documentos/${doc.url_storage}`}
                      target="_blank"
                      className="inline-flex items-center justify-center gap-2 text-[10px] font-black text-slate-500 bg-white border border-slate-200 py-2.5 px-6 rounded-xl hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-all active:scale-95 group"
                    >
                      VER ARCHIVO
                      <ExternalLink size={12} className="group-hover:translate-x-0.5 transition-transform" />
                    </a>
                  </div>
                );
              })}

              {(!guardia.documentos_guardia || guardia.documentos_guardia.length === 0) && (
                <div className="p-20 text-center bg-slate-50/30">
                  <AlertCircle size={32} className="text-slate-200 mx-auto mb-3" />
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Expediente Vacío</p>
                  <p className="text-[10px] text-slate-400 mt-1">El guardia no ha subido documentos todavía.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}