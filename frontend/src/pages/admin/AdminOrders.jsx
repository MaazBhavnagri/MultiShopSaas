import { useEffect, useState, useCallback } from 'react';
import { getAdminOrders, updateOrderStatus } from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import Spinner from '../../components/Spinner';
import toast from 'react-hot-toast';

const STATUSES = ['all', 'pending', 'accepted', 'preparing', 'ready', 'completed', 'cancelled'];
const NEXT_STATUS = { pending: 'accepted', accepted: 'preparing', preparing: 'ready', ready: 'completed' };
const NEXT_LABEL  = { pending: 'Accept', accepted: 'Start Preparing', preparing: 'Mark Ready', ready: 'Complete' };

function fmt(n) { return `₹${Number(n).toFixed(0)}`; }
function fmtTime(d) { return new Date(d).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }); }

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [page, setPage] = useState(1);
  const [updating, setUpdating] = useState(null);
  const LIMIT = 20;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: LIMIT, date };
      if (filter !== 'all') params.status = filter;
      const res = await getAdminOrders(params);
      setOrders(res.orders || []);
      setTotal(res.total || 0);
    } catch { toast.error('Failed to load orders'); }
    finally { setLoading(false); }
  }, [filter, date, page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [filter, date]);

  const handleStatusUpdate = async (orderId, status) => {
    setUpdating(orderId);
    try {
      await updateOrderStatus(orderId, status);
      toast.success('Status updated');
      load();
    } catch { toast.error('Failed to update'); }
    finally { setUpdating(null); }
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl" style={{ color: 'var(--text)' }}>Orders</h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{total} orders</p>
        </div>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input" style={{ width: 'auto' }} />
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className="px-3 py-1.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all capitalize"
            style={filter === s
              ? { background: 'var(--shop-primary)', color: '#fff' }
              : { background: 'var(--surface-2)', color: 'var(--text-muted)' }}
          >
            {s === 'all' ? 'All' : s}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16"><Spinner size={28} /></div>
        ) : orders.length === 0 ? (
          <div className="p-10 text-center" style={{ color: 'var(--text-muted)' }}>No orders found.</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="table-auto">
                <thead>
                  <tr>
                    <th>Token</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Amount</th>
                    <th>Payment</th>
                    <th>Time</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold text-white" style={{ background: 'var(--shop-primary)' }}>
                          {String(order.token_number).padStart(2, '0')}
                        </div>
                      </td>
                      <td>
                        <div className="font-medium text-sm" style={{ color: 'var(--text)' }}>{order.customer_name}</div>
                        <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{order.customer_phone}</div>
                      </td>
                      <td className="text-sm" style={{ color: 'var(--text-muted)' }}>
                        {order.order_items?.length || 0} item{order.order_items?.length !== 1 ? 's' : ''}
                      </td>
                      <td className="font-semibold text-sm" style={{ color: 'var(--text)' }}>{fmt(order.total_amount)}</td>
                      <td>
                        <span className={`badge ${order.payment_status === 'paid' ? 'badge-ready' : 'badge-pending'}`}>
                          {order.payment_method === 'online' ? '💳' : '💵'} {order.payment_status}
                        </span>
                      </td>
                      <td className="text-sm" style={{ color: 'var(--text-muted)' }}>{fmtTime(order.created_at)}</td>
                      <td><StatusBadge status={order.status} /></td>
                      <td>
                        <div className="flex gap-2">
                          {NEXT_STATUS[order.status] && (
                            <button
                              onClick={() => handleStatusUpdate(order.id, NEXT_STATUS[order.status])}
                              disabled={updating === order.id}
                              className="btn btn-success btn-sm"
                            >
                              {updating === order.id ? <Spinner size={13} /> : NEXT_LABEL[order.status]}
                            </button>
                          )}
                          {['pending', 'accepted', 'preparing'].includes(order.status) && (
                            <button
                              onClick={() => handleStatusUpdate(order.id, 'cancelled')}
                              disabled={updating === order.id}
                              className="btn btn-danger btn-sm"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Pagination */}
            {total > LIMIT && (
              <div className="flex items-center justify-between px-5 py-3" style={{ borderTop: '1px solid var(--border)' }}>
                <span className="text-sm" style={{ color: 'var(--text-muted)' }}>Page {page}</span>
                <div className="flex gap-2">
                  <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="btn btn-secondary btn-sm">Prev</button>
                  <button onClick={() => setPage((p) => p + 1)} disabled={page * LIMIT >= total} className="btn btn-secondary btn-sm">Next</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
