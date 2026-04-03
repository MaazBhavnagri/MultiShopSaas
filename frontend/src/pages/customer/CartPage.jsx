import { useNavigate, useParams } from 'react-router-dom';
import { Minus, Plus, Trash2, ChevronRight, ShoppingBag } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';

function fmt(n) { return `₹${Number(n).toFixed(0)}`; }

function CartItem({ item }) {
  const { updateQuantity, removeItem } = useCartStore();

  return (
    <div
      className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-neutral-100 hover:border-neutral-200 transition-all"
    >
      {/* Thumbnail */}
      <div
        className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center font-bold text-2xl"
        style={{ background: '#F3F4F6' }}
      >
        {item.image_url ? (
          <img src={item.image_url} alt={item.name} loading="lazy" className="w-full h-full object-cover" />
        ) : (
          <span>🍦</span>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm leading-tight text-neutral-900">{item.name}</p>
        {item.variant && (
          <p className="text-xs mt-1 text-neutral-500 font-medium">{item.variant}</p>
        )}
        <p className="font-black text-base mt-2 text-primary">
          {fmt(item.unit_price * item.quantity)}
        </p>
      </div>

      {/* Qty controls */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          onClick={() => {
            if (item.quantity <= 1) removeItem(item.menu_item_id, item.variant);
            else updateQuantity(item.menu_item_id, item.variant, item.quantity - 1);
          }}
          className="w-8 h-8 rounded-lg flex items-center justify-center transition-all bg-neutral-100 border border-neutral-200 text-neutral-800 hover:bg-neutral-200 active:scale-95 font-bold"
        >
          <Minus size={12} strokeWidth={3} />
        </button>
        <span className="font-black text-sm w-5 text-center text-neutral-900">
          {item.quantity}
        </span>
        <button
          onClick={() => updateQuantity(item.menu_item_id, item.variant, item.quantity + 1)}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-white transition-all active:scale-95 font-bold shadow-sm"
          style={{ background: 'var(--shop-primary)' }}
        >
          <Plus size={12} strokeWidth={3} />
        </button>
      </div>
    </div>
  );
}

export default function CartPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { items, getTotalAmount, getTotalItems, clearCart } = useCartStore();

  if (items.length === 0) {
  return (
    <div
      className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center"
      style={{ background: '#F8FAFC' }}
    >
      <div
        className="w-24 h-24 rounded-3xl flex items-center justify-center mx-auto mb-6 bg-gradient-to-br from-neutral-100 to-neutral-200"
      >
        <ShoppingBag size={48} style={{ color: '#9CA3AF' }} />
      </div>
      <h2 className="font-display font-black text-2xl mb-2 text-neutral-900">
        Your cart is empty
      </h2>
      <p className="text-sm mb-8 text-neutral-500 font-medium max-w-xs">
        Add something delicious to get started
      </p>
      <button
        onClick={() => navigate(`/${slug}`)}
        className="px-8 py-3.5 rounded-xl font-bold text-white text-sm shadow-lg hover:shadow-xl transition-all active:scale-95"
        style={{ background: 'var(--shop-primary)' }}
      >
        Browse Menu
      </button>
    </div>
  );
  }

  const subtotal = getTotalAmount();
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + tax;

  return (
    <div style={{ background: '#F8FAFC', minHeight: '100vh', paddingBottom: 140 }}>
      <div className="px-6 pt-6 space-y-4 max-w-xl mx-auto">

        <h1 className="font-display font-black text-2xl text-neutral-900">Your Cart</h1>

        {/* Items */}
        <div className="space-y-3">
          {items.map((item) => (
            <CartItem key={`${item.menu_item_id}_${item.variant}`} item={item} />
          ))}
        </div>

        {/* Add more */}
        <button
          onClick={() => navigate(`/${slug}`)}
          className="w-full py-3.5 rounded-2xl text-sm font-bold transition-all"
          style={{ borderColor: '#E5E7EB', color: '#9CA3AF', background: '#fff', border: '2px dashed #E5E7EB' }}
        >
          + Add more items
        </button>

        {/* Order Summary */}
        <div
          className="rounded-2xl p-5 space-y-3 bg-white border border-neutral-100"
        >
          <h3 className="font-semibold text-sm text-neutral-900">Order Summary</h3>

          {[
            ['Sub Total', fmt(subtotal)],
            ['Promo Code', '—'],
            ['Tax (5%)', fmt(tax)],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between text-sm">
              <span style={{ color: '#6B7280' }}>{label}</span>
              <span className="font-semibold text-neutral-900">{value}</span>
            </div>
          ))}

          <div
            className="h-px mx-0"
            style={{ background: '#F3F4F6' }}
          />

          <div className="flex justify-between">
            <span className="font-bold text-sm text-neutral-900">Total Amount</span>
            <span className="font-black text-base" style={{ color: 'var(--shop-primary)' }}>{fmt(total)}</span>
          </div>
        </div>
      </div>

      {/* Fixed CTA */}
      <div
        className="fixed bottom-0 left-0 right-0 px-6 py-4 safe-bottom"
        style={{ background: 'rgba(248,250,252,0.95)', backdropFilter: 'blur(12px)', borderTop: '1px solid #E5E7EB' }}
      >
        <button
          onClick={() => navigate(`/${slug}/checkout`)}
          className="w-full py-4 rounded-2xl font-bold text-white text-base shadow-lg hover:shadow-xl transition-all active:scale-95"
          style={{ background: '#1F2937' }}
        >
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
}
