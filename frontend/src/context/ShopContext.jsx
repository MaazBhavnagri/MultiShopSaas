import { createContext, useContext, useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getShop } from '../services/api';
import { useShopBranding } from '../hooks/useShopBranding';

const ShopContext = createContext(null);

export function ShopProvider({ children }) {
  const { slug } = useParams();
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useShopBranding(shop);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    getShop(slug)
      .then(setShop)
      .catch(() => setError('Shop not found'))
      .finally(() => setLoading(false));
  }, [slug]);

  return (
    <ShopContext.Provider value={{ shop, loading, error, slug }}>
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error('useShop must be used within ShopProvider');
  return ctx;
}
