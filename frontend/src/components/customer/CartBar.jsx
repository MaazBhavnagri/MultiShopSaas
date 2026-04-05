import { ShoppingCart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

function fmt(n) { return `₹${Number(n).toFixed(0)}`; }

export default function CartBar({ totalItems, totalAmount, slug }) {
  const navigate = useNavigate();
  
  if (totalItems <= 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 px-4 pb-6 pt-4 safe-bottom z-50 pointer-events-none" style={{ background: 'linear-gradient(to top, var(--bg) 60%, transparent 100%)' }}>
      <button
        onClick={() => navigate(`/${slug}/cart`)}
        className="w-full flex items-center justify-between px-6 py-4 rounded-2xl shadow-lg hover:shadow-xl text-white transition-all active:scale-95 pointer-events-auto font-semibold"
        style={{
          background: 'var(--shop-primary)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs bg-white/20 text-white ring-1 ring-white/30">
            {totalItems}
          </div>
          <span className="font-bold text-sm tracking-tight text-white/95">View Cart</span>
        </div>
        <div className="flex items-center gap-2.5 bg-black/15 px-3.5 py-1.5 rounded-lg backdrop-blur-sm">
          <span className="font-black text-base tracking-tight drop-shadow-sm">{fmt(totalAmount)}</span>
          <ShoppingCart size={16} className="opacity-95" strokeWidth={2.5} />
        </div>
      </button>
    </div>
  );
}
