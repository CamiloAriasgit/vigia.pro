'use server'
import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function registrarGuardia(formData: FormData) {
  const supabase = await createClient()

  // 1. Sesión
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("No autorizado")

  // 2. Obtener Empresa con Fallback
  // Si no encuentra empresa, buscamos la primera que exista para que el registro no falle
  let { data: empresa } = await supabase.from('empresas').select('id').limit(1).single()
  
  // Si sigue siendo null (base de datos vacía de empresas), 
  // lanzamos un error más claro que el de SQL
  if (!empresa) {
    throw new Error("No se encontró una empresa configurada en la base de datos.")
  }

  const nombre = formData.get('nombre') as string
  const cedula = formData.get('cedula') as string
  const puesto = formData.get('puesto') as string // <--- Capturamos el puesto
  const archivo = formData.get('documento') as File

  // 3. Crear el guardia
  const { data: nuevoGuardia, error: gError } = await supabase
    .from('guardias')
    .insert([{ 
        nombre_completo: nombre, 
        cedula: cedula, 
        empresa_id: empresa.id, // Ahora estamos seguros de que existe
        puesto_asignado: puesto || 'Sin asignar'
    }])
    .select()
    .single()

  if (gError) {
    console.error("Error SQL al crear guardia:", gError)
    throw new Error(`Error al crear el guardia: ${gError.message}`)
  }

  // 4. Subir documento y asociarlo
  if (archivo && archivo.size > 0) {
    // IMPORTANTE: Asegúrate de que el bucket 'documentos' sea público o tenga políticas de subida
    const fileName = `${cedula}_${Date.now()}.pdf`
    const { data: uploadData, error: uError } = await supabase.storage
      .from('documentos')
      .upload(fileName, archivo)

    if (uError) {
        console.error("Error subiendo archivo:", uError)
    } else if (uploadData) {
      // Buscamos el ID del tipo de documento 'Curso'
      const { data: tipoDoc } = await supabase
        .from('tipos_documentos')
        .select('id')
        .ilike('nombre', '%Curso%')
        .limit(1)
        .single()
      
      if (tipoDoc) {
          await supabase.from('documentos_guardia').insert([{
            guardia_id: nuevoGuardia.id,
            tipo_id: tipoDoc.id,
            url_storage: fileName,
            fecha_emision: new Date().toISOString(),
            // Cálculo automático: 1 año de vigencia
            fecha_vencimiento: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString(),
            estado_validacion: 'pendiente'
          }])
      }
    }
  }

  // Limpiamos caché para ver los cambios instantáneamente
  revalidatePath('/dashboard/guardias')
  revalidatePath('/dashboard')
}