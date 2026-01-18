import { createClient } from '@/utils/supabase/server';
import Link from 'next/link';
import {
    AlertCircle,
    Calendar,
    CheckCircle,
    ChevronRight,
    Clock,
    Shield
} from 'lucide-react';

function MetricCard({ label, count, type }: { label: string, count: number | string, type: 'danger' | 'warning' | 'success' | 'info' }) {
    const styles = {
        danger: {
            bg: 'bg-red-50',
            text: 'text-red-500',
            icon: AlertCircle
        },
        warning: {
            bg: 'bg-amber-50',
            text: 'text-amber-500',
            icon: Clock
        },
        success: {
            bg: 'bg-blue-50',
            text: 'text-blue-500',
            icon: CheckCircle
        },
        info: {
            bg: 'bg-indigo-50',
            text: 'text-indigo-500',
            icon: Shield
        }
    };

    const s = styles[type];
    const Icon = s.icon;

    return (
        <div className={`p-3 md:p-6 rounded-xl flex flex-row items-center text-center justify-between group md:text-left transition-all hover:shadow-2xl bg-white`}>
            <div>
                <div className={`${s.bg} flex h-8 w-8 items-center justify-center mb-3 rounded-lg transition-all group-hover:shadow-lg`}>
                    <Icon className={`${s.text} w-4 h-4 md:w-5 md:h-5 opacity-80`} />
                </div>
                <p className="text-[10px] md:text-xs font-semibold text-slate-500 uppercase tracking-tight md:tracking-wider mb-0.5">
                    {label}
                </p>
            </div>
            <div>
                <h3 className={`text-2xl md:text-3xl font-semibold text-slate-700`}>
                    {count}
                </h3>
            </div>
        </div>
    );
}

export default async function DashboardPage() {
    const supabase = await createClient();
    const en30Dias = new Date(new Date().setDate(new Date().getDate() + 30)).toISOString();

    const { data: todasLasAlertas } = await supabase.from('documentos_guardia').select('fecha_vencimiento');
    const { count: totalGuardias } = await supabase.from('guardias').select('*', { count: 'exact', head: true });

    const vencidos = todasLasAlertas?.filter(d => new Date(d.fecha_vencimiento) < new Date()).length || 0;
    const porVencer = todasLasAlertas?.filter(d => {
        const f = new Date(d.fecha_vencimiento);
        return f >= new Date() && f <= new Date(en30Dias);
    }).length || 0;

    const alDia = (totalGuardias || 0) - vencidos - porVencer;
    
    const totalDocumentos = todasLasAlertas?.length || 0;
    const cumplimiento = totalDocumentos > 0 
        ? Math.round(((totalDocumentos - vencidos) / totalDocumentos) * 100) 
        : 0;

    const { data: ultimasAlertas } = await supabase
        .from('documentos_guardia')
        .select(`
            id,
            fecha_vencimiento,
            guardias (id, nombre_completo, puesto_asignado),
            tipos_documentos (nombre)
        `)
        .lte('fecha_vencimiento', en30Dias)
        .order('fecha_vencimiento', { ascending: true })
        .limit(5);

    return (
        <div className="space-y-6 md:space-y-10">
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-6">
                <MetricCard label="Vencidos" count={vencidos} type="danger" />
                <MetricCard label="Pendientes" count={porVencer} type="warning" />
                <MetricCard label="Al día" count={alDia > 0 ? alDia : 0} type="success" />
                <MetricCard label="Cumplimiento" count={`${cumplimiento}%`} type="info" />
            </div>

            <div className="bg-white rounded-xl overflow-hidden">
                <div className="p-4 md:p-6 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="text-sm md:text-base font-semibold text-slate-700">Alertas de Documentación</h3>
                    <Link href="/dashboard/alertas" className="text-xs font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1 transition-colors">
                        Ver todas <ChevronRight className="w-3 h-3" />
                    </Link>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <tbody className="divide-y divide-slate-50">
                            {ultimasAlertas?.map((alerta: any) => {
                                const esVencido = new Date(alerta.fecha_vencimiento) < new Date();
                                return (
                                    <tr key={alerta.id} className="hover:bg-slate-100 transition-colors cursor-pointer group">
                                        <td className="p-0">
                                            <Link href={`/dashboard/guardias/${alerta.guardias.id}`} className="block p-4 md:p-6">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-medium ${esVencido ? 'bg-red-50 text-red-600' : 'bg-slate-100 text-slate-600'}`}>
                                                            {alerta.guardias.nombre_completo[0]}
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-medium text-slate-900">{alerta.guardias.nombre_completo}</p>
                                                            <p className="text-[11px] text-slate-500">{alerta.guardias.puesto_asignado}</p>
                                                            {/* Detalles visibles solo en móvil */}
                                                            <div className="md:hidden mt-1 flex flex-col gap-0.5">
                                                                <p className="text-[10px] font-medium text-slate-600">{alerta.tipos_documentos.nombre}</p>
                                                                <p className="text-[9px] text-slate-400 uppercase">Exp: {new Date(alerta.fecha_vencimiento).toLocaleDateString()}</p>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-4">
                                                        {/* Celda de documento visible solo en desktop */}
                                                        <div className="hidden md:block">
                                                            <p className="text-xs font-medium text-slate-700">{alerta.tipos_documentos.nombre}</p>
                                                            <div className='flex items-center gap-1'>
                                                                <Calendar className="w-3 h-3 text-slate-400" />
                                                                <p className="text-[10px] text-slate-400">Expira: {new Date(alerta.fecha_vencimiento).toLocaleDateString()}</p>
                                                            </div>
                                                        </div>

                                                        <div className="text-right flex items-center gap-3">
                                                            <span className={`inline-block px-2 py-1 rounded-md text-[9px] font-semibold uppercase tracking-wider ${esVencido ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'}`}>
                                                                {esVencido ? 'Vencido' : 'Pendiente'}
                                                            </span>
                                                            <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                                                        </div>
                                                    </div>
                                                </div>
                                            </Link>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    {(!ultimasAlertas || ultimasAlertas.length === 0) && (
                        <div className="p-12 text-center">
                            <p className="text-xs font-medium text-slate-400 uppercase tracking-widest">Sin alertas críticas</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}