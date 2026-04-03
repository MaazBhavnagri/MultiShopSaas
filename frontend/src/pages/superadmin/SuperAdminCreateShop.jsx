import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Store, User, Palette, Phone, MapPin, AlertCircle } from 'lucide-react';
import { createSuperAdminShop } from '../../services/api';
import Spinner from '../../components/Spinner';
import toast from 'react-hot-toast';

const schema = z.object({
  shop: z.object({
    name: z.string().min(2, 'Min 2 chars').max(100),
    slug: z.string().min(2).max(50).regex(/^[a-z0-9-]+$/, 'Only lowercase, numbers, hyphens'),
    description: z.string().max(500).optional(),
    address: z.string().max(300).optional(),
    phone: z.string().max(20).optional(),
    logo_url: z.string().url('Must be valid URL').optional().or(z.literal('')),
    primary_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#FF6B6B'),
  }),
  admin: z.object({
    email: z.string().email('Valid email required'),
    password: z.string().min(8, 'Min 8 characters'),
  }),
});

function Field({ label, icon: Icon, error, children, hint }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1.5 flex items-center gap-1.5" style={{ color: 'var(--text)' }}>
        {Icon && <Icon size={13} />} {label}
      </label>
      {children}
      {hint && !error && <p className="text-xs mt-1" style={{ color: 'var(--text-light)' }}>{hint}</p>}
      {error && (
        <p className="text-xs mt-1 flex items-center gap-1" style={{ color: 'var(--error)' }}>
          <AlertCircle size={11} /> {error.message}
        </p>
      )}
    </div>
  );
}

export default function SuperAdminCreateShop() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [previewColor, setPreviewColor] = useState('#FF6B6B');

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { shop: { primary_color: '#FF6B6B' }, admin: { } },
  });

  const slugVal = watch('shop.slug', '');

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await createSuperAdminShop(data);
      toast.success(`Shop "${data.shop.name}" created!`);
      navigate('/super-admin/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create shop');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <header className="px-6 py-4 flex items-center gap-3" style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
        <Link to="/super-admin/dashboard" className="btn btn-secondary btn-sm p-2">
          <ArrowLeft size={16} />
        </Link>
        <div>
          <h1 className="font-display font-bold text-xl" style={{ color: 'var(--text)' }}>Create New Shop</h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Set up shop + admin in one step</p>
        </div>
      </header>

      <main className="p-6 max-w-2xl mx-auto">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Shop details */}
          <div className="card p-5 space-y-4">
            <h2 className="font-display font-semibold flex items-center gap-2 text-base" style={{ color: 'var(--text)' }}>
              <Store size={16} style={{ color: 'var(--shop-primary)' }} /> Shop Details
            </h2>

            <div className="grid grid-cols-2 gap-4">
              <Field label="Shop Name" error={errors.shop?.name}>
                <input {...register('shop.name')} placeholder="e.g. HaveMore Ice Cream" className={`input ${errors.shop?.name ? 'error' : ''}`} />
              </Field>
              <Field label="URL Slug" hint={`URL: /${slugVal || 'your-slug'}`} error={errors.shop?.slug}>
                <input {...register('shop.slug')} placeholder="e.g. havemore" className={`input ${errors.shop?.slug ? 'error' : ''}`} />
              </Field>
            </div>

            <Field label="Description (optional)">
              <textarea {...register('shop.description')} rows={2} placeholder="Short description of the shop" className="input resize-none" />
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field label="Address" icon={MapPin}>
                <input {...register('shop.address')} placeholder="Street, City" className="input" />
              </Field>
              <Field label="Phone" icon={Phone}>
                <input {...register('shop.phone')} placeholder="+91 98765 43210" className="input" />
              </Field>
            </div>

            <Field label="Logo URL (optional)">
              <input {...register('shop.logo_url')} placeholder="https://..." className="input" />
            </Field>

            <Field label="Brand Color" icon={Palette}>
              <div className="flex gap-3 items-center">
                <input
                  type="color"
                  value={previewColor}
                  onChange={(e) => { setPreviewColor(e.target.value); setValue('shop.primary_color', e.target.value); }}
                  className="h-11 w-14 rounded-xl cursor-pointer border p-1"
                  style={{ borderColor: 'var(--border)' }}
                />
                <input {...register('shop.primary_color')} value={previewColor} readOnly className="input flex-1 font-mono text-sm uppercase" />
                <div className="w-10 h-10 rounded-xl flex-shrink-0" style={{ background: previewColor }} />
              </div>
            </Field>
          </div>

          {/* Admin account */}
          <div className="card p-5 space-y-4">
            <h2 className="font-display font-semibold flex items-center gap-2 text-base" style={{ color: 'var(--text)' }}>
              <User size={16} style={{ color: 'var(--shop-primary)' }} /> Admin Account
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Admin Email" error={errors.admin?.email}>
                <input {...register('admin.email')} type="email" placeholder="admin@shop.com" className={`input ${errors.admin?.email ? 'error' : ''}`} />
              </Field>
              <Field label="Admin Password" error={errors.admin?.password} hint="Min 8 characters">
                <input {...register('admin.password')} type="password" placeholder="Strong password" className={`input ${errors.admin?.password ? 'error' : ''}`} />
              </Field>
            </div>
            <div className="p-3 rounded-xl text-xs" style={{ background: 'var(--warning-bg)', color: 'var(--warning)' }}>
              ⚠️ Save credentials now — password cannot be recovered later.
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary btn-full btn-lg">
            {loading && <Spinner size={17} />}
            {loading ? 'Creating…' : 'Create Shop + Admin Account'}
          </button>
        </form>
      </main>
    </div>
  );
}
