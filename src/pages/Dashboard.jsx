import { useState, useMemo } from 'react';
import { useEvents } from '../hooks/useEvents';
import { CATEGORIES, CATEGORIES_COLORS } from '../constants/data';
import { Calculator, TrendingUp, Users, PiggyBank, Coins, Wallet } from 'lucide-react';

export default function Dashboard() {
  const { events } = useEvents();
  const [anticipatedAttendees, setAnticipatedAttendees] = useState(100);

  // Stats calculation
  const stats = useMemo(() => {
    if (events.length === 0) return { 
      totalEvents: 0, 
      avgCostPerPerson: 0, 
      totalCost: 0, 
      totalRevenue: 0, 
      totalProfit: 0,
      totalAttendees: 0 
    };
    
    let totalCost = 0;
    let totalRevenue = 0;
    let totalAtt = 0;
    
    events.forEach(ev => {
      totalCost += ev.suppliesCost;
      totalRevenue += (ev.foodRevenue || 0) + (ev.barRevenue || 0);
      totalAtt += ev.attendees;
    });

    return {
      totalEvents: events.length,
      totalCost,
      totalRevenue,
      totalProfit: totalRevenue - totalCost,
      totalAttendees: totalAtt,
      avgCostPerPerson: totalAtt > 0 ? (totalCost / totalAtt) : 0
    };
  }, [events]);

  const projectedBudget = stats.avgCostPerPerson * anticipatedAttendees;

  // Distribution ratios (estimated)
  const distribution = [
    { cat: CATEGORIES.COMIDAS, ratio: 0.40 },
    { cat: CATEGORIES.BARRA, ratio: 0.30 },
    { cat: CATEGORIES.CASAL, ratio: 0.20 },
    { cat: CATEGORIES.LIMPIEZA, ratio: 0.10 },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header>
        <h2 className="text-3xl font-bold tracking-tight text-slate-800 mb-1 flex items-center gap-2">
          <TrendingUp className="text-amber-500" /> Dashboard BarraCid
        </h2>
        <p className="text-slate-500">Análisis detallado de rentabilidad y previsiones inteligentes.</p>
      </header>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card p-6 border-t-4 border-t-amber-500">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">Coste / Asistente</p>
          <div className="flex items-end justify-between">
            <h3 className="text-2xl font-black text-slate-800">€{stats.avgCostPerPerson.toFixed(2)}</h3>
            <PiggyBank size={24} className="text-amber-500 mb-1" />
          </div>
        </div>

        <div className="glass-card p-6 border-t-4 border-t-blue-500">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">Ingresos Totales</p>
          <div className="flex items-end justify-between">
            <h3 className="text-2xl font-black text-slate-800">€{stats.totalRevenue.toFixed(2)}</h3>
            <Coins size={24} className="text-blue-500 mb-1" />
          </div>
        </div>

        <div className="glass-card p-6 border-t-4 border-t-emerald-500">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">Rentabilidad Neta</p>
          <div className="flex items-end justify-between">
            <h3 className={`text-2xl font-black ${stats.totalProfit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
              €{stats.totalProfit.toFixed(2)}
            </h3>
            <Wallet size={24} className="text-emerald-500 mb-1" />
          </div>
        </div>

        <div className="glass-card p-6 border-t-4 border-t-slate-800">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">Asistentes Totales</p>
          <div className="flex items-end justify-between">
            <h3 className="text-2xl font-black text-slate-800">{stats.totalAttendees}</h3>
            <Users size={24} className="text-slate-800 mb-1" />
          </div>
        </div>
      </div>

      {/* Simulator */}
      <div className="glass-panel p-6 md:p-8 rounded-3xl relative overflow-hidden shadow-2xl border border-white/60 bg-gradient-to-br from-white/80 to-slate-50/50">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2.5 bg-slate-900 rounded-xl text-white shadow-lg shadow-slate-900/20">
            <Calculator size={20} />
          </div>
          <h3 className="text-2xl font-bold text-slate-800">Simulador de Futuros Eventos</h3>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              <label className="block text-slate-800 font-bold mb-4 text-lg">Asistentes Previstos</label>
              <div className="relative">
                <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={24} />
                <input
                  type="number"
                  min="1"
                  value={anticipatedAttendees}
                  onChange={(e) => setAnticipatedAttendees(e.target.value)}
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl pl-14 pr-6 py-4 text-3xl font-black text-slate-800 outline-none focus:border-amber-500 focus:bg-white transition-all shadow-inner"
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <TrendingUp size={120} />
            </div>
            
            <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mb-2">Presupuesto Estimado de Gasto</p>
            <div className="text-5xl font-black mb-8">€{projectedBudget.toFixed(2)}</div>

            <div className="space-y-3">
              {distribution.map((item, index) => {
                const catBudget = projectedBudget * item.ratio;
                const colors = {
                  'COMIDAS': 'bg-amber-500',
                  'BARRA': 'bg-cyan-500',
                  'CASAL': 'bg-emerald-500',
                  'LIMPIEZA': 'bg-pink-500'
                };
                return (
                  <div key={index} className="flex justify-between items-center bg-white/5 p-3 rounded-xl hover:bg-white/10 transition-colors border border-white/5">
                    <div className="flex items-center gap-2">
                       <span className={`w-2 h-2 rounded-full ${colors[item.cat] || 'bg-slate-400'}`}></span>
                       <span className="font-bold text-sm text-slate-300">{item.cat}</span>
                    </div>
                    <span className="font-mono font-bold text-white">€{catBudget.toFixed(2)}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
