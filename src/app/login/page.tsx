'use client'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      alert(error.message)
      setLoading(false)
    } else {
      // Si el login es exitoso, Supabase guarda la cookie automáticamente
      // y el Middleware ahora sí nos dejará pasar
      router.push('/dashboard')
      router.refresh() // Forzar refresco para que el middleware se entere
    }
  }

  return (
    <div className="flex h-screen items-center justify-center bg-slate-100">
      <form onSubmit={handleLogin} className="bg-white p-8 rounded-xl shadow-lg text-center max-w-sm w-full">
        <h1 className="text-2xl font-bold text-slate-800 mb-2">VIGIA PRO</h1>
        <p className="text-slate-500 mb-6 text-sm">Ingresa tus credenciales de Gerente</p>
        
        <input 
          type="email" 
          placeholder="Correo electrónico" 
          className="w-full p-2 mb-4 border rounded-lg outline-none focus:ring-2 focus:ring-slate-400"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input 
          type="password" 
          placeholder="Contraseña" 
          className="w-full p-2 mb-6 border rounded-lg outline-none focus:ring-2 focus:ring-slate-400"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button 
          type="submit"
          disabled={loading}
          className="w-full bg-slate-900 text-white py-2 rounded-lg hover:bg-slate-800 transition disabled:opacity-50"
        >
          {loading ? 'Cargando...' : 'Iniciar Sesión'}
        </button>
      </form>
    </div>
  )
}