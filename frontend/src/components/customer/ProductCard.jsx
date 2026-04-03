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
    <div className="bg-white rounded-[1.75rem] shadow-sm hover:shadow-md border border-neutral-100 flex flex-col flex-shrink-0 snap-start overflow-hidden transition-all duration-200 hover:border-neutral-200">
      {/* Premium Image Container */}
      <div className="relative w-full h-[135px] overflow-hidden bg-gradient-to-br from-neutral-50 to-neutral-100 flex items-center justify-center">
        {item.image_url ? (
          <img src={item.image_url} alt={item.name} loading="lazy" className="w-full h-full object-cover transition-transform duration-300 hover:scale-105" />
        ) : (
          <div className="text-[48px] animate-pulse">🍦</div>
        )}
        {/* Variant badge overlay */}
        {item.variants?.length > 0 && (
          <div className="absolute top-2 right-2 text-xs font-bold px-2 py-1 rounded-lg bg-white/90 shadow-sm text-neutral-700">
            {item.variants.length} choice
          </div>
        )}
      </div>

      {/* Info Section */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-semibold text-[14px] leading-[1.35] text-neutral-800 line-clamp-2 h-9 mb-2 min-h-[36px]">
          {item.name}
        </h3>
        
        {/* Variant Pills - Premium Style */}
        {item.variants?.length > 0 && (
          <div className="flex gap-1 mb-3 overflow-x-auto scrollbar-hide py-1">
            {item.variants.map((v) => (
              <button
                key={v.name}
                onClick={() => setSelectedVariant(v)}
                className={`text-[11px] px-2.5 py-1 rounded-[8px] font-semibold whitespace-nowrap transition-all border ${
                  selectedVariant?.name === v.name
                    ? 'border-primary text-primary bg-[var(--shop-primary-12)]'
                    : 'border-neutral-200 text-neutral-500 bg-neutral-50 hover:bg-neutral-100'
                }`}
              >
                {v.name}
              </button>
            ))}
          </div>
        )}

        <div className="mt-auto pt-3 flex items-center justify-between border-t border-neutral-100">
          <span className="font-black text-[16px] text-primary">{fmt(price)}</span>
          
          {inCart ? (
            <div className="flex items-center gap-1 bg-neutral-100 rounded-[10px] p-1 border border-neutral-200">
              <button onClick={dec} className="w-[28px] h-[28px] rounded-lg flex items-center justify-center bg-white shadow-xs text-neutral-700 active:scale-95 transition-transform hover:bg-neutral-50 font-semibold"><Minus size={13} strokeWidth={3}/></button>
              <span className="text-xs font-black w-4 text-center text-neutral-800">{inCart.quantity}</span>
              <button onClick={handleAdd} className="w-[28px] h-[28px] rounded-lg flex items-center justify-center bg-primary text-white shadow-xs active:scale-95 transition-transform font-semibold"><Plus size={13} strokeWidth={3} /></button>
            </div>
          ) : (
            <button
              onClick={handleAdd}
              className="w-[32px] h-[32px] rounded-[10px] flex items-center justify-center bg-primary text-white shadow-sm active:scale-95 transition-all hover:shadow-md font-semibold"
            >
              <Plus size={16} strokeWidth={2.5} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
