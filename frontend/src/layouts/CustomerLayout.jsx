import { Outlet, useNavigate, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, ShoppingCart } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { useShop } from '../context/ShopContext';

const PAGE_TITLES = {
  cart: 'My Cart List',
  checkout: 'Checkout',
  order: 'Order Confirmed',
  track: 'Track Order',
};

export default function CustomerLayout() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { shop } = useShop();
  const totalItems = useCartStore((s) => s.getTotalItems());

  const path = location.pathname;

  // Determine if we're on a subpage (not the landing)
  const subpage = Object.keys(PAGE_TITLES).find((k) => path.includes(`/${k}`));
  const isLanding = !subpage;
  const isCartOrCheckout = subpage === 'cart' || subpage === 'checkout';
  const isOrderPage = subpage === 'order' || subpage === 'track';

  return (
    <div style={{ background: '#F8FAFC', minHeight: '100vh' }}>
      {/* ── Top bar ── */}
      {!isLanding && (
        <header
          className="sticky top-0 z-40 px-4 flex items-center gap-3"
          style={{
            height: '57px',
            background: 'rgba(255,255,255,0.95)',
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid #E5E7EB',
          }}
        >
          {/* Left: back button */}
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors"
            style={{ background: '#F3F4F6' }}
          >
            <ArrowLeft size={17} style={{ color: '#1F2937' }} strokeWidth={2} />
          </button>

          {/* Center title (subpages) */}
          <h2 className="font-display font-bold text-base flex-1 text-center" style={{ color: '#1F2937' }}>
            {PAGE_TITLES[subpage] || ''}
          </h2>

          {/* Right spacer on subpages to center the title */}
          <div className="w-9 flex-shrink-0" />
        </header>
      )}

      <main>
        <Outlet />
      </main>
    </div>
  );
}
