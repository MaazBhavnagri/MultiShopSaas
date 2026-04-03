import { Search } from 'lucide-react';

export default function HeroHeader({ shop, search, setSearch }) {
  const fallbackBg = 'linear-gradient(135deg, var(--shop-primary) 0%, rgba(31,41,55,0.8) 100%)';
  const coverStyle = shop.cover_image 
    ? { backgroundImage: `url(${shop.cover_image})`, backgroundSize: 'cover', backgroundPosition: 'center' }
    : { background: fallbackBg };

  return (
    <div className="relative w-full rounded-b-[2.5rem] overflow-hidden mb-8 shadow-md" style={{ minHeight: '240px' }}>
      {/* Background Image with Blur & Gradient Overlay */}
      <div 
        className="absolute inset-0"
        style={{
          ...coverStyle,
          filter: shop.cover_image ? 'blur(10px)' : 'none',
          transform: 'scale(1.12)'
        }}
      />
      
      {/* Dual-layer gradient overlay for premium feel */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/45 to-black/55" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/30 to-transparent" />

      {/* Premium Content */}
      <div className="relative z-10 px-6 pt-12 pb-8 h-full flex flex-col justify-between">
        {/* Header with Logo & Shop Info */}
        <div className="flex items-start gap-5 mb-8">
          {/* Logo Badge */}
          <div className="relative flex-shrink-0">
            {shop.logo_url ? (
              <img src={shop.logo_url} alt={shop.name} className="w-[70px] h-[70px] rounded-2xl object-cover shadow-lg flex-shrink-0 border border-white/20 ring-2 ring-white/10" loading="lazy" />
            ) : (
              <div
                className="w-[70px] h-[70px] rounded-2xl flex items-center justify-center text-white font-bold text-3xl shadow-lg flex-shrink-0 border border-white/20 ring-2 ring-white/10"
                style={{ background: 'var(--shop-primary)' }}
              >
                {shop.name ? shop.name[0].toUpperCase() : '🏪'}
              </div>
            )}
          </div>
          
          {/* Shop Details */}
          <div className="flex-1 min-w-0 pt-1">
            <h1 className="font-display font-black text-3xl text-white leading-tight truncate tracking-tight drop-shadow-lg">
              {shop.name}
            </h1>
            {shop.description && (
              <p className="text-sm text-white/85 mt-2 line-clamp-2 leading-snug font-medium drop-shadow-md">
                {shop.description}
              </p>
            )}
          </div>
        </div>

        {/* Premium Search Bar */}
        <label className="flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-white/15 backdrop-blur-xl border border-white/25 shadow-xl transition-all focus-within:bg-white/25 focus-within:border-white/40 focus-within:shadow-2xl">
          <Search size={19} className="text-white/90 flex-shrink-0 drop-shadow-md" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${shop.name?.toLowerCase() || 'menu'}…`}
            className="flex-1 bg-transparent text-[15px] text-white placeholder-white/70 outline-none font-semibold drop-shadow-sm"
          />
        </label>
      </div>
    </div>
  );
}
