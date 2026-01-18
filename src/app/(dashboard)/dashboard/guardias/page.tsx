import { createClient } from '@/utils/supabase/server';
import ListaGuardiasContent from '@/components/ListaGuardiasContent';
import { Users, Info } from 'lucide-react';

export default async function GuardiasPage() {
  const supabase = await createClient();

  const { data: guardias, error } = await supabase
    .from('guardias')
    .select(`
      id,
      nombre_completo,
      cedula,
      puesto_asignado,
      estado_activo
    `)
    .order('nombre_completo', { ascending: true });

  if (error) {
    return (
      <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-100 rounded-xl text-red-600">
        <Info size={18} />
        <p className="text-sm font-medium">Error al conectar con la base de datos de personal.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Encabezado de Sección */}
      

      {/* El componente de cliente maneja la búsqueda, filtros y el listado profesional */}
      <ListaGuardiasContent initialGuardias={guardias || []} />
    </div>
  );
}