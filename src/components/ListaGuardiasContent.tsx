'use client'
import { useState } from 'react';
import Link from 'next/link';
import ModalGuardia from './ModalGuardia';
import { Search, UserPlus, FileSearch, User, IdCard, MapPin, ChevronRight } from 'lucide-react';

export default function ListaGuardiasContent({ initialGuardias }: { initialGuardias: any[] }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');

  const guardiasFiltrados = initialGuardias.filter(g => 
    g.nombre_completo.toLowerCase().includes(search.toLowerCase()) ||
    g.cedula.includes(search)
  );

  return (
    <>
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search size={16} />
          </span>
          <input
            type="text"
            placeholder="Buscar por nombre o cédula..."
            className="pl-10 pr-4 py-2.5 w-full border border-slate-200 rounded-xl text-slate-500 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-sm transition-all bg-white"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors text-sm font-medium shadow-sm shadow-indigo-200"
        >
          <UserPlus size={18} />
          <span>Registrar Guardia</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-200">
                <th className="px-6 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Detalles del Guardia</th>
                <th className="px-6 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">Identificación</th>
                <th className="px-6 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider hidden sm:table-cell">Puesto</th>
                <th className="px-6 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {guardiasFiltrados.map((guardia) => {
                // Lógica de estado (puedes ajustar según tus datos de Supabase)
                const hasVencidos = guardia.conteo_vencidos > 0;
                const hasPendientes = guardia.conteo_pendientes > 0;
                
                return (
                  <tr key={guardia.id} className="hover:bg-slate-100 transition-colors group relative">
                    <td className="px-6 py-4">
                      <Link href={`/dashboard/guardias/${guardia.id}`} className="flex items-center gap-3 outline-none">
                        <div className="relative">
                          <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors">
                            <User size={20} />
                          </div>
                          {/* Punto de estado dinámico */}
                          {(hasVencidos || hasPendientes) && (
                            <span className={`absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-white animate-pulse ${hasVencidos ? 'bg-red-500' : 'bg-amber-500'}`} />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 leading-none mb-1.5">{guardia.nombre_completo}</p>
                          <div className="flex flex-col gap-1 sm:hidden">
                             <p className="text-[10px] text-slate-500 flex items-center gap-1">
                               <IdCard size={12} /> {guardia.cedula}
                             </p>
                             <p className="text-[10px] text-slate-500 flex items-center gap-1">
                               <MapPin size={12} /> {guardia.puesto_asignado || 'Sin puesto'}
                             </p>
                          </div>
                        </div>
                      </Link>
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell">
                      <span className="text-sm text-slate-600 font-medium">{guardia.cedula}</span>
                    </td>
                    <td className="px-6 py-4 hidden sm:table-cell">
                      <div className="flex items-center gap-1.5 text-sm text-slate-600">
                        <MapPin size={14} className="text-slate-400" />
                        {guardia.puesto_asignado || 'No asignado'}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end items-center gap-2">
                        <Link 
                          href={`/dashboard/guardias/${guardia.id}`}
                          className="inline-flex items-center gap-1.5 bg-indigo-100 text-indigo-600 hover:text-indigo-700 font-bold text-xs py-2 px-3 rounded-lg hover:bg-indigo-200 transition-all"
                        >
                          <FileSearch size={14} />
                          <span className="hidden sm:inline">Expediente</span>
                        </Link>
                        <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-400 sm:hidden" />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        {guardiasFiltrados.length === 0 && (
          <div className="p-20 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-slate-50 text-slate-300 mb-4">
              <Search size={24} />
            </div>
            <p className="text-sm text-slate-500 font-medium">No hay resultados para "{search}"</p>
            <p className="text-xs text-slate-400">Intente con otro nombre o número de cédula.</p>
          </div>
        )}
      </div>

      <ModalGuardia isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}