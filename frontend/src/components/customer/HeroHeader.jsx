import { Search } from 'lucide-react';

export default function HeroHeader({ shop, search, setSearch }) {
  // Fallback gradient if no cover image
  const fallbackBg = 'linear-gradient(135deg, var(--shop-primary) 0%, #1F2937 100%)';
  const coverStyle = shop.cover_image 
    ? { backgroundImage: `url(${shop.cover_image})`, backgroundSize: 'cover', backgroundPosition: 'center' }
    : { background: fallbackBg };

  return (
    <div className="relative w-full rounded-b-[2rem] overflow-hidden mb-6 shadow-sm" style={{ minHeight: '220px' }}>
      {/* Background Image / Blur */}
      <div 
        className="absolute inset-0 transition-all duration-300"
        style={{
          ...coverStyle,
          filter: shop.cover_image ? 'blur(8px)' : 'none',
          transform: 'scale(1.1)' // Prevents blur edges from showing
        }}
      />
      
      {/* Dark Overlay for readability */}
      <div className="absolute inset-0 bg-black/40" />

      {/* Foreground Content */}
      <div className="relative z-10 px-5 pt-10 pb-6 h-full flex flex-col justify-end">
        <div className="flex items-center gap-4 mb-6">
          {/* Logo */}
          {shop.logo_url ? (
            <img src={shop.logo_url} alt={shop.name} className="w-[60px] h-[60px] rounded-2xl object-cover shadow-md flex-shrink-0 border border-white/10" />
          ) : (
            <div
              className="w-[60px] h-[60px] rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-md flex-shrink-0 border border-white/10"
              style={{ background: 'var(--shop-primary)' }}
            >
              {shop.name ? shop.name[0] : ''}
            </div>
          )}
          
          <div className="min-w-0 flex-1">
            <h1 className="font-display font-bold text-2xl text-white leading-tight truncate tracking-tight">
              {shop.name}
            </h1>
            {shop.description && (
              <p className="text-sm text-white/80 mt-1 line-clamp-2 leading-relaxed font-medium">
                {shop.description}
              </p>
            )}
          </div>
        </div>

        {/* Search */}
        <label className="flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-white/20 backdrop-blur-md border border-white/20 shadow-sm transition-all focus-within:bg-white/30 focus-within:border-white/40">
          <Search size={18} className="text-white/80 flex-shrink-0" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${shop.name?.toLowerCase()}…`}
            className="flex-1 bg-transparent text-[15px] text-white placeholder-white/70 outline-none font-medium"
          />
        </label>
      </div>
    </div>
  );
}
