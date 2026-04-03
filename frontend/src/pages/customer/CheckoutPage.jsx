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
      className="w-full flex items-center gap-4 p-4 rounded-2xl transition-all text-left"
      style={{
        background: '#fff',
        border: `1.5px solid ${isSelected ? 'var(--shop-primary)' : '#E5E7EB'}`,
        outline: 'none',
      }}
    >
      {/* Icon badge */}
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 font-bold shadow-sm"
        style={{ background: option.color + '15', color: option.color }}
      >
        <Icon size={20} strokeWidth={2} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-bold text-sm text-neutral-900">{option.label}</p>
        <p className="text-xs text-neutral-500 font-medium mt-0.5">{option.desc}</p>
      </div>
      {/* Radio dot */}
      <div
        className="w-5 h-5 rounded-full border-2.5 flex items-center justify-center flex-shrink-0"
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
    <div style={{ background: '#F8FAFC', minHeight: '100vh', paddingBottom: 140 }}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="px-6 pt-6 space-y-5 max-w-xl mx-auto">
          <h1 className="font-display font-black text-2xl text-neutral-900">Checkout</h1>

          {/* Delivery Info */}
          <div className="rounded-2xl overflow-hidden bg-white border border-neutral-100">
            <div className="px-5 py-4 border-b border-neutral-100 bg-neutral-50">
              <p className="text-xs font-black uppercase tracking-wider text-neutral-500">Your Details</p>
            </div>
            <div className="p-5 space-y-4">
              {/* Name */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold mb-2 text-neutral-700 uppercase tracking-wide">
                  <User size={12} /> Full Name
                </label>
                <input
                  {...register('customer_name')}
                  placeholder="Enter your name"
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all bg-neutral-50 border-1.5 border-neutral-200 text-neutral-900 placeholder-neutral-400 font-medium"
                  style={{
                    borderColor: errors.customer_name ? '#EF4444' : '#E5E7EB',
                  }}
                />
                {errors.customer_name && (
                  <p className="flex items-center gap-1 text-xs mt-2 text-red-600 font-semibold">
                    <AlertCircle size={12} /> {errors.customer_name.message}
                  </p>
                )}
              </div>
              {/* Phone */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold mb-2 text-neutral-700 uppercase tracking-wide">
                  <Phone size={12} /> Mobile Number
                </label>
                <input
                  {...register('customer_phone')}
                  placeholder="10-digit number"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all bg-neutral-50 border-1.5 border-neutral-200 text-neutral-900 placeholder-neutral-400 font-medium"
                  style={{
                    borderColor: errors.customer_phone ? '#EF4444' : '#E5E7EB',
                  }}
                />
                {errors.customer_phone && (
                  <p className="flex items-center gap-1 text-xs mt-2 text-red-600 font-semibold">
                    <AlertCircle size={12} /> {errors.customer_phone.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="rounded-2xl overflow-hidden bg-white border border-neutral-100">
            <div className="px-5 py-4 border-b border-neutral-100 bg-neutral-50">
              <p className="text-xs font-black uppercase tracking-wider text-neutral-500">Payment Method</p>
            </div>
            <div className="p-4 space-y-3">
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
                className="w-full flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-bold transition-all"
                style={{ color: 'var(--shop-primary)', background: 'var(--shop-primary-12)' }}
              >
                <Plus size={15} /> Add Payment Method
              </button>
            </div>
          </div>

          {/* Delivery address (pickup note) */}
          <div
            className="flex items-start gap-4 p-5 rounded-2xl bg-white border border-neutral-100"
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 font-bold shadow-sm"
              style={{ background: 'var(--shop-primary-12)', color: 'var(--shop-primary)' }}
            >
              <MapPin size={17} strokeWidth={2.5} />
            </div>
            <div>
              <p className="font-bold text-sm text-neutral-900">Pickup at {shop?.name}</p>
              <p className="text-xs mt-1 text-neutral-600">
                {shop?.address || 'Show your token number to collect'}
              </p>
            </div>
          </div>

          {/* Order Summary */}
          <div className="rounded-2xl overflow-hidden bg-white border border-neutral-100">
            <div className="px-5 py-4 border-b border-neutral-100 bg-neutral-50">
              <p className="text-xs font-black uppercase tracking-wider text-neutral-500">Order Summary</p>
            </div>
            <div className="p-5 space-y-3">
              {items.map((item) => (
                <div key={`${item.menu_item_id}_${item.variant}`} className="flex justify-between text-sm font-medium">
                  <span className="text-neutral-600">
                    {item.name}{item.variant ? ` (${item.variant})` : ''} × {item.quantity}
                  </span>
                  <span className="text-neutral-900">{fmt(item.unit_price * item.quantity)}</span>
                </div>
              ))}
              <div className="h-px bg-neutral-100" />
              {[['Sub Total', fmt(subtotal)], ['Tax (5%)', fmt(tax)]].map(([l, v]) => (
                <div key={l} className="flex justify-between text-sm">
                  <span className="text-neutral-600">{l}</span>
                  <span className="font-semibold text-neutral-900">{v}</span>
                </div>
              ))}
              <div className="h-px bg-neutral-100" />
              <div className="flex justify-between">
                <span className="font-bold text-sm text-neutral-900">Total Amount</span>
                <span className="font-black text-base" style={{ color: 'var(--shop-primary)' }}>{fmt(total)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Pay Now CTA */}
        <div
          className="fixed bottom-0 left-0 right-0 px-6 py-4 safe-bottom"
          style={{ background: 'rgba(248,250,252,0.95)', backdropFilter: 'blur(12px)', borderTop: '1px solid #E5E7EB' }}
        >
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 rounded-2xl font-bold text-white text-base shadow-lg hover:shadow-xl flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-60"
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
