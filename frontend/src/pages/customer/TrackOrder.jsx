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
      <div className="text-center px-6 pt-10 pb-8 bg-white border-b border-neutral-100">
        <p className="text-xs font-black uppercase tracking-widest mb-3 text-neutral-500">Your Token</p>
        <p className="font-display font-black leading-none mb-4" style={{ fontSize: 88, color: 'var(--shop-primary)' }}>
          #{String(order.token_number).padStart(3, '0')}
        </p>
        <p className="font-bold text-lg mb-3 text-neutral-900">{order.customer_name}</p>
        <StatusBadge status={order.status} />

        {/* Live indicator */}
        <div className="flex items-center justify-center gap-2 mt-4">
          <span
            className="w-2.5 h-2.5 rounded-full inline-block"
            style={{
              background: connected ? '#10B981' : '#D1D5DB',
              animation: connected ? 'pulse 2s infinite' : 'none',
            }}
          />
          <span className="text-xs font-medium text-neutral-600">
            {connected ? '● Live updates on' : '○ Connecting to live updates…'}
          </span>
        </div>
      </div>

      <div className="px-6 py-6 space-y-4 max-w-lg mx-auto">

        {/* Queue/Ready card */}
        {!isCancelled && !isCompleted && queueEntry && (
          <div
            className="rounded-2xl p-5 flex items-center gap-4 shadow-sm"
            style={{
              background: isReady ? '#ECFDF5' : '#fff',
              border: `1.5px solid ${isReady ? '#10B981' : '#E5E7EB'}`,
            }}
          >
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-lg font-black flex-shrink-0 shadow-sm"
              style={{
                background: isReady ? '#10B981' : 'var(--shop-primary)',
                color: '#fff',
              }}
            >
              {isReady ? '✓' : queueEntry.position}
            </div>
            <div>
              <p className="font-bold text-base text-neutral-900">
                {isReady ? '🎉 Your order is ready!' : `Position ${queueEntry.position} in queue`}
              </p>
              <p className="text-sm mt-1 text-neutral-600">
                {isReady
                  ? 'Please come collect at the counter'
                  : `~${queueEntry.position * 4}–${queueEntry.position * 5} min estimated wait`}
              </p>
            </div>
          </div>
        )}

        {/* Progress stepper */}
        {!isCancelled && (
          <div className="rounded-2xl p-5 bg-white border border-neutral-100">
            <p className="text-xs font-black uppercase tracking-wider mb-5 text-neutral-500">Order Progress</p>
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isDone = stepIdx > idx;
              const isActive = stepIdx === idx;
              const isLast = idx === STEPS.length - 1;
              return (
                <div key={step.status} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 font-bold shadow-sm"
                      style={{
                        background: isDone ? '#ECFDF5' : isActive ? 'var(--shop-primary-12)' : '#F3F4F6',
                        color: isDone ? '#10B981' : isActive ? 'var(--shop-primary)' : '#D1D5DB',
                      }}
                    >
                      <Icon size={15} strokeWidth={2.5} />
                    </div>
                    {!isLast && (
                      <div
                        className="w-0.5 my-1"
                        style={{ height: 28, background: isDone ? '#10B981' : '#E5E7EB', opacity: isDone ? 0.6 : 1 }}
                      />
                    )}
                  </div>
                  <div className={`${!isLast ? 'pb-2' : ''} pt-1`}>
                    <p className="font-bold text-sm leading-tight" style={{ color: isDone ? '#10B981' : isActive ? 'var(--shop-primary)' : '#D1D5DB' }}>
                      {step.label}
                    </p>
                    <p className="text-xs text-neutral-600 mt-0.5">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Cancelled */}
        {isCancelled && (
          <div className="rounded-2xl p-6 text-center bg-red-50 border-1.5 border-red-200">
            <div style={{ fontSize: 40 }} className="mb-3">❌</div>
            <p className="font-bold text-red-600 text-lg">Order Cancelled</p>
            <p className="text-sm mt-2 text-red-500">Please contact the shop for assistance.</p>
          </div>
        )}

        {/* Items summary */}
        <div className="rounded-2xl overflow-hidden bg-white border border-neutral-100">
          <div className="px-5 pt-4 pb-3 border-b border-neutral-100">
            <p className="text-xs font-black uppercase tracking-wider text-neutral-500">Your Items</p>
          </div>
          <div className="p-5 space-y-2.5 text-sm">
            {order.order_items?.map((item) => (
              <div key={item.id} className="flex justify-between">
                <span className="text-neutral-600">
                  {item.menu_items?.name || 'Item'}{item.variant ? ` (${item.variant})` : ''} × {item.quantity}
                </span>
                <span className="font-bold text-neutral-900">{fmt(item.unit_price * item.quantity)}</span>
              </div>
            ))}
            <div className="h-px bg-neutral-100" />
            <div className="flex justify-between font-bold pt-1">
              <span className="text-neutral-900">Total</span>
              <span style={{ color: 'var(--shop-primary)' }}>{fmt(order.total_amount)}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
