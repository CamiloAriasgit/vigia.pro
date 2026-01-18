'use client'
import { Plus, X, Clock, Shield, AlertCircle } from 'lucide-react';
import { crearTipoDocumento } from './actions';

export default function ModalRequisito({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden border border-slate-100">
        
        {/* HEADER */}
        <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Nuevo Estándar</h3>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Configuración de Cumplimiento</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white rounded-xl text-slate-400 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* FORMULARIO */}
        <form action={async (formData) => {
          await crearTipoDocumento(formData);
          onClose();
        }} className="p-6 space-y-5">
          
          <div>
            <label className="block text-[10px] font-black uppercase tracking-[0.15em] text-slate-400 mb-2 ml-1">Nombre del Documento</label>
            <div className="relative group">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-300 group-focus-within:text-indigo-500 transition-colors">
                <Shield size={18} />
              </span>
              <input 
                name="nombre" 
                required 
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none transition-all" 
                placeholder="Ej: Curso de Reentrenamiento" 
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-[0.15em] text-slate-400 mb-2 ml-1">Frecuencia de Renovación (Meses)</label>
            <div className="relative group">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-300 group-focus-within:text-indigo-500 transition-colors">
                <Clock size={18} />
              </span>
              <input 
                name="duracion_meses" 
                required 
                type="number"
                min="1"
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none transition-all" 
                placeholder="Ej: 12" 
              />
            </div>
            <p className="mt-2 text-[10px] text-slate-400 italic flex items-center gap-1.5 ml-1">
              <AlertCircle size={12} />
              El sistema alertará automáticamente al cumplir este tiempo.
            </p>
          </div>

          <div className="flex items-center gap-3 p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100/50">
            <input 
              type="checkbox" 
              name="es_obligatorio" 
              id="es_obligatorio"
              defaultChecked
              className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <label htmlFor="es_obligatorio" className="text-xs font-bold text-indigo-900 uppercase tracking-tighter cursor-pointer">
              Requisito Obligatorio para Operatividad
            </label>
          </div>

          <div className="pt-2 flex gap-3">
            <button 
              type="button" 
              onClick={onClose} 
              className="flex-1 py-3.5 text-slate-500 font-bold text-[10px] uppercase tracking-[0.2em] hover:bg-slate-50 rounded-2xl transition-all"
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              className="flex-1 py-3.5 bg-indigo-600 text-white font-bold text-[10px] uppercase tracking-[0.2em] rounded-2xl hover:bg-indigo-700 shadow-xl shadow-indigo-200 transition-all active:scale-[0.98]"
            >
              Crear Requisito
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}