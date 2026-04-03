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
    <div className="card p-6 hover:shadow-md transition-all">
      <div className="flex items-start justify-between mb-4">
        <div className="w-11 h-11 rounded-xl flex items-center justify-center font-bold shadow-sm" style={{ background: color + '18', color }}>
          <Icon size={20} strokeWidth={2} />
        </div>
      </div>
      <div className="font-display font-black text-3xl mb-1 text-neutral-900">{value}</div>
      <div className="text-sm font-bold text-neutral-600">{label}</div>
      {sub && <div className="text-xs mt-2 text-neutral-500 font-medium">{sub}</div>}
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
    <div className="p-8 space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="font-display font-black text-3xl text-neutral-900">
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'} 👋
        </h1>
        <p className="text-base mt-2 text-neutral-600 font-medium">
          Here's what's happening at {admin?.shop?.name || 'your shop'} today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard label="Today's Revenue"   value={fmt(a.today?.revenue)}    icon={DollarSign}  color="var(--success)"     sub={`${a.today?.orders || 0} orders`} />
        <StatCard label="Total Orders"       value={a.today?.orders || 0}     icon={ShoppingBag} color="var(--info)"        sub={`${a.today?.pending || 0} pending`} />
        <StatCard label="Queue Now"          value={waiting}                  icon={Users}       color="var(--warning)"     sub={serving ? `Serving #${serving.orders?.token_number}` : 'None serving'} />
        <StatCard label="Completed Today"    value={a.today?.completed || 0}  icon={TrendingUp}  color="var(--shop-primary)" sub={`${a.today?.cancelled || 0} cancelled`} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="card overflow-hidden hover:shadow-md transition-all">
          <div className="flex items-center justify-between px-6 py-5 border-b border-neutral-100 bg-neutral-50">
            <h2 className="font-display font-bold text-lg text-neutral-900">Recent Orders</h2>
            <Link to="/admin/orders" className="flex items-center gap-2 text-sm font-bold text-primary transition-opacity hover:opacity-75">
              View all <ArrowRight size={14} strokeWidth={2.5} />
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <div className="p-8 text-center text-neutral-500 font-medium">No orders yet today.</div>
          ) : (
            <div className="divide-y divide-neutral-100">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between px-6 py-4 hover:bg-neutral-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-black text-white flex-shrink-0 shadow-sm"
                      style={{ background: 'var(--shop-primary)' }}
                    >
                      {String(order.token_number).padStart(2, '0')}
                    </div>
                    <div>
                      <div className="font-bold text-sm text-neutral-900">{order.customer_name}</div>
                      <div className="text-xs text-neutral-500 font-medium">₹{order.total_amount}</div>
                    </div>
                  </div>
                  <StatusBadge status={order.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Live Queue */}
        <div className="card overflow-hidden hover:shadow-md transition-all">
          <div className="flex items-center justify-between px-6 py-5 border-b border-neutral-100 bg-neutral-50">
            <h2 className="font-display font-bold text-lg text-neutral-900">Live Queue</h2>
            <Link to="/admin/queue" className="flex items-center gap-2 text-sm font-bold text-primary transition-opacity hover:opacity-75">
              Manage <ArrowRight size={14} strokeWidth={2.5} />
            </Link>
          </div>
          {serving && (
            <div className="px-6 py-5 flex items-center gap-4 bg-green-50 border-b border-green-100">
              <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-sm font-black text-white shadow-md" style={{ background: '#10B981' }}>
                #{serving.orders?.token_number}
              </div>
              <div>
                <div className="text-xs font-black text-green-600 uppercase tracking-wide">NOW SERVING</div>
                <div className="font-bold text-sm text-neutral-900">{serving.orders?.customer_name}</div>
              </div>
            </div>
          )}
          {queue.filter((q) => q.status === 'waiting').length === 0 ? (
            <div className="p-10 text-center flex flex-col items-center gap-3">
              <Clock size={32} className="text-neutral-300" />
              <p className="text-sm font-medium text-neutral-500">Queue is empty</p>
            </div>
          ) : (
            <div className="divide-y divide-neutral-100 overflow-y-auto" style={{ maxHeight: 250 }}>
              {queue.filter((q) => q.status === 'waiting').map((entry) => (
                <div key={entry.id} className="flex items-center justify-between px-6 py-3.5 hover:bg-neutral-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-black w-8 text-center text-primary">#{entry.orders?.token_number}</span>
                    <div className="text-sm font-medium text-neutral-900">{entry.orders?.customer_name}</div>
                  </div>
                  <span className="text-xs font-semibold text-neutral-500">Pos {entry.position}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
