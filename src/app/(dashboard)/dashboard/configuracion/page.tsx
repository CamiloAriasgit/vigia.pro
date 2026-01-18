'use client'
import { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';
import { Plus, Trash2, Clock, ShieldCheck, Loader2 } from 'lucide-react';
import ModalRequisito from './ModalRequisito';

export default function ConfiguracionDocumentos() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [requisitos, setRequisitos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  // Cargar requisitos reales
  const fetchRequisitos = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('tipos_documentos')
      .select('*')
      .order('nombre', { ascending: true });
    setRequisitos(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchRequisitos(); }, []);

  const eliminarRequisito = async (id: string) => {
    if (!confirm('¿Eliminar este requisito? Los guardias ya no verán esto en su portal.')) return;
    await supabase.from('tipos_documentos').delete().eq('id', id);
    fetchRequisitos();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500 text-left">
      <div className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center justify-center gap-2 bg-slate-900 text-white px-6 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-indigo-600 transition-all shadow-xl shadow-slate-200"
          >
            <Plus size={16} /> Nuevo Requisito
          </button>
        </div>

        <div className="grid gap-3">
          {loading ? (
            <div className="flex justify-center py-10"><Loader2 className="animate-spin text-slate-300" /></div>
          ) : requisitos.map((req) => (
            <div key={req.id} className="flex items-center justify-between p-6 bg-slate-50/50 rounded-[2rem] border border-slate-100 group hover:bg-white hover:border-indigo-100 transition-all">
              <div className="flex items-center gap-5">
                <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-indigo-600 shadow-sm border border-slate-100">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">{req.nombre}</p>
                  <span className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">
                    <Clock size={12} className="text-indigo-400" /> Renovación: {req.duracion_meses} meses
                  </span>
                </div>
              </div>
              <button 
                onClick={() => eliminarRequisito(req.id)}
                className="p-3 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <ModalRequisito 
        isOpen={isModalOpen} 
        onClose={() => {
          setIsModalOpen(false);
          fetchRequisitos(); // Recargar al cerrar modal
        }} 
      />
    </div>
  );
}