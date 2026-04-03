import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import Spinner from '../../components/Spinner';
import toast from 'react-hot-toast';

export default function AdminLogin() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const ok = await login(data.email, data.password);
      if (ok) {
        navigate('/admin/dashboard');
      } else {
        const errorMsg = useAuthStore.getState().error || 'Invalid credentials';
        toast.error(errorMsg);
      }
    } catch {
      toast.error('Login failed. Check credentials.');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg)' }}>
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: 'var(--shop-primary)' }}>
            <Lock size={24} className="text-white" />
          </div>
          <h1 className="font-display font-bold text-2xl" style={{ color: 'var(--text)' }}>Admin Login</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Sign in to manage your shop</p>
        </div>

        <div className="card p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Email</label>
              <input
                {...register('email', { required: true })}
                type="email"
                placeholder="admin@shop.com"
                autoComplete="email"
                className={`input ${errors.email ? 'error' : ''}`}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Password</label>
              <div className="relative">
                <input
                  {...register('password', { required: true })}
                  type={show ? 'text' : 'password'}
                  placeholder="Your password"
                  autoComplete="current-password"
                  className={`input pr-10 ${errors.password ? 'error' : ''}`}
                />
                <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }}>
                  {show ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary btn-full btn-lg mt-2">
              {loading && <Spinner size={17} />}
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
