import { useEffect, useState, useRef } from 'react';
import { useShop } from '../../context/ShopContext';
import { getMenu } from '../../services/api';
import { useCartStore } from '../../store/cartStore';
import Spinner from '../../components/Spinner';
import HeroHeader from '../../components/customer/HeroHeader';
import CategorySection from '../../components/customer/CategorySection';
import HorizontalScroll from '../../components/customer/HorizontalScroll';
import ProductCard from '../../components/customer/ProductCard';
import CartBar from '../../components/customer/CartBar';

function SkeletonGrid() {
  return (
    <div className="flex gap-4 overflow-x-hidden px-4">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="rounded-2xl overflow-hidden w-40 flex-shrink-0 bg-white border border-neutral-100 shadow-sm">
          <div className="skeleton h-40 w-full" />
          <div className="p-4 space-y-3">
            <div className="skeleton h-4 w-3/4 rounded-lg" />
            <div className="skeleton h-3 w-1/2 rounded-lg" />
            <div className="skeleton h-10 w-full rounded-lg mt-3" />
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

  if (shopLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}>
        <Spinner size={32} />
      </div>
    );
  }

  if (error || !shop) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center" style={{ background: 'var(--bg)' }}>
        <div style={{ fontSize: '56px' }} className="mb-4">😕</div>
        <h1 className="font-display font-bold text-2xl mb-2 text-neutral-900">Shop not found</h1>
        <p style={{ color: 'var(--text-muted)' }} className="text-sm font-medium">This link seems incorrect or the shop is not available.</p>
      </div>
    );
  }

  if (!shop.is_active) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center" style={{ background: 'var(--bg)' }}>
        <div style={{ fontSize: '56px' }} className="mb-4">🔒</div>
        <h1 className="font-display font-bold text-2xl mb-2 text-neutral-900">Temporarily Closed</h1>
        <p style={{ color: 'var(--text-muted)' }} className="text-sm font-medium">Please check back later.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)', paddingBottom: totalItems > 0 ? '140px' : '32px' }}>
      <HeroHeader shop={shop} search={search} setSearch={setSearch} />

      {!search && menu.length > 0 && (
        <div
          className="px-4 py-3 overflow-x-auto scrollbar-hide sticky top-0 z-40"
          style={{
            background: 'var(--surface)',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <div className="flex gap-2 w-max">
            {menu.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => scrollToCategory(cat.id)}
                  className="px-4 py-2 rounded-2xl text-sm font-bold transition-all whitespace-nowrap shadow-sm"
                  style={
                    active
                      ? { background: 'var(--shop-primary)', color: '#fff' }
                      : { background: 'var(--surface-2)', color: 'var(--text-muted)', border: '1px solid var(--border)' }
                  }
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="space-y-10 mt-6 px-4 pb-4">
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
          <div className="text-center py-24 px-4">
            <div style={{ fontSize: '56px' }} className="mb-4">🔍</div>
            <p style={{ color: 'var(--text-muted)' }} className="text-base font-semibold">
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

      <CartBar totalItems={totalItems} totalAmount={totalAmount} slug={slug} />
    </div>
  );
}
