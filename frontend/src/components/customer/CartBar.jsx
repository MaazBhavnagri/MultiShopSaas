import { ShoppingCart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

function fmt(n) { return `₹${Number(n).toFixed(0)}`; }

export default function CartBar({ totalItems, totalAmount, slug }) {
  const navigate = useNavigate();
  
  if (totalItems <= 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 px-4 pb-6 pt-4 safe-bottom z-50 pointer-events-none" style={{ background: 'linear-gradient(to top, var(--bg) 50%, transparent 100%)' }}>
      <button
        onClick={() => navigate(`/${slug}/cart`)}
        className="w-full flex items-center justify-between px-5 py-4 rounded-[1.25rem] shadow-[0_8px_30px_rgba(0,0,0,0.12)] text-white transition-all active:scale-[0.98] pointer-events-auto bg-primary bg-opacity-95 backdrop-blur-md"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs bg-white/20 text-white shadow-inner">
            {totalItems}
          </div>
          <span className="font-semibold text-[15px] tracking-tight text-white/95">View Cart</span>
        </div>
        <div className="flex items-center gap-2.5 bg-black/10 px-3 py-1.5 rounded-xl">
          <span className="font-bold text-base tracking-tight">{fmt(totalAmount)}</span>
          <ShoppingCart size={17} className="opacity-90" />
        </div>
      </button>
    </div>
  );
}
