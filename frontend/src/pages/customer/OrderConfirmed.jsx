import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle, Clock } from 'lucide-react';
import { getOrderStatus } from '../../services/api';
import Spinner from '../../components/Spinner';

function fmt(n) { return `₹${Number(n).toFixed(0)}`; }

export default function OrderConfirmed() {
  const { slug, orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOrderStatus(orderId)
      .then(setOrder)
      .catch(() => navigate(`/${slug}`))
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#F8FAFC' }}>
        <Spinner size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col justify-between" style={{ background: '#F8FAFC', paddingBottom: 32 }}>
      {/* Top section */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center">
        {/* Success circle with animation */}
        <div className="w-20 h-20 rounded-full flex items-center justify-center mb-6 shadow-lg animate-pulse" style={{ background: '#ECFDF5' }}>
          <CheckCircle size={48} style={{ color: '#10B981' }} strokeWidth={1.5} />
        </div>

        <h1 className="font-display font-black text-3xl mb-2 text-neutral-900">Order Placed!</h1>
        <p className="text-sm text-neutral-600 font-medium mb-8">Show your token number when collecting your order.</p>

        {/* Token number — premium presentation */}
        <div
          className="w-full max-w-xs py-8 rounded-2xl flex flex-col items-center shadow-lg"
          style={{ background: '#fff', border: `2px solid var(--shop-primary)` }}
        >
          <p className="text-xs font-black uppercase tracking-wider mb-2 text-neutral-500">Token Number</p>
          <p className="font-display font-black leading-none" style={{ fontSize: 80, color: 'var(--shop-primary)' }}>
            #{String(order?.token_number ?? 0).padStart(3, '0')}
          </p>
          <p className="font-bold mt-3 text-sm text-neutral-900">{order?.customer_name}</p>
        </div>

        {/* Quick summary */}
        <div className="w-full max-w-xs mt-5 rounded-2xl overflow-hidden bg-white border border-neutral-100">
          {[
            ['Payment', order?.payment_method === 'counter' ? 'Pay at Counter' : '✅ Paid Online'],
            ['Total', fmt(order?.total_amount)],
            ['Items', (order?.order_items?.length ?? '—') + (order?.order_items?.length === 1 ? ' item' : ' items')],
          ].map(([label, value], idx, arr) => (
            <div
              key={label}
              className="flex justify-between items-center px-4 py-3 text-xs font-medium"
              style={idx < arr.length - 1 ? { borderBottom: '1px solid #F3F4F6' } : {}}
            >
              <span className="text-neutral-600">{label}</span>
              <span className="font-bold text-neutral-900">{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="px-6 space-y-2">
        <button
          onClick={() => navigate(`/${slug}/track/${orderId}`)}
          className="w-full py-3.5 rounded-2xl font-bold text-white text-sm flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all active:scale-95"
          style={{ background: '#1F2937' }}
        >
          <Clock size={16} strokeWidth={2} />
          Track My Order
        </button>
        <button
          onClick={() => navigate(`/${slug}`)}
          className="w-full py-3 rounded-2xl font-bold text-sm text-neutral-600 bg-white border border-neutral-200 hover:border-neutral-300 transition-all active:scale-95"
        >
          Back to Menu
        </button>
      </div>
    </div>
  );
}
