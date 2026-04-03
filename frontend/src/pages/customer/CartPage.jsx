import { useNavigate, useParams } from 'react-router-dom';
import { Minus, Plus, Trash2, ChevronRight, ShoppingBag } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';

function fmt(n) { return `₹${Number(n).toFixed(0)}`; }

function CartItem({ item }) {
  const { updateQuantity, removeItem } = useCartStore();

  return (
    <div
      className="flex items-center gap-3 p-3.5 rounded-2xl"
      style={{ background: '#fff', border: '1px solid #E5E7EB' }}
    >
      {/* Thumbnail */}
      <div
        className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center"
        style={{ background: '#F3F4F6' }}
      >
        <span style={{ fontSize: 28 }}>🍦</span>
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm leading-tight" style={{ color: '#1F2937' }}>{item.name}</p>
        {item.variant && (
          <p className="text-xs mt-0.5" style={{ color: '#9CA3AF' }}>{item.variant}</p>
        )}
        <p className="font-bold text-sm mt-1" style={{ color: 'var(--shop-primary)' }}>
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
          className="w-7 h-7 rounded-xl flex items-center justify-center transition-colors"
          style={{ background: '#F3F4F6', border: '1px solid #E5E7EB', color: '#1F2937' }}
        >
          <Minus size={11} strokeWidth={2.5} />
        </button>
        <span className="font-bold text-sm w-4 text-center" style={{ color: '#1F2937' }}>
          {item.quantity}
        </span>
        <button
          onClick={() => updateQuantity(item.menu_item_id, item.variant, item.quantity + 1)}
          className="w-7 h-7 rounded-xl flex items-center justify-center text-white transition-opacity hover:opacity-85"
          style={{ background: 'var(--shop-primary)' }}
        >
          <Plus size={11} strokeWidth={2.5} />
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
          className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-5"
          style={{ background: '#F3F4F6' }}
        >
          <ShoppingBag size={34} style={{ color: '#D1D5DB' }} />
        </div>
        <h2 className="font-display font-bold text-xl mb-2" style={{ color: '#1F2937' }}>
          Your cart is empty
        </h2>
        <p className="text-sm mb-6" style={{ color: '#6B7280' }}>
          Add something delicious to get started
        </p>
        <button
          onClick={() => navigate(`/${slug}`)}
          className="px-6 py-3 rounded-xl font-semibold text-white text-sm"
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
    <div style={{ background: '#F8FAFC', minHeight: '100vh', paddingBottom: 120 }}>
      <div className="px-4 pt-4 space-y-3 max-w-lg mx-auto">

        <h1 className="font-display font-bold text-xl" style={{ color: '#1F2937' }}>My Cart List</h1>

        {/* Items */}
        <div className="space-y-2.5">
          {items.map((item) => (
            <CartItem key={`${item.menu_item_id}_${item.variant}`} item={item} />
          ))}
        </div>

        {/* Add more */}
        <button
          onClick={() => navigate(`/${slug}`)}
          className="w-full py-3 rounded-2xl text-sm font-semibold border-2 border-dashed transition-colors"
          style={{ borderColor: '#E5E7EB', color: '#9CA3AF', background: 'transparent' }}
        >
          + Add more items
        </button>

        {/* Order Summary */}
        <div
          className="rounded-2xl p-4 space-y-3"
          style={{ background: '#fff', border: '1px solid #E5E7EB' }}
        >
          <h3 className="font-semibold text-sm" style={{ color: '#1F2937' }}>Order Summary</h3>

          {[
            ['Sub Total', fmt(subtotal)],
            ['Promo Code', '—'],
            ['Tax (5%)', fmt(tax)],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between text-sm">
              <span style={{ color: '#6B7280' }}>{label}</span>
              <span style={{ color: '#1F2937', fontWeight: 500 }}>{value}</span>
            </div>
          ))}

          <div
            className="h-px mx-0"
            style={{ background: '#F3F4F6' }}
          />

          <div className="flex justify-between">
            <span className="font-bold text-sm" style={{ color: '#1F2937' }}>Total Amount</span>
            <span className="font-bold text-base" style={{ color: 'var(--shop-primary)' }}>{fmt(total)}</span>
          </div>
        </div>
      </div>

      {/* Fixed CTA */}
      <div
        className="fixed bottom-0 left-0 right-0 px-4 py-4 safe-bottom"
        style={{ background: 'rgba(248,250,252,0.95)', backdropFilter: 'blur(12px)', borderTop: '1px solid #E5E7EB' }}
      >
        <button
          onClick={() => navigate(`/${slug}/checkout`)}
          className="w-full py-4 rounded-2xl font-bold text-white text-base shadow-sm transition-opacity hover:opacity-92"
          style={{ background: '#1F2937' }}
        >
          Proceed Transactions
        </button>
      </div>
    </div>
  );
}
