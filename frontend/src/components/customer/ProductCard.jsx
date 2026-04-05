import { Plus, Minus } from 'lucide-react';
import { useState } from 'react';
import { useCartStore } from '../../store/cartStore';
import toast from 'react-hot-toast';

function fmt(n) { return `₹${Number(n).toFixed(0)}`; }

export default function ProductCard({ item, shopId, shopSlug }) {
  const { items, addItem, updateQuantity, removeItem } = useCartStore();
  const [selectedVariant, setSelectedVariant] = useState(item.variants?.[0] || null);

  if (!item.is_available) return null;

  const inCart = items.find((i) => i.menu_item_id === item.id && i.variant === (selectedVariant?.name || null));
  const price = item.price + (selectedVariant?.price_modifier || 0);

  const handleAdd = () => {
    addItem(
      { menu_item_id: item.id, name: item.name, variant: selectedVariant?.name || null, quantity: 1, unit_price: price, image_url: item.image_url },
      shopId, shopSlug
    );
    toast.success(`${item.name} added`, { duration: 1200 });
  };

  const dec = () => {
    if ((inCart?.quantity || 0) <= 1) removeItem(item.id, selectedVariant?.name || null);
    else updateQuantity(item.id, selectedVariant?.name || null, inCart.quantity - 1);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 flex flex-col flex-shrink-0 snap-start overflow-hidden transition-all duration-200 hover:shadow-md hover:border-neutral-200 w-40">
      <div className="relative w-full h-40 overflow-hidden bg-neutral-50 flex items-center justify-center">
        {item.image_url ? (
          <img src={item.image_url} alt={item.name} loading="lazy" className="w-full h-full object-cover transition-transform duration-300 hover:scale-105" />
        ) : (
          <div className="text-5xl animate-pulse">🍦</div>
        )}
        {item.variants?.length > 0 && (
          <div className="absolute top-2 right-2 text-xs font-bold px-2 py-1 rounded-lg bg-white/90 shadow-sm" style={{ color: 'var(--text)' }}>
            {item.variants.length} choice
          </div>
        )}
      </div>

      <div className="p-3 flex flex-col flex-1">
        <h3 className="font-semibold text-sm leading-tight text-neutral-900 line-clamp-2 h-9 mb-2 min-h-9">
          {item.name}
        </h3>
        
        {item.variants?.length > 0 && (
          <div className="flex gap-1 mb-3 overflow-x-auto scrollbar-hide py-1">
            {item.variants.map((v) => (
              <button
                key={v.name}
                onClick={() => setSelectedVariant(v)}
                className="text-xs px-2 py-1 rounded-lg font-semibold whitespace-nowrap transition-all border"
                style={{
                  borderColor: selectedVariant?.name === v.name ? 'var(--shop-primary)' : 'var(--border)',
                  color: selectedVariant?.name === v.name ? 'var(--shop-primary)' : 'var(--text-muted)',
                  background: selectedVariant?.name === v.name ? 'var(--shop-primary-12)' : 'var(--surface-2)',
                }}
              >
                {v.name}
              </button>
            ))}
          </div>
        )}

        <div className="mt-auto pt-3 flex items-center justify-between border-t border-neutral-100">
          <span className="font-black text-base text-primary">{fmt(price)}</span>
          
          {inCart ? (
            <div className="flex items-center gap-1 bg-neutral-100 rounded-lg p-1 border border-neutral-200">
              <button onClick={dec} className="w-7 h-7 rounded-lg flex items-center justify-center bg-white shadow-xs text-neutral-700 active:scale-95 transition-transform hover:bg-neutral-50 font-semibold"><Minus size={13} strokeWidth={3}/></button>
              <span className="text-xs font-black w-4 text-center text-neutral-800">{inCart.quantity}</span>
              <button onClick={handleAdd} className="w-7 h-7 rounded-lg flex items-center justify-center bg-primary text-white shadow-xs active:scale-95 transition-transform font-semibold"><Plus size={13} strokeWidth={3} /></button>
            </div>
          ) : (
            <button
              onClick={handleAdd}
              className="w-8 h-8 rounded-lg flex items-center justify-center bg-primary text-white shadow-sm active:scale-95 transition-all hover:shadow-md font-semibold"
            >
              <Plus size={16} strokeWidth={2.5} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
