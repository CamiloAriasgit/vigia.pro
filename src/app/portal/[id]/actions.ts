'use server'
import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function subirDocumentoGuardia(formData: FormData, guardiaId: string, tipoId: string) {
  const supabase = await createClient()
  const archivo = formData.get('archivo') as File
  
  if (!archivo) throw new Error('No se seleccionó ningún archivo')

  // 1. Obtener la configuración del tipo de documento (para la periodicidad)
  const { data: tipoDoc } = await supabase
    .from('tipos_documentos')
    .select('duracion_meses')
    .eq('id', tipoId)
    .single()

  // 2. Subir el archivo al Storage
  const fileExt = archivo.name.split('.').pop()
  const fileName = `${guardiaId}/${tipoId}_${Date.now()}.${fileExt}`
  const { data: uploadData, error: uploadError } = await supabase.storage
    .from('documentos')
    .upload(fileName, archivo)

  if (uploadError) throw new Error('Error al subir el archivo al servidor')

  // 3. Calcular fecha de vencimiento
  const fechaEmision = new Date()
  const fechaVencimiento = new Date()
  fechaVencimiento.setMonth(fechaVencimiento.getMonth() + (tipoDoc?.duracion_meses || 12))

  // 4. Registrar en la base de datos
  const { error: dbError } = await supabase
    .from('documentos_guardia')
    .insert([{
      guardia_id: guardiaId,
      tipo_id: tipoId,
      url_storage: uploadData.path,
      fecha_emision: fechaEmision.toISOString(),
      fecha_vencimiento: fechaVencimiento.toISOString(),
      estado_validacion: 'pendiente' // Queda listo para que el admin lo apruebe
    }])

  if (dbError) throw new Error('Error al registrar el documento en la base de datos')

  revalidatePath(`/portal/${guardiaId}`)
}