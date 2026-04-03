import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Phone, MapPin, Banknote, CreditCard, Apple, AlertCircle, ChevronRight, Plus } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import { useShop } from '../../context/ShopContext';
import { createOrder, createPaymentOrder, verifyPayment } from '../../services/api';
import Spinner from '../../components/Spinner';
import toast from 'react-hot-toast';

const schema = z.object({
  customer_name: z.string().min(1, 'Name is required'),
  customer_phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
  payment_method: z.enum(['counter', 'online']),
});

function fmt(n) { return `₹${Number(n).toFixed(0)}`; }

const PAYMENT_OPTIONS = [
  { value: 'online', label: 'Razorpay', desc: 'UPI / Cards / Wallets', icon: CreditCard, color: '#2563EB' },
  { value: 'counter', label: 'Pay at Counter', desc: 'Cash / UPI on pickup', icon: Banknote, color: '#10B981' },
];

function PaymentCard({ option, selected, onSelect }) {
  const Icon = option.icon;
  const isSelected = selected === option.value;
  return (
    <button
      type="button"
      onClick={() => onSelect(option.value)}
      className="w-full flex items-center gap-3 p-3.5 rounded-2xl transition-all text-left"
      style={{
        background: '#fff',
        border: `1.5px solid ${isSelected ? 'var(--shop-primary)' : '#E5E7EB'}`,
        outline: 'none',
      }}
    >
      {/* Icon badge */}
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: option.color + '15', color: option.color }}
      >
        <Icon size={18} strokeWidth={1.8} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm" style={{ color: '#1F2937' }}>{option.label}</p>
        <p className="text-xs" style={{ color: '#9CA3AF' }}>{option.desc}</p>
      </div>
      {/* Radio dot */}
      <div
        className="w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0"
        style={{ borderColor: isSelected ? 'var(--shop-primary)' : '#D1D5DB' }}
      >
        {isSelected && (
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: 'var(--shop-primary)' }} />
        )}
      </div>
    </button>
  );
}

