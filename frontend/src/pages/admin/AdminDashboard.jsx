import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, TrendingUp, Users, DollarSign, ArrowRight, Clock } from 'lucide-react';
import { getAnalytics, getAdminOrders, getAdminQueue } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import StatusBadge from '../../components/StatusBadge';
import Spinner from '../../components/Spinner';

function fmt(n) { return `₹${Number(n || 0).toFixed(0)}`; }

function StatCard({ label, value, icon: Icon, sub, color }) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: color + '18', color }}>
          <Icon size={18} />
        </div>
      </div>
      <div className="font-display font-bold text-2xl mb-0.5" style={{ color: 'var(--text)' }}>{value}</div>
      <div className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>{label}</div>
      {sub && <div className="text-xs mt-1" style={{ color: 'var(--text-light)' }}>{sub}</div>}
    </div>
  );
}

export default function AdminDashboard() {
  const { admin } = useAuthStore();
  const [analytics, setAnalytics] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getAnalytics(),
      getAdminOrders({ limit: 5 }),
      getAdminQueue(),
    ]).then(([a, o, q]) => {
      setAnalytics(a);
      setRecentOrders(o.orders || []);
      setQueue(q || []);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><Spinner size={32} /></div>;

  const a = analytics || {};
  const waiting = queue.filter((q) => q.status === 'waiting').length;
  const serving = queue.find((q) => q.status === 'serving');

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display font-bold text-2xl" style={{ color: 'var(--text)' }}>
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'} 👋
        </h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
          Here's what's happening at {admin?.shop?.name || 'your shop'} today.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Today's Revenue"   value={fmt(a.today?.revenue)}    icon={DollarSign}  color="var(--success)"     sub={`${a.today?.orders || 0} orders`} />
        <StatCard label="Total Orders"       value={a.today?.orders || 0}     icon={ShoppingBag} color="var(--info)"        sub={`${a.today?.pending || 0} pending`} />
        <StatCard label="Queue Now"          value={waiting}                  icon={Users}       color="var(--warning)"     sub={serving ? `Serving #${serving.orders?.token_number}` : 'None serving'} />
        <StatCard label="Completed Today"    value={a.today?.completed || 0}  icon={TrendingUp}  color="var(--shop-primary)" sub={`${a.today?.cancelled || 0} cancelled`} />
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        {/* Recent Orders */}
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
            <h2 className="font-display font-semibold" style={{ color: 'var(--text)' }}>Recent Orders</h2>
            <Link to="/admin/orders" className="flex items-center gap-1 text-sm font-medium" style={{ color: 'var(--shop-primary)' }}>
              View all <ArrowRight size={13} />
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <div className="p-5 text-center" style={{ color: 'var(--text-muted)' }}>No orders yet today.</div>
          ) : (
            <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                      style={{ background: 'var(--shop-primary)' }}
                    >
                      {String(order.token_number).padStart(2, '0')}
                    </div>
                    <div>
                      <div className="font-medium text-sm" style={{ color: 'var(--text)' }}>{order.customer_name}</div>
                      <div className="text-xs" style={{ color: 'var(--text-muted)' }}>₹{order.total_amount}</div>
                    </div>
                  </div>
                  <StatusBadge status={order.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Live Queue */}
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
            <h2 className="font-display font-semibold" style={{ color: 'var(--text)' }}>Live Queue</h2>
            <Link to="/admin/queue" className="flex items-center gap-1 text-sm font-medium" style={{ color: 'var(--shop-primary)' }}>
              Manage <ArrowRight size={13} />
            </Link>
          </div>
          {serving && (
            <div className="px-5 py-4 flex items-center gap-3" style={{ background: 'var(--success-bg)', borderBottom: '1px solid var(--border)' }}>
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-sm font-bold text-white" style={{ background: 'var(--success)' }}>
                #{serving.orders?.token_number}
              </div>
              <div>
                <div className="text-xs font-semibold" style={{ color: 'var(--success)' }}>NOW SERVING</div>
                <div className="font-medium text-sm" style={{ color: 'var(--text)' }}>{serving.orders?.customer_name}</div>
              </div>
            </div>
          )}
          {queue.filter((q) => q.status === 'waiting').length === 0 ? (
            <div className="p-5 text-center flex flex-col items-center gap-2">
              <Clock size={28} style={{ color: 'var(--text-light)' }} />
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Queue is empty</p>
            </div>
          ) : (
            <div className="divide-y overflow-y-auto" style={{ borderColor: 'var(--border)', maxHeight: 220 }}>
              {queue.filter((q) => q.status === 'waiting').map((entry) => (
                <div key={entry.id} className="flex items-center justify-between px-5 py-3">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold w-8 text-center" style={{ color: 'var(--shop-primary)' }}>#{entry.orders?.token_number}</span>
                    <div className="text-sm" style={{ color: 'var(--text)' }}>{entry.orders?.customer_name}</div>
                  </div>
                  <span className="text-xs" style={{ color: 'var(--text-light)' }}>Pos {entry.position}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
