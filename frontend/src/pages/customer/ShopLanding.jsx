import { useEffect, useState, useRef } from 'react';
import { useShop } from '../../context/ShopContext';
import { getMenu } from '../../services/api';
import { useCartStore } from '../../store/cartStore';
import Spinner from '../../components/Spinner';

// Implemented components
import HeroHeader from '../../components/customer/HeroHeader';
import CategorySection from '../../components/customer/CategorySection';
import HorizontalScroll from '../../components/customer/HorizontalScroll';
import ProductCard from '../../components/customer/ProductCard';
import CartBar from '../../components/customer/CartBar';

function SkeletonGrid() {
  return (
    <div className="flex gap-4 overflow-x-hidden px-5">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="rounded-[1.25rem] overflow-hidden w-[155px] flex-shrink-0 bg-white border border-neutral-100">
          <div className="skeleton h-[120px] w-full" />
          <div className="p-3 space-y-2">
            <div className="skeleton h-4 w-3/4 rounded" />
            <div className="skeleton h-3 w-1/2 rounded" />
            <div className="skeleton h-8 w-full rounded mt-2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ShopLanding() {
  const { shop, loading: shopLoading, error, slug } = useShop();
  const [menu, setMenu] = useState([]);
  const [menuLoading, setMenuLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState(null);
  const catRefs = useRef({});
  
  const totalItems = useCartStore((s) => s.getTotalItems());
  const totalAmount = useCartStore((s) => s.getTotalAmount());

  useEffect(() => {
    if (!shop?.id) return;
    setMenuLoading(true);
    getMenu(shop.id)
      .then((m) => {
        setMenu(m);
        if (m.length > 0) setActiveCategory(m[0].id);
      })
      .finally(() => setMenuLoading(false));
  }, [shop?.id]);

  const scrollToCategory = (catId) => {
    setActiveCategory(catId);
    catRefs.current[catId]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const filtered = search.trim()
    ? menu
        .map((c) => ({
          ...c,
          items: c.items.filter(
            (i) => i.name.toLowerCase().includes(search.toLowerCase()) && i.is_available
          ),
        }))
        .filter((c) => c.items.length > 0)
    : menu;

  /* ── Loading ── */
  if (shopLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <Spinner size={32} />
      </div>
    );
  }

  /* ── Not found / Inactive ── */
  if (error || !shop) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-bg">
        <div className="text-[56px] mb-4">😕</div>
        <h1 className="font-display font-bold text-xl mb-2 text-neutral-800">Shop not found</h1>
        <p className="text-neutral-500 text-sm">This link seems incorrect or the shop is not available.</p>
      </div>
    );
  }

  if (!shop.is_active) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-bg">
        <div className="text-[56px] mb-4">🔒</div>
        <h1 className="font-display font-bold text-xl mb-2 text-neutral-800">Temporarily Closed</h1>
        <p className="text-neutral-500 text-sm">Please check back later.</p>
      </div>
    );
  }

  return (
    <div className="bg-bg min-h-screen" style={{ paddingBottom: totalItems > 0 ? 110 : 32 }}>
      
      {/* Premium Hero Header */}
      <HeroHeader shop={shop} search={search} setSearch={setSearch} />

      {/* ── Category Tabs ── */}
      {!search && menu.length > 0 && (
        <div
          className="px-4 py-3 overflow-x-auto scrollbar-hide"
          style={{
            background: 'var(--bg)',
            position: 'sticky',
            top: '0',
            zIndex: 40,
            borderBottom: '1px solid var(--border)',
            borderBottomColor: 'rgba(0,0,0,0.05)'
          }}
        >
          <div className="flex gap-2 w-max">
            {menu.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => scrollToCategory(cat.id)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap shadow-sm"
                  style={
                    active
                      ? { background: 'var(--shop-primary)', color: '#fff' }
                      : { background: 'white', color: '#6B7280', border: '1px solid #F3F4F6' }
                  }
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Menu Categories */}
      <div className="space-y-8 mt-4">
        {menuLoading ? (
          <div>
            <CategorySection title="Loading Menu..." count={0}>
              <SkeletonGrid />
            </CategorySection>
            <CategorySection title="" count={0}>
              <SkeletonGrid />
            </CategorySection>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 px-5">
            <div className="text-[48px] mb-4">🔍</div>
            <p className="text-neutral-500 text-[15px] font-medium">
              {search ? `No items found for "${search}"` : 'No menu items available.'}
            </p>
          </div>
        ) : (
          filtered.map((cat) => (
            <div key={cat.id} ref={(el) => (catRefs.current[cat.id] = el)}>
              <CategorySection 
                title={cat.name} 
                count={cat.items.filter((i) => i.is_available).length}
              >
                <HorizontalScroll>
                  {cat.items.map((item) => (
                    <ProductCard 
                      key={item.id} 
                      item={item} 
                      shopId={shop.id} 
                      shopSlug={slug} 
                    />
                  ))}
                </HorizontalScroll>
              </CategorySection>
            </div>
          ))
        )}
      </div>

      {/* Floating Cart */}
      <CartBar totalItems={totalItems} totalAmount={totalAmount} slug={slug} />
    </div>
  );
}
