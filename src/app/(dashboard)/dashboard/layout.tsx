'use client'
import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Users, 
  AlertCircle, 
  Menu, 
  X, 
  Shield, 
  LogOut,
  Building2,
  Settings
} from 'lucide-react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Mapeo de títulos dinámicos
  const pageTitles: Record<string, { title: string; subtitle: string }> = {
    '/dashboard': { 
      title: 'Panel de Control', 
      subtitle: 'Cumplimiento operativo' 
    },
    '/dashboard/guardias': { 
      title: 'Gestión de Personal', 
      subtitle: 'Listado de guardias' 
    },
    '/dashboard/alertas': { 
      title: 'Alertas Críticas', 
      subtitle: 'Documentos por vencer' 
    },
    '/dashboard/configuracion': { 
      title: 'Configuración', 
      subtitle: 'Configura la matriz de requisitos ' 
    }

  };

  const currentPathData = pageTitles[pathname] || { title: 'Vigia Pro', subtitle: 'Sistema' };

  const menuItems = [
    { name: 'Panel', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Personal', href: '/dashboard/guardias', icon: Users },
    { name: 'Alertas Críticas', href: '/dashboard/alertas', icon: AlertCircle },
    { name: 'Configuración', href: '/dashboard/configuracion', icon: Settings },
  ];

  const NavContent = () => (
    <>
      <div className="p-6 mb-2">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-600 uppercase leading-none">Vigia Pro</h1>
            <p className="text-[9px] uppercase tracking-[0.2em] text-indigo-400 font-medium mt-1">Compliance System</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 px-4 space-y-1 pt-2">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                isActive 
                  ? 'bg-indigo-600/10 text-indigo-400' 
                  : 'text-slate-400 hover:bg-slate-300/50 hover:text-slate-400'
              }`}
            >
              <Icon size={18} className={isActive ? 'text-indigo-400' : 'group-hover:text-slate-400'} />
              <span className="text-sm font-medium">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 mt-auto">
        <div className="bg-slate-200 rounded-xl p-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-slate-300 flex items-center justify-center">
            <Building2 className="w-4 h-4 text-slate-500" />
          </div>
          <div className="overflow-hidden">
            <p className="text-[11px] font-bold text-slate-500 truncate italic">Atlas Seguridad S.A.</p>
            <p className="text-[9px] text-slate-500 truncate uppercase tracking-tighter">Licencia Corporativa</p>
          </div>
        </div>
        <button className="flex items-center justify-center gap-2 mt-4 px-4 py-2 text-[13px] text-slate-500 hover:text-red-400 transition-colors w-full group font-bold uppercase tracking-widest">
          <LogOut size={14} />
          <span>Finalizar Sesión</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-slate-200 overflow-hidden">
      {/* SIDEBAR DESKTOP */}
      <aside className="hidden lg:flex w-64 bg-white text-white flex-col border-r">
        <NavContent />
      </aside>

      {/* MOBILE HEADER DINÁMICO */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-slate-50 border-b border-slate-200 flex items-center justify-between px-5 z-50">
        <div className="flex flex-col justify-center animate-in slide-in-from-top-2 duration-300">
          <h2 className="text-[13px] font-bold text-slate-800 leading-tight tracking-tight uppercase">
            {currentPathData.title}
          </h2>
          <p className="text-[10px] text-slate-400 font-medium italic opacity-80 leading-none mt-0.5">
            {currentPathData.subtitle}
          </p>
        </div>
        
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 transition-all rounded-lg bg-slate-200 text-slate-400"
        >
          {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* MOBILE MENU OVERLAY */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 bg-slate-50 z-40 flex flex-col pt-16 animate-in fade-in duration-200">
          <NavContent />
        </div>
      )}

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 overflow-y-auto relative pt-16 lg:pt-0">
        {/* HEADER DESKTOP DINÁMICO */}
        <header className="hidden lg:block bg-white border-b border-slate-200 px-0 pt-6">
          <div className="max-w-7xl mx-auto pb-6 ml-10">
            <h2 className="text-2xl font-semibold text-slate-800 tracking-tight">
              {currentPathData.title}
            </h2>
            <p className="text-sm text-slate-500 font-medium">
              {currentPathData.subtitle}
            </p>
          </div>
          <div className='bg-slate-200 flex w-full h-4 rounded-tl-2xl'></div>
        </header>

        <div className="p-4 md:p-8 lg:px-10 lg:py-5 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}