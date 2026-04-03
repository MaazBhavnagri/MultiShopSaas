import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle, Clock, ChefHat, Package, Bell } from 'lucide-react';
import { getOrderStatus } from '../../services/api';
import { supabase } from '../../services/supabase';
import StatusBadge from '../../components/StatusBadge';
import Spinner from '../../components/Spinner';

const STEPS = [
  { status: 'pending',   icon: Clock,        label: 'Order Received', desc: 'We got your order' },
  { status: 'accepted',  icon: CheckCircle,   label: 'Accepted',       desc: 'Shop confirmed your order' },
  { status: 'preparing', icon: ChefHat,       label: 'Preparing',      desc: "We're making it now" },
  { status: 'ready',     icon: Package,       label: 'Ready to Collect!', desc: 'Come collect at the counter' },
  { status: 'completed', icon: Bell,          label: 'Collected',      desc: 'Enjoy! 🎉' },
];

function fmt(n) { return `₹${Number(n).toFixed(0)}`; }

export default function TrackOrder() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);

  const fetchOrder = useCallback(async () => {
    try { setOrder(await getOrderStatus(orderId)); } catch {}
  }, [orderId]);

  useEffect(() => { fetchOrder().finally(() => setLoading(false)); }, [fetchOrder]);

  // Supabase realtime
  useEffect(() => {
    if (!supabase) return;
    const ch = supabase
      .channel(`track-${orderId}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders', filter: `id=eq.${orderId}` }, fetchOrder)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'queue', filter: `order_id=eq.${orderId}` }, fetchOrder)
      .subscribe((s) => setConnected(s === 'SUBSCRIBED'));
    return () => supabase.removeChannel(ch);
  }, [orderId, fetchOrder]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#F8FAFC' }}>
        <Spinner size={32} />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center" style={{ background: '#F8FAFC' }}>
        <div style={{ fontSize: 48 }} className="mb-3">🔍</div>
        <p style={{ color: '#6B7280' }}>Order not found.</p>
        <button onClick={() => navigate(-1)} className="mt-4 px-5 py-2.5 rounded-xl text-sm font-semibold" style={{ background: '#1F2937', color: '#fff' }}>
          Go Back
        </button>
      </div>
    );
  }

  const stepIdx = STEPS.findIndex((s) => s.status === order.status);
  const queueEntry = order.queue?.[0];
  const isReady = order.status === 'ready';
  const isCancelled = order.status === 'cancelled';
  const isCompleted = order.status === 'completed';

  return (
    <div style={{ background: '#F8FAFC', minHeight: '100vh', paddingBottom: 32 }}>

      {/* Token hero */}
      <div className="text-center px-4 pt-8 pb-6" style={{ background: '#fff', borderBottom: '1px solid #E5E7EB' }}>
        <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#9CA3AF' }}>Your Token</p>
        <p className="font-display font-black leading-none mb-3" style={{ fontSize: 80, color: 'var(--shop-primary)' }}>
          #{String(order.token_number).padStart(3, '0')}
        </p>
        <p className="font-semibold text-base mb-2" style={{ color: '#1F2937' }}>{order.customer_name}</p>
        <StatusBadge status={order.status} />

        {/* Live indicator */}
        <div className="flex items-center justify-center gap-1.5 mt-3">
          <span
            className="w-2 h-2 rounded-full inline-block"
            style={{
              background: connected ? '#10B981' : '#D1D5DB',
              animation: connected ? 'pulse 2s infinite' : 'none',
            }}
          />
          <span className="text-xs" style={{ color: '#9CA3AF' }}>
            {connected ? 'Live updates on' : 'Connecting to live updates…'}
          </span>
        </div>
      </div>

      <div className="px-4 py-4 space-y-3 max-w-sm mx-auto">

        {/* Queue/Ready card */}
        {!isCancelled && !isCompleted && queueEntry && (
          <div
            className="rounded-2xl p-4 flex items-center gap-3"
            style={{
              background: isReady ? '#ECFDF5' : '#fff',
              border: `1.5px solid ${isReady ? '#10B981' : '#E5E7EB'}`,
            }}
          >
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-bold flex-shrink-0"
              style={{
                background: isReady ? '#10B981' : 'var(--shop-primary)',
                color: '#fff',
              }}
            >
              {isReady ? '✓' : queueEntry.position}
            </div>
            <div>
              <p className="font-semibold text-sm" style={{ color: '#1F2937' }}>
                {isReady ? '🎉 Your order is ready!' : `Position ${queueEntry.position} in queue`}
              </p>
              <p className="text-xs mt-0.5" style={{ color: '#6B7280' }}>
                {isReady
                  ? 'Please come collect at the counter'
                  : `~${queueEntry.position * 4}–${queueEntry.position * 5} min estimated wait`}
              </p>
            </div>
          </div>
        )}

        {/* Progress stepper */}
        {!isCancelled && (
          <div className="rounded-2xl p-4" style={{ background: '#fff', border: '1px solid #E5E7EB' }}>
            <p className="text-xs font-semibold uppercase tracking-wide mb-4" style={{ color: '#9CA3AF' }}>Order Progress</p>
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isDone = stepIdx > idx;
              const isActive = stepIdx === idx;
              const isLast = idx === STEPS.length - 1;
              return (
                <div key={step.status} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{
                        background: isDone ? '#ECFDF5' : isActive ? 'var(--shop-primary-12)' : '#F3F4F6',
                        color: isDone ? '#10B981' : isActive ? 'var(--shop-primary)' : '#D1D5DB',
                      }}
                    >
                      <Icon size={14} />
                    </div>
                    {!isLast && (
                      <div
                        className="w-px my-1"
                        style={{ height: 24, background: isDone ? '#10B981' : '#E5E7EB', opacity: isDone ? 0.5 : 1 }}
                      />
                    )}
                  </div>
                  <div className={`${!isLast ? 'pb-2' : ''} pt-1`}>
                    <p className="font-semibold text-sm leading-tight" style={{ color: isDone ? '#10B981' : isActive ? 'var(--shop-primary)' : '#D1D5DB' }}>
                      {step.label}
                    </p>
                    <p className="text-xs" style={{ color: '#9CA3AF' }}>{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Cancelled */}
        {isCancelled && (
          <div className="rounded-2xl p-5 text-center" style={{ background: '#FEF2F2', border: '1.5px solid #EF4444' }}>
            <div style={{ fontSize: 32 }} className="mb-2">❌</div>
            <p className="font-semibold" style={{ color: '#EF4444' }}>Order Cancelled</p>
            <p className="text-sm mt-1" style={{ color: '#6B7280' }}>Please contact the shop for assistance.</p>
          </div>
        )}

        {/* Items summary */}
        <div className="rounded-2xl overflow-hidden" style={{ background: '#fff', border: '1px solid #E5E7EB' }}>
          <div className="px-4 pt-3.5 pb-2.5" style={{ borderBottom: '1px solid #F3F4F6' }}>
            <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: '#9CA3AF' }}>Your Items</p>
          </div>
          <div className="p-4 space-y-2 text-sm">
            {order.order_items?.map((item) => (
              <div key={item.id} className="flex justify-between">
                <span style={{ color: '#6B7280' }}>
                  {item.menu_items?.name || 'Item'}{item.variant ? ` (${item.variant})` : ''} × {item.quantity}
                </span>
                <span className="font-medium" style={{ color: '#1F2937' }}>{fmt(item.unit_price * item.quantity)}</span>
              </div>
            ))}
            <div className="h-px" style={{ background: '#F3F4F6' }} />
            <div className="flex justify-between font-bold">
              <span style={{ color: '#1F2937' }}>Total</span>
              <span style={{ color: 'var(--shop-primary)' }}>{fmt(order.total_amount)}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
