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
    <div className="bg-white rounded-[1.25rem] shadow-sm border border-neutral-100 flex flex-col flex-shrink-0 snap-start" style={{ width: '155px' }}>
      {/* Image */}
      <div className="relative w-full h-[120px] rounded-t-[1.25rem] overflow-hidden bg-surface-2 flex items-center justify-center">
        {item.image_url ? (
          <img src={item.image_url} alt={item.name} loading="lazy" className="w-full h-full object-cover" />
        ) : (
          <div className="text-[40px]">🍦</div>
        )}
      </div>

      {/* Info */}
      <div className="p-3 flex flex-col flex-1">
        <h3 className="font-semibold text-[13px] leading-[1.3] text-neutral-800 line-clamp-2 h-9 mb-1.5 min-h-[34px]">
          {item.name}
        </h3>
        
        {/* Variant Pills */}
        {item.variants?.length > 0 && (
          <div className="flex gap-1 mb-2.5 overflow-x-auto scrollbar-hide py-0.5">
            {item.variants.map((v) => (
              <button
                key={v.name}
                onClick={() => setSelectedVariant(v)}
                className={`text-[10px] px-2 py-0.5 rounded-[6px] font-medium whitespace-nowrap transition-colors border ${
                  selectedVariant?.name === v.name
                    ? 'border-primary text-primary bg-[var(--shop-primary-12)]'
                    : 'border-neutral-200 text-neutral-500 bg-transparent'
                }`}
              >
                {v.name}
              </button>
            ))}
          </div>
        )}

        <div className="mt-auto pt-2 flex items-center justify-between border-t border-neutral-50">
          <span className="font-bold text-[15px] text-primary">{fmt(price)}</span>
          
          {inCart ? (
            <div className="flex items-center gap-1.5 bg-neutral-50 rounded-[8px] p-0.5 border border-neutral-100">
              <button onClick={dec} className="w-[26px] h-[26px] rounded-md flex items-center justify-center bg-white shadow-xs text-neutral-700 active:scale-95 transition-transform"><Minus size={13} strokeWidth={2.5}/></button>
              <span className="text-xs font-bold w-3 text-center">{inCart.quantity}</span>
              <button onClick={handleAdd} className="w-[26px] h-[26px] rounded-md flex items-center justify-center bg-primary text-white shadow-xs active:scale-95 transition-transform"><Plus size={13} strokeWidth={2.5}/></button>
            </div>
          ) : (
            <button
              onClick={handleAdd}
              className="w-[28px] h-[28px] rounded-[8px] flex items-center justify-center bg-primary text-white shadow-sm active:scale-95 transition-transform hover:opacity-90"
            >
              <Plus size={15} strokeWidth={2.5} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
