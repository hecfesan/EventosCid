import { Outlet, NavLink } from 'react-router-dom';
import { LayoutDashboard, PackageSearch, CalendarCheck } from 'lucide-react';

export default function Layout() {
  const navItems = [
    { to: '/', icon: <LayoutDashboard size={20} />, label: 'Dashboard & Simulador' },
    { to: '/compras', icon: <PackageSearch size={20} />, label: 'Inventario & Compras' },
    { to: '/eventos', icon: <CalendarCheck size={20} />, label: 'Eventos' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row relative overflow-hidden">
      {/* Background decoration elements for "premium" feel */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-amber-200/20 rounded-full blur-3xl -z-10 -translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-cyan-200/20 rounded-full blur-3xl -z-10 translate-x-1/3 translate-y-1/3"></div>

      {/* Sidebar / Bottom Nav */}
      <nav className="glass-panel sticky md:h-screen md:w-72 bottom-0 md:top-0 w-full z-10 border-t md:border-r md:border-t-0 border-white flex flex-col justify-between">
        <div className="p-4 md:p-6 pb-2 md:pb-6">
          <div className="hidden md:block mb-8">
            <h1 className="text-2xl font-black text-slate-800 tracking-tight">Barra<span className="text-amber-500">Cid</span></h1>
            <p className="text-xs text-slate-500 mt-1 font-medium">Event Cost Analytics</p>
          </div>
          
          <ul className="flex flex-row md:flex-col gap-2 justify-around md:justify-start">
            {navItems.map((item) => (
              <li key={item.to} className="w-full">
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center justify-center md:justify-start gap-3 p-3 rounded-xl transition-all font-medium ${
                      isActive
                        ? 'bg-slate-800 text-white shadow-md shadow-slate-800/10 scale-105 md:scale-100'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`
                  }
                >
                  {item.icon}
                  <span className="hidden md:inline">{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto w-full p-4 md:p-8 pb-24 md:pb-8">
        <Outlet />
      </main>
    </div>
  );
}
