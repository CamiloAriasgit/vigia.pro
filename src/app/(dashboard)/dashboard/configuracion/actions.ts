'use server'
import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function crearTipoDocumento(formData: FormData) {
  const supabase = await createClient()
  
  const nombre = formData.get('nombre') as string
  const meses = parseInt(formData.get('duracion_meses') as string)
  const es_obligatorio = formData.get('es_obligatorio') === 'on'

  const { error } = await supabase
    .from('tipos_documentos')
    .insert([{ 
      nombre, 
      duracion_meses: meses, 
      es_obligatorio 
    }])

  if (error) throw new Error(error.message)

  revalidatePath('/dashboard/configuracion')
}