export default function CheckoutPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { shop } = useShop();
  const { items, shopId, getTotalAmount, clearCart } = useCartStore();
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { payment_method: 'counter' },
  });

  const paymentMethod = watch('payment_method');
  const subtotal = getTotalAmount();
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + tax;

  if (items.length === 0) { navigate(`/${slug}`); return null; }

  const loadRazorpay = () =>
    new Promise((res) => {
      if (window.Razorpay) return res(true);
      const s = document.createElement('script');
      s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.onload = () => res(true); s.onerror = () => res(false);
      document.body.appendChild(s);
    });

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const order = await createOrder({
        shop_id: shopId,
        customer_name: data.customer_name,
        customer_phone: data.customer_phone,
        payment_method: data.payment_method,
        items: items.map((i) => ({
          menu_item_id: i.menu_item_id,
          quantity: i.quantity,
          variant: i.variant || null,
          unit_price: i.unit_price,
        })),
        total_amount: total,
      });

      if (data.payment_method === 'online') {
        const loaded = await loadRazorpay();
        if (!loaded) { toast.error('Payment gateway unavailable'); setSubmitting(false); return; }
        const po = await createPaymentOrder({ order_id: order.id, amount: Math.round(total * 100) });
        if (po.mock) {
          await verifyPayment({ razorpay_order_id: po.id, razorpay_payment_id: `pay_mock_${Date.now()}`, razorpay_signature: 'mock', order_id: order.id });
          clearCart(); navigate(`/${slug}/order/${order.id}`); return;
        }
        const rzp = new window.Razorpay({
          key: po.key, amount: po.amount, currency: po.currency || 'INR',
          name: shop?.name, description: `Order #${order.token_number}`,
          order_id: po.id,
          handler: async (resp) => {
            await verifyPayment({ razorpay_order_id: resp.razorpay_order_id, razorpay_payment_id: resp.razorpay_payment_id, razorpay_signature: resp.razorpay_signature, order_id: order.id });
            clearCart(); navigate(`/${slug}/order/${order.id}`);
          },
          prefill: { name: data.customer_name, contact: data.customer_phone },
          theme: { color: shop?.settings?.primary_color || '#FF6B6B' },
          modal: { ondismiss: () => setSubmitting(false) },
        });
        rzp.open(); return;
      }

      clearCart(); navigate(`/${slug}/order/${order.id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
      setSubmitting(false);
    }
  };

  return (
    <div style={{ background: '#F8FAFC', minHeight: '100vh', paddingBottom: 120 }}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="px-4 pt-4 space-y-4 max-w-lg mx-auto">
          <h1 className="font-display font-bold text-xl" style={{ color: '#1F2937' }}>Checkout</h1>

          {/* Delivery Info */}
          <div className="rounded-2xl overflow-hidden" style={{ background: '#fff', border: '1px solid #E5E7EB' }}>
            <div className="px-4 py-3" style={{ borderBottom: '1px solid #F3F4F6' }}>
              <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: '#9CA3AF' }}>Your Details</p>
            </div>
            <div className="p-4 space-y-3">
              {/* Name */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold mb-1.5" style={{ color: '#6B7280' }}>
                  <User size={12} /> Full Name
                </label>
                <input
                  {...register('customer_name')}
                  placeholder="Enter your name"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm outline-none transition-all"
                  style={{
                    background: '#F9FAFB',
                    border: `1.5px solid ${errors.customer_name ? '#EF4444' : '#E5E7EB'}`,
                    color: '#1F2937',
                  }}
                />
                {errors.customer_name && (
                  <p className="flex items-center gap-1 text-xs mt-1" style={{ color: '#EF4444' }}>
                    <AlertCircle size={10} /> {errors.customer_name.message}
                  </p>
                )}
              </div>
              {/* Phone */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold mb-1.5" style={{ color: '#6B7280' }}>
                  <Phone size={12} /> Mobile Number
                </label>
                <input
                  {...register('customer_phone')}
                  placeholder="10-digit number"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm outline-none transition-all"
                  style={{
                    background: '#F9FAFB',
                    border: `1.5px solid ${errors.customer_phone ? '#EF4444' : '#E5E7EB'}`,
                    color: '#1F2937',
                  }}
                />
                {errors.customer_phone && (
                  <p className="flex items-center gap-1 text-xs mt-1" style={{ color: '#EF4444' }}>
                    <AlertCircle size={10} /> {errors.customer_phone.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="rounded-2xl overflow-hidden" style={{ background: '#fff', border: '1px solid #E5E7EB' }}>
            <div className="px-4 py-3" style={{ borderBottom: '1px solid #F3F4F6' }}>
              <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: '#9CA3AF' }}>Payment Method</p>
            </div>
            <div className="p-3 space-y-2">
              {PAYMENT_OPTIONS.map((opt) => (
                <PaymentCard
                  key={opt.value}
                  option={opt}
                  selected={paymentMethod}
                  onSelect={(v) => setValue('payment_method', v)}
                />
              ))}
              <button
                type="button"
                className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium"
                style={{ color: 'var(--shop-primary)', background: 'var(--shop-primary-12)' }}
              >
                <Plus size={14} /> Add Payment Method
              </button>
            </div>
          </div>

          {/* Delivery address (pickup note) */}
          <div
            className="flex items-start gap-3 p-4 rounded-2xl"
            style={{ background: '#fff', border: '1px solid #E5E7EB' }}
          >
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: 'var(--shop-primary-12)', color: 'var(--shop-primary)' }}
            >
              <MapPin size={16} />
            </div>
            <div>
              <p className="font-semibold text-sm" style={{ color: '#1F2937' }}>Pickup at {shop?.name}</p>
              <p className="text-xs mt-0.5" style={{ color: '#9CA3AF' }}>
                {shop?.address || 'Show your token number to collect'}
              </p>
            </div>
          </div>

          {/* Order Summary */}
          <div className="rounded-2xl overflow-hidden" style={{ background: '#fff', border: '1px solid #E5E7EB' }}>
            <div className="px-4 py-3" style={{ borderBottom: '1px solid #F3F4F6' }}>
              <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: '#9CA3AF' }}>Order Summary</p>
            </div>
            <div className="p-4 space-y-2.5">
              {items.map((item) => (
                <div key={`${item.menu_item_id}_${item.variant}`} className="flex justify-between text-sm">
                  <span style={{ color: '#6B7280' }}>
                    {item.name}{item.variant ? ` (${item.variant})` : ''} × {item.quantity}
                  </span>
                  <span style={{ color: '#1F2937', fontWeight: 500 }}>{fmt(item.unit_price * item.quantity)}</span>
                </div>
              ))}
              <div className="h-px" style={{ background: '#F3F4F6' }} />
              {[['Sub Total', fmt(subtotal)], ['Tax (5%)', fmt(tax)]].map(([l, v]) => (
                <div key={l} className="flex justify-between text-sm">
                  <span style={{ color: '#6B7280' }}>{l}</span>
                  <span style={{ color: '#1F2937', fontWeight: 500 }}>{v}</span>
                </div>
              ))}
              <div className="h-px" style={{ background: '#F3F4F6' }} />
              <div className="flex justify-between">
                <span className="font-bold text-sm" style={{ color: '#1F2937' }}>Total Amount</span>
                <span className="font-bold text-base" style={{ color: 'var(--shop-primary)' }}>{fmt(total)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Pay Now CTA */}
        <div
          className="fixed bottom-0 left-0 right-0 px-4 py-4 safe-bottom"
          style={{ background: 'rgba(248,250,252,0.95)', backdropFilter: 'blur(12px)', borderTop: '1px solid #E5E7EB' }}
        >
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 rounded-2xl font-bold text-white text-base shadow-sm flex items-center justify-center gap-2 transition-opacity hover:opacity-92 disabled:opacity-60"
            style={{ background: '#1F2937' }}
          >
            {submitting && <Spinner size={18} />}
            {submitting ? 'Processing…' : paymentMethod === 'online' ? `Pay ${fmt(total)}` : `Pay Now — ${fmt(total)}`}
          </button>
        </div>
      </form>
    </div>
  );
}
