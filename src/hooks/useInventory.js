import { useState, useEffect } from 'react';
import { INITIAL_PRODUCTS } from '../constants/data';

export function useInventory() {
  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem('inventory_products');
    if (saved) {
      let parsed = JSON.parse(saved);
      
      // Category Name Migration (Remove 'COMPRAS ' and 'GASTOS ' prefixes)
      parsed = parsed.map(p => ({
        ...p,
        category: p.category.replace('COMPRAS ', '').replace('GASTOS ', '')
      }));

      // Auto-update if INITIAL_PRODUCTS has more items
      if (parsed.length < INITIAL_PRODUCTS.length) {
        return INITIAL_PRODUCTS;
      }
      return parsed;
    }
    return INITIAL_PRODUCTS;
  });

  const [purchases, setPurchases] = useState(() => {
    const saved = localStorage.getItem('inventory_purchases');
    if (saved) return JSON.parse(saved);
    return [];
  });

  useEffect(() => {
    localStorage.setItem('inventory_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('inventory_purchases', JSON.stringify(purchases));
  }, [purchases]);

  const addPurchase = (productId, quantity, price) => {
    const purchase = {
      id: Date.now().toString(),
      productId,
      quantity,
      price,
      date: new Date().toISOString()
    };
    
    setPurchases(prev => [...prev, purchase]);
    
    setProducts(prev => prev.map(p => {
      if (p.id === productId) {
        return { ...p, stock: p.stock + quantity, price: price };
      }
      return p;
    }));
  };

  const addProduct = (name, category) => {
    const newProduct = {
      id: Date.now().toString(),
      name,
      category,
      stock: 0,
      price: 0
    };
    setProducts(prev => [...prev, newProduct]);
  };

  const consumeStock = (items) => {
    setProducts(prev => prev.map(p => {
      const consumed = items.find(i => i.id === p.id);
      if (consumed) {
        return { ...p, stock: Math.max(0, p.stock - consumed.quantity) };
      }
      return p;
    }));
  };

  return { products, purchases, addPurchase, addProduct, consumeStock };
}
