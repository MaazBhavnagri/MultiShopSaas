import { useEffect, useState } from 'react';
import { getAnalytics } from '../../services/api';
import Spinner from '../../components/Spinner';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, ResponsiveContainer, Legend,
} from 'recharts';

function fmt(n) { return `₹${Number(n || 0).toFixed(0)}`; }

const STATUS_COLORS = {
  completed: '#10B981', cancelled: '#EF4444',
  pending: '#F59E0B', preparing: '#7C3AED',
  ready: '#3B82F6',
};

export default function AdminAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    setLoading(true);
    getAnalytics(date).then(setData).finally(() => setLoading(false));
  }, [date]);

  if (loading) return <div className="flex justify-center py-20"><Spinner size={32} /></div>;

  const t = data?.today || {};
  const statusData = data?.ordersByStatus
    ? Object.entries(data.ordersByStatus).map(([name, value]) => ({ name, value }))
    : [];
  const hourlyData = data?.hourly || [];

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl" style={{ color: 'var(--text)' }}>Analytics</h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Performance overview</p>
        </div>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input" style={{ width: 'auto' }} />
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Revenue', value: fmt(t.revenue), bg: '#ECFDF5', color: '#10B981' },
          { label: 'Orders', value: t.orders || 0, bg: '#EFF6FF', color: '#3B82F6' },
          { label: 'Completed', value: t.completed || 0, bg: '#F5F3FF', color: '#7C3AED' },
          { label: 'Avg Order', value: fmt(t.orders ? t.revenue / t.orders : 0), bg: '#FFFBEB', color: '#F59E0B' },
        ].map(({ label, value, bg, color }) => (
          <div key={label} className="card p-5">
            <div className="font-display font-bold text-2xl mb-0.5" style={{ color }}>{value}</div>
            <div className="text-sm" style={{ color: 'var(--text-muted)' }}>{label}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        {/* Hourly chart */}
        {hourlyData.length > 0 && (
          <div className="card p-5">
            <h2 className="font-display font-semibold mb-4" style={{ color: 'var(--text)' }}>Orders by Hour</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={hourlyData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="hour" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 10, fontSize: 13 }}
                  cursor={{ fill: 'var(--surface-2)' }}
                />
                <Bar dataKey="orders" name="Orders" fill="var(--shop-primary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Status pie */}
        {statusData.length > 0 && (
          <div className="card p-5">
            <h2 className="font-display font-semibold mb-4" style={{ color: 'var(--text)' }}>Orders by Status</h2>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={11}>
                  {statusData.map((entry) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#94a3b8'} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 10, fontSize: 13 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Top items */}
      {data?.topItems?.length > 0 && (
        <div className="card overflow-hidden">
          <div className="px-5 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
            <h2 className="font-display font-semibold" style={{ color: 'var(--text)' }}>Top Items</h2>
          </div>
          <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
            {data.topItems.map((item, idx) => (
              <div key={item.id} className="flex items-center justify-between px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-lg flex items-center justify-center text-sm font-bold" style={{ background: idx === 0 ? 'var(--shop-primary)' : 'var(--surface-2)', color: idx === 0 ? '#fff' : 'var(--text-muted)' }}>
                    {idx + 1}
                  </span>
                  <span className="font-medium text-sm" style={{ color: 'var(--text)' }}>{item.name}</span>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-sm" style={{ color: 'var(--text)' }}>{item.quantity} sold</div>
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{fmt(item.revenue)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
