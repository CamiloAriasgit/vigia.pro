import { createClient } from '@/utils/supabase/server';
import Link from 'next/link';
import { 
  AlertTriangle, CalendarClock, ChevronRight, 
  ShieldAlert, CheckCircle, Clock, FileSearch, 
  ExternalLink, Eye 
} from 'lucide-react';

export default async function AlertasPage() {
  const supabase = await createClient();
  const en30Dias = new Date(new Date().setDate(new Date().getDate() + 30)).toISOString();

  // 1. Traer documentos que necesitan REVISIÓN (estado 'pendiente')
  const { data: porValidar } = await supabase
    .from('documentos_guardia')
    .select(`
      id, url_storage, estado_validacion,
      guardias (nombre_completo, id),
      tipos_documentos (nombre)
    `)
    .eq('estado_validacion', 'pendiente');

  // 2. Traer documentos próximos a VENCER (Vencidos o en 30 días)
  const { data: vencimientos } = await supabase
    .from('documentos_guardia')
    .select(`
      id, fecha_vencimiento,
      guardias (id, nombre_completo, puesto_asignado),
      tipos_documentos (nombre)
    `)
    .lte('fecha_vencimiento', en30Dias)
    .order('fecha_vencimiento', { ascending: true });

  return (
    <div className="space-y-10 animate-in fade-in duration-500 text-left">
      
      {/* SECCIÓN 1: BUZÓN DE VALIDACIÓN (NUEVO) */}
      <section>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
            <FileSearch size={20} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-800">Pendientes de Validación</h3>
            <p className="text-xs text-slate-400 font-medium tracking-tight">Documentos nuevos subidos por los guardias desde el portal.</p>
          </div>
        </div>

        <div className="grid gap-3">
          {porValidar && porValidar.length > 0 ? porValidar.map((doc: any) => (
            <div key={doc.id} className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center justify-between group hover:border-indigo-200 transition-all">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-slate-50 rounded-lg flex items-center justify-center text-indigo-500">
                  <Eye size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-700">{doc.guardias.nombre_completo}</h4>
                  <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500">{doc.tipos_documentos.nombre}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                 <Link 
                  href={`/dashboard/guardias/${doc.guardias.id}`}
                  className="px-4 py-2 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-indigo-600 transition-colors"
                >
                  Revisar Ahora
                </Link>
              </div>
            </div>
          )) : (
            <div className="p-10 border-2 border-dashed border-slate-100 rounded-[2rem] text-center">
              <p className="text-xs font-bold text-slate-300 uppercase tracking-widest">No hay archivos nuevos para revisar</p>
            </div>
          )}
        </div>
      </section>

      {/* SECCIÓN 2: ALERTAS DE VENCIMIENTO */}
      <section>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-red-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-red-100">
            <ShieldAlert size={20} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-800">Control de Vencimientos</h3>
            <p className="text-xs text-slate-400 font-medium tracking-tight">Personal con documentación caducada o próxima a vencer.</p>
          </div>
        </div>

        <div className="grid gap-3">
          {vencimientos?.map((alerta: any) => {
             const esVencido = new Date(alerta.fecha_vencimiento) < new Date();
             return (
               <Link 
                  key={alerta.id} 
                  href={`/dashboard/guardias/${alerta.guardias.id}`}
                  className="group bg-white p-4 md:p-5 rounded-2xl border border-slate-100 hover:shadow-xl transition-all flex items-center justify-between"
               >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${esVencido ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'}`}>
                      {esVencido ? <AlertTriangle size={20} /> : <Clock size={20} />}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-700 group-hover:text-indigo-600 transition-colors">{alerta.guardias.nombre_completo}</h4>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{alerta.tipos_documentos.nombre}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-[9px] font-black uppercase mb-1 ${esVencido ? 'text-red-500' : 'text-amber-500'}`}>
                      {esVencido ? 'Caducado' : 'Próximo'}
                    </p>
                    <span className="text-xs font-bold text-slate-600">{new Date(alerta.fecha_vencimiento).toLocaleDateString()}</span>
                  </div>
               </Link>
             )
          })}
        </div>
      </section>
    </div>
  );
}