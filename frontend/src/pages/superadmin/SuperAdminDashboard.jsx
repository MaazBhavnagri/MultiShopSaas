import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Store, Plus, ToggleLeft, ToggleRight, LogOut, ExternalLink } from 'lucide-react';
import { getSuperAdminShops, toggleShop } from '../../services/api';
import Spinner from '../../components/Spinner';
import toast from 'react-hot-toast';

function timeAgo(d) {
  const diff = Date.now() - new Date(d).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return `${days}d ago`;
}

export default function SuperAdminDashboard() {
  const navigate = useNavigate();
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const data = await getSuperAdminShops();
      setShops(data);
    } catch (err) {
      if (err.response?.status === 401) { navigate('/super-admin'); }
      else toast.error('Failed to load shops');
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleToggle = async (shop) => {
    try {
      await toggleShop(shop.id);
      toast.success(`${shop.name} ${shop.is_active ? 'deactivated' : 'activated'}`);
      load();
    } catch { toast.error('Failed to toggle'); }
  };

  const handleLogout = () => {
    localStorage.removeItem('super_admin_token');
    navigate('/super-admin');
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <header className="px-6 py-4 flex items-center justify-between" style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
        <div>
          <h1 className="font-display font-bold text-xl" style={{ color: 'var(--text)' }}>Platform Admin</h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{shops.length} shops registered</p>
        </div>
        <div className="flex gap-3">
          <Link to="/super-admin/create-shop" className="btn btn-primary btn-sm">
            <Plus size={15} /> New Shop
          </Link>
          <button onClick={handleLogout} className="btn btn-secondary btn-sm">
            <LogOut size={14} /> Logout
          </button>
        </div>
      </header>

      <main className="p-6 max-w-5xl mx-auto">
        {loading ? (
          <div className="flex justify-center py-20"><Spinner size={32} /></div>
        ) : shops.length === 0 ? (
          <div className="text-center py-20">
            <Store size={48} className="mx-auto mb-4" style={{ color: 'var(--text-light)' }} />
            <h2 className="font-display font-bold text-xl mb-2" style={{ color: 'var(--text)' }}>No shops yet</h2>
            <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>Create your first shop to get started.</p>
            <Link to="/super-admin/create-shop" className="btn btn-primary">Create First Shop</Link>
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
              <h2 className="font-display font-semibold" style={{ color: 'var(--text)' }}>All Shops</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="table-auto">
                <thead>
                  <tr>
                    <th>Shop</th>
                    <th>Slug</th>
                    <th>Admin</th>
                    <th>Created</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {shops.map((shop) => (
                    <tr key={shop.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ background: shop.settings?.primary_color || '#FF6B6B' }}>
                            {shop.name[0]}
                          </div>
                          <span className="font-medium">{shop.name}</span>
                        </div>
                      </td>
                      <td>
                        <a href={`/${shop.slug}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-sm font-mono hover:underline" style={{ color: 'var(--shop-primary)' }}>
                          /{shop.slug} <ExternalLink size={11} />
                        </a>
                      </td>
                      <td>
                        <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          {shop.admins?.[0]?.email || '—'}
                        </div>
                      </td>
                      <td className="text-sm" style={{ color: 'var(--text-muted)' }}>{timeAgo(shop.created_at)}</td>
                      <td>
                        <span className={`badge ${shop.is_active ? 'badge-ready' : 'badge-cancelled'}`}>
                          {shop.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <button onClick={() => handleToggle(shop)} className="btn btn-ghost btn-sm p-1.5" title="Toggle status">
                          {shop.is_active
                            ? <ToggleRight size={20} style={{ color: 'var(--success)' }} />
                            : <ToggleLeft size={20} style={{ color: 'var(--text-light)' }} />}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
