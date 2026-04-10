import { useState } from 'react';
import { useInventory } from '../hooks/useInventory';
import { CATEGORIES, CATEGORIES_COLORS, CATEGORIES_TEXT_COLORS } from '../constants/data';
import { Plus, Search, PackagePlus } from 'lucide-react';
import clsx from 'clsx';

export default function Inventory() {
  const { products, addPurchase, addProduct } = useInventory();
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  
  // Modal states
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [purchaseQty, setPurchaseQty] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('');

  const [showAddModal, setShowAddModal] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdCat, setNewProdCat] = useState(CATEGORIES.COMIDAS);

  const filteredProducts = products.filter(p => {
    if (filter !== 'ALL' && p.category !== filter) return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handlePurchase = (e) => {
    e.preventDefault();
    if (!selectedProduct || !purchaseQty || !purchasePrice) return;
    addPurchase(selectedProduct.id, parseInt(purchaseQty, 10), parseFloat(purchasePrice));
    setShowPurchaseModal(false);
    setPurchaseQty('');
    setPurchasePrice('');
    setSelectedProduct(null);
  };

  const handleCreateProduct = (e) => {
    e.preventDefault();
    if (!newProdName || !newProdCat) return;
    addProduct(newProdName, newProdCat);
    setShowAddModal(false);
    setNewProdName('');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-800">Inventario y Compras</h2>
          <p className="text-slate-500 mt-1">Gestiona el stock actual y registra nuevas compras.</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2"
        >
          <Plus size={16} /> Nuevo Producto
        </button>
      </header>

      {/* Filters */}
      <div className="glass-card p-4 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Buscar productos..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-slate-400 focus:ring-4 focus:ring-slate-100 transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex overflow-x-auto pb-2 md:pb-0 gap-2 shrink-0 hide-scrollbar">
          <button
            onClick={() => setFilter('ALL')}
            className={clsx("px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all", filter === 'ALL' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200')}
          >
            Todo
          </button>
          {Object.entries(CATEGORIES).map(([key, val]) => (
            <button
              key={key}
              onClick={() => setFilter(val)}
              className={clsx("px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all flex items-center gap-2", filter === val ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200')}
            >
              <span className={clsx("w-2 h-2 rounded-full", CATEGORIES_COLORS[val])}></span>
              {val}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredProducts.map(product => (
          <div key={product.id} className="glass-card p-5 flex flex-col justify-between group">
            <div>
              <div className="flex justify-between items-start mb-3">
                <span className={clsx("text-xs font-bold px-2 py-1 rounded-md", CATEGORIES_TEXT_COLORS[product.category], CATEGORIES_COLORS[product.category]?.replace('bg-', 'bg-').replace('500', '100'))}>
                  {product.category}
                </span>
                <span className="font-mono bg-slate-100 text-slate-600 px-2 py-1 rounded-md text-xs font-semibold">Stock: {product.stock}</span>
              </div>
              <h3 className="font-bold text-slate-800 text-lg leading-tight mb-1">{product.name}</h3>
              <p className="text-slate-500 text-sm">Último coste: {product.price > 0 ? `€${product.price.toFixed(2)}` : '-'}</p>
            </div>
            
            <button
              onClick={() => { setSelectedProduct(product); setShowPurchaseModal(true); }}
              className="mt-6 w-full py-2.5 rounded-xl font-medium text-sm border-2 border-slate-100 text-slate-700 group-hover:border-slate-800 group-hover:bg-slate-800 group-hover:text-white transition-all flex justify-center items-center gap-2"
            >
              <PackagePlus size={16} /> Agregar Compra
            </button>
          </div>
        ))}
      </div>

      {/* Modals */}
      {showPurchaseModal && selectedProduct && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="glass-panel w-full max-w-md rounded-3xl p-6 md:p-8 animate-in zoom-in-95">
            <h3 className="text-2xl font-bold mb-1">Registrar Compra</h3>
            <p className="text-slate-500 text-sm mb-6">Añadiendo stock para <span className="font-bold text-slate-700">{selectedProduct.name}</span></p>
            
            <form onSubmit={handlePurchase} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Cantidad Comprada</label>
                <input required type="number" min="1" step="1" value={purchaseQty} onChange={e => setPurchaseQty(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-slate-400 focus:ring-4 focus:ring-slate-100 transition-all font-mono" placeholder="Ej: 50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Precio Total Pagado (€)</label>
                <input required type="number" min="0" step="0.01" value={purchasePrice} onChange={e => setPurchasePrice(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-slate-400 focus:ring-4 focus:ring-slate-100 transition-all font-mono" placeholder="Ej: 12.50" />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowPurchaseModal(false)} className="flex-1 py-3 px-4 bg-slate-100 text-slate-700 rounded-xl font-medium hover:bg-slate-200 transition-all">Cancelar</button>
                <button type="submit" className="flex-1 py-3 px-4 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-all">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="glass-panel w-full max-w-md rounded-3xl p-6 md:p-8 animate-in zoom-in-95">
            <h3 className="text-2xl font-bold mb-1">Nuevo Producto</h3>
            <p className="text-slate-500 text-sm mb-6">Añade un producto al catálogo para controlar su stock.</p>
            
            <form onSubmit={handleCreateProduct} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nombre del producto</label>
                <input required type="text" value={newProdName} onChange={e => setNewProdName(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-slate-400 focus:ring-4 focus:ring-slate-100 transition-all" placeholder="Ej: Vasos reciclables" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Categoría</label>
                <select required value={newProdCat} onChange={e => setNewProdCat(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-slate-400 min-h-[50px]">
                  {Object.values(CATEGORIES).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-3 px-4 bg-slate-100 text-slate-700 rounded-xl font-medium hover:bg-slate-200 transition-all">Cancelar</button>
                <button type="submit" className="flex-1 py-3 px-4 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-all">Crear Producto</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
