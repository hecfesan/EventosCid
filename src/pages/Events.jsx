import { useState } from 'react';
import { useEvents } from '../hooks/useEvents';
import { useInventory } from '../hooks/useInventory';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { CalendarPlus, Users, Banknote, Plus, Trash2, Soup, Coins, TrendingUp } from 'lucide-react';

export default function Events() {
  const { events, addEvent } = useEvents();
  const { products, consumeStock } = useInventory();
  const [showModal, setShowModal] = useState(false);
  
  // Form state
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [attendees, setAttendees] = useState('');
  const [foodRevenue, setFoodRevenue] = useState('');
  const [barRevenue, setBarRevenue] = useState('');
  
  // Consumed Items State (from Inventory)
  const [consumedItems, setConsumedItems] = useState([]);
  
  // Extra Meals State (Manual cost ingredients)
  const [extraMeals, setExtraMeals] = useState([]);

  const handleAddItem = () => {
    setConsumedItems([...consumedItems, { id: '', quantity: 1, _tmpId: Date.now() }]);
  };

  const handleRemoveItem = (tmpId) => {
    setConsumedItems(consumedItems.filter(item => item._tmpId !== tmpId));
  };

  const handleItemChange = (tmpId, field, value) => {
    setConsumedItems(consumedItems.map(item => {
      if (item._tmpId === tmpId) {
        return { ...item, [field]: value };
      }
      return item;
    }));
  };

  const handleAddMeal = () => {
    setExtraMeals([...extraMeals, { name: '', cost: '', _tmpId: Date.now() }]);
  };

  const handleRemoveMeal = (tmpId) => {
    setExtraMeals(extraMeals.filter(meal => meal._tmpId !== tmpId));
  };

  const handleMealChange = (tmpId, field, value) => {
    setExtraMeals(extraMeals.map(meal => {
      if (meal._tmpId === tmpId) {
        return { ...meal, [field]: value };
      }
      return meal;
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !date || !attendees) return;

    // Filter valid inventory items
    const validItems = consumedItems.filter(item => item.id && item.quantity > 0);
    
    // Filter valid extra meals
    const validMeals = extraMeals.filter(meal => meal.name && meal.cost);
    
    // Calculate inventory cost
    let inventoryCost = 0;
    const itemsToConsume = [];

    validItems.forEach(item => {
      const product = products.find(p => p.id === item.id);
      if (product) {
        inventoryCost += (product.price * item.quantity);
        itemsToConsume.push({ id: product.id, quantity: parseInt(item.quantity, 10) });
      }
    });

    // Calculate manual meals cost
    let mealsCost = 0;
    validMeals.forEach(meal => {
      mealsCost += parseFloat(meal.cost);
    });

    const totalCost = inventoryCost + mealsCost;

    if (itemsToConsume.length > 0) {
      consumeStock(itemsToConsume);
    }
    
    addEvent(
      name, 
      date, 
      attendees, 
      totalCost, 
      itemsToConsume, 
      validMeals.map(m => ({ name: m.name, cost: parseFloat(m.cost) })), 
      foodRevenue || 0, 
      barRevenue || 0
    );
    
    setShowModal(false);
    setName('');
    setDate('');
    setAttendees('');
    setFoodRevenue('');
    setBarRevenue('');
    setConsumedItems([]);
    setExtraMeals([]);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-800">Cierre de Eventos</h2>
          <p className="text-slate-500 mt-1">Control de consumos, platos elaborados y recaudación de caja.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2 shadow-lg shadow-slate-900/20 hover:scale-105"
        >
          <CalendarPlus size={18} /> Registrar Evento
        </button>
      </header>

      {/* Events List */}
      <div className="glass-panel rounded-3xl overflow-hidden border border-white/60">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100/50 border-b border-slate-200">
                <th className="p-4 font-semibold text-slate-600 text-sm">Fecha</th>
                <th className="p-4 font-semibold text-slate-600 text-sm">Evento</th>
                <th className="p-4 font-semibold text-slate-600 text-sm">Gastos</th>
                <th className="p-4 font-semibold text-slate-600 text-sm">Ingresos</th>
                <th className="p-4 font-semibold text-slate-600 text-sm">Beneficio</th>
              </tr>
            </thead>
            <tbody>
              {events.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-500">
                    No hay eventos registrados.
                  </td>
                </tr>
              ) : (
                events.map(ev => {
                  const totalRevenue = (ev.foodRevenue || 0) + (ev.barRevenue || 0);
                  const netProfit = totalRevenue - ev.suppliesCost;
                  return (
                    <tr key={ev.id} className="border-b border-slate-100 hover:bg-white/40 transition-colors">
                      <td className="p-4 text-sm font-medium text-slate-700 whitespace-nowrap">
                        {format(new Date(ev.date), "d MMM", { locale: es })}
                      </td>
                      <td className="p-4">
                        <div className="font-bold text-slate-800">{ev.name}</div>
                        <div className="text-xs text-slate-400 flex items-center gap-1">
                          <Users size={10} /> {ev.attendees} asistentes
                        </div>
                      </td>
                      <td className="p-4 text-sm font-mono text-red-600 font-bold">
                        -€{ev.suppliesCost.toFixed(2)}
                      </td>
                      <td className="p-4 text-sm font-mono text-emerald-600 font-bold">
                        +€{totalRevenue.toFixed(2)}
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-black ${
                          netProfit >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {netProfit >= 0 ? '+' : ''}€{netProfit.toFixed(2)}
                        </span>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Add Event */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in overflow-y-auto">
          <div className="glass-panel w-full max-w-2xl rounded-3xl p-6 md:p-8 shadow-2xl my-8">
            <header className="mb-6">
              <h3 className="text-2xl font-bold text-slate-800">Cierre de Evento</h3>
              <p className="text-slate-500 text-sm mt-1">Completa los datos de consumo y caja para el análisis de rentabilidad.</p>
            </header>
            
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div className="md:col-span-3">
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Nombre del evento</label>
                  <input required type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:border-amber-500 transition-all font-medium" placeholder="Ej: Comida Fallera" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Fecha</label>
                  <input required type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 outline-none font-medium" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Asistentes</label>
                  <input required type="number" min="1" value={attendees} onChange={e => setAttendees(e.target.value)} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 outline-none font-mono" placeholder="100" />
                </div>
              </div>

              {/* Meals Prepared Section */}
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                  <h4 className="font-black text-slate-800 flex items-center gap-2"><Soup size={20} className="text-amber-500"/> Comidas Realizadas</h4>
                  <button type="button" onClick={handleAddMeal} className="text-xs font-bold text-amber-600 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1">
                    <Plus size={14} /> Añadir Plato
                  </button>
                </div>
                {extraMeals.length === 0 ? (
                  <p className="text-xs text-slate-400 italic text-center py-2">No se han añadido platos manuales.</p>
                ) : (
                  <div className="space-y-3">
                    {extraMeals.map(meal => (
                      <div key={meal._tmpId} className="flex gap-2 items-center">
                        <input required type="text" placeholder="Nombre del plato (ej: Paella)" value={meal.name} onChange={e => handleMealChange(meal._tmpId, 'name', e.target.value)} className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none text-sm" />
                        <div className="relative w-32">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">€</span>
                          <input required type="number" step="0.01" placeholder="Coste" value={meal.cost} onChange={e => handleMealChange(meal._tmpId, 'cost', e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-6 pr-3 py-2 outline-none text-sm font-mono" />
                        </div>
                        <button type="button" onClick={() => handleRemoveMeal(meal._tmpId)} className="p-2 text-slate-300 hover:text-red-500"><Trash2 size={16}/></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Inventory Section */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <div className="flex justify-between items-center">
                  <h4 className="font-black text-slate-800 flex items-center gap-2"><Plus size={20} className="text-blue-500"/> Consumo de Stock</h4>
                  <button type="button" onClick={handleAddItem} className="text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg">Añadir Producto</button>
                </div>
                <div className="space-y-3">
                  {consumedItems.map(item => (
                    <div key={item._tmpId} className="flex gap-2 items-center">
                      <select required value={item.id} onChange={e => handleItemChange(item._tmpId, 'id', e.target.value)} className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none text-sm cursor-pointer">
                        <option value="">Selecciona...</option>
                        {products.map(p => <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>)}
                      </select>
                      <input required type="number" min="1" placeholder="Cant" value={item.quantity} onChange={e => handleItemChange(item._tmpId, 'quantity', e.target.value)} className="w-20 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none text-sm font-mono" />
                      <button type="button" onClick={() => handleRemoveItem(item._tmpId)} className="p-2 text-slate-300 hover:text-red-500"><Trash2 size={16}/></button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Revenue Section */}
              <div className="space-y-4 pt-6 border-t border-slate-100">
                <h4 className="font-black text-slate-800 flex items-center gap-2"><Coins size={20} className="text-emerald-500"/> Recaudación (Caja)</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-emerald-50/50 p-6 rounded-2xl border border-emerald-100">
                  <div>
                    <label className="block text-xs font-bold text-emerald-700 mb-2 uppercase">Total Comida (€)</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 font-black text-xl">€</span>
                      <input required type="number" step="0.01" value={foodRevenue} onChange={e => setFoodRevenue(e.target.value)} className="w-full bg-white border-2 border-emerald-100 rounded-2xl pl-10 pr-6 py-3 text-2xl font-black text-slate-800 outline-none focus:border-emerald-500 transition-all font-mono" placeholder="0.00" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-emerald-700 mb-2 uppercase">Total Barra (€)</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 font-black text-xl">€</span>
                      <input required type="number" step="0.01" value={barRevenue} onChange={e => setBarRevenue(e.target.value)} className="w-full bg-white border-2 border-emerald-100 rounded-2xl pl-10 pr-6 py-3 text-2xl font-black text-slate-800 outline-none focus:border-emerald-500 transition-all font-mono" placeholder="0.00" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-4 px-4 bg-slate-100 text-slate-700 rounded-2xl font-bold hover:bg-slate-200 transition-all">Descartar</button>
                <button type="submit" className="flex-[2] py-4 px-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 active:scale-95">Finalizar Cierre</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
