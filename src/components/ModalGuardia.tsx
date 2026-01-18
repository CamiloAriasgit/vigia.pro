'use client'
import { useState } from 'react'
import { registrarGuardia } from '@/app/(dashboard)/dashboard/guardias/actions'
import { User, IdCard, MapPin, FileUp, X } from 'lucide-react'

export default function ModalGuardia({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-in fade-in duration-300">
            <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden border border-slate-100">
                {/* Header del Modal */}
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <div>
                        <h3 className="text-xl font-bold text-slate-900">Registrar Personal</h3>
                        <p className="text-xs text-slate-500 font-medium">Ingrese los datos básicos del nuevo guardia.</p>
                    </div>
                    <button 
                        onClick={onClose} 
                        className="p-2 hover:bg-white rounded-xl text-slate-400 hover:text-slate-600 transition-colors shadow-sm"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form action={async (formData) => {
                    await registrarGuardia(formData);
                    onClose();
                }} className="p-6 space-y-5">
                    
                    {/* Input Nombre */}
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 ml-1">Nombre Completo</label>
                        <div className="relative group">
                            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                                <User size={18} />
                            </span>
                            <input 
                                name="nombre" 
                                required 
                                type="text" 
                                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all" 
                                placeholder="Ej: Juan Pérez" 
                            />
                        </div>
                    </div>

                    {/* Input Cédula */}
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 ml-1">Número de Identificación</label>
                        <div className="relative group">
                            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                                <IdCard size={18} />
                            </span>
                            <input 
                                name="cedula" 
                                required 
                                type="text" 
                                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all" 
                                placeholder="10203040" 
                            />
                        </div>
                    </div>

                    {/* Input Puesto */}
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 ml-1">Puesto de Servicio</label>
                        <div className="relative group">
                            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                                <MapPin size={18} />
                            </span>
                            <input
                                name="puesto"
                                type="text"
                                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                                placeholder="Ej: Portería Norte, Edificio Principal..."
                            />
                        </div>
                    </div>

                    {/* Input File - Estilizado */}
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 ml-1">Documentación Inicial (PDF)</label>
                        <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-200 border-dashed rounded-2xl bg-slate-50 hover:bg-slate-100/50 transition-colors">
                            <div className="space-y-1 text-center">
                                <FileUp className="mx-auto h-10 w-10 text-slate-400" />
                                <div className="flex text-sm text-slate-600">
                                    <label className="relative cursor-pointer bg-transparent rounded-md font-bold text-indigo-600 hover:text-indigo-500 focus-within:outline-none">
                                        <span>Subir archivo</span>
                                        <input name="documento" required type="file" accept="application/pdf,image/*" className="sr-only" />
                                    </label>
                                    <p className="pl-1">o arrastrar y soltar</p>
                                </div>
                                <p className="text-xs text-slate-400">PDF, PNG, JPG hasta 10MB</p>
                            </div>
                        </div>
                    </div>

                    {/* Footer con Botones */}
                    <div className="pt-4 flex gap-3">
                        <button 
                            type="button" 
                            onClick={onClose} 
                            className="flex-1 py-3 bg-slate-200 text-slate-600 font-bold text-xs uppercase tracking-widest hover:bg-slate-300 rounded-xl transition-all"
                        >
                            Cancelar
                        </button>
                        <button 
                            type="submit" 
                            className="flex-1 py-3 bg-indigo-600 text-white font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all active:scale-[0.98]"
                        >
                            Guardar Guardia
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}