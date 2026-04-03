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
    <div
      className="min-h-screen flex flex-col justify-between"
      style={{ background: '#F8FAFC', paddingBottom: 32 }}
    >
      {/* Top section */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-10 text-center">
        {/* Success circle */}
        <div
          className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
          style={{ background: '#ECFDF5' }}
        >
          <CheckCircle size={42} style={{ color: '#10B981' }} strokeWidth={1.8} />
        </div>

        <h1 className="font-display font-bold text-2xl mb-2" style={{ color: '#1F2937' }}>
          Order Placed! 🎉
        </h1>
        <p className="text-sm" style={{ color: '#6B7280' }}>
          Show your token number when collecting your order.
        </p>

        {/* Token number — the star of the show */}
        <div
          className="w-full max-w-xs mt-8 py-8 rounded-3xl flex flex-col items-center"
          style={{ background: '#fff', border: `2px solid var(--shop-primary)`, boxShadow: '0 4px 24px rgba(0,0,0,0.06)' }}
        >
          <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#9CA3AF' }}>
            Token Number
          </p>
          <p
            className="font-display font-black leading-none"
            style={{ fontSize: 88, color: 'var(--shop-primary)' }}
          >
            #{String(order?.token_number ?? 0).padStart(3, '0')}
          </p>
          <p className="font-semibold mt-2 text-sm" style={{ color: '#1F2937' }}>
            {order?.customer_name}
          </p>
        </div>

        {/* Quick summary */}
        <div
          className="w-full max-w-xs mt-4 rounded-2xl overflow-hidden"
          style={{ background: '#fff', border: '1px solid #E5E7EB' }}
        >
          {[
            ['Payment', order?.payment_method === 'counter' ? 'Pay at Counter' : '✅ Paid Online'],
            ['Total', fmt(order?.total_amount)],
            ['Items', (order?.order_items?.length ?? '—') + (order?.order_items?.length === 1 ? ' item' : ' items')],
          ].map(([label, value], idx, arr) => (
            <div
              key={label}
              className="flex justify-between items-center px-4 py-3 text-sm"
              style={idx < arr.length - 1 ? { borderBottom: '1px solid #F3F4F6' } : {}}
            >
              <span style={{ color: '#6B7280' }}>{label}</span>
              <span className="font-semibold" style={{ color: '#1F2937' }}>{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="px-6 space-y-3">
        <button
          onClick={() => navigate(`/${slug}/track/${orderId}`)}
          className="w-full py-4 rounded-2xl font-bold text-white text-base flex items-center justify-center gap-2 shadow-sm"
          style={{ background: '#1F2937' }}
        >
          <Clock size={17} />
          Track My Order
        </button>
        <button
          onClick={() => navigate(`/${slug}`)}
          className="w-full py-3 rounded-2xl font-semibold text-sm"
          style={{ color: '#6B7280', background: '#fff', border: '1px solid #E5E7EB' }}
        >
          Back to Menu
        </button>
      </div>
    </div>
  );
}
