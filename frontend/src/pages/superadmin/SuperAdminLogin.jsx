import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { verifySuperAdmin } from '../../services/api';
import Spinner from '../../components/Spinner';

export default function SuperAdminLogin() {
  const navigate = useNavigate();
  const [secret, setSecret] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await verifySuperAdmin(secret);
      localStorage.setItem('super_admin_token', secret);
      navigate('/super-admin/dashboard');
    } catch {
      setError('Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg)' }}>
      <div className="w-full max-w-sm">
        {/* Icon */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: 'var(--text)', color: 'var(--surface)' }}>
            <Lock size={24} />
          </div>
          <h1 className="font-display font-bold text-2xl" style={{ color: 'var(--text)' }}>Platform Admin</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Restricted access — platform owner only</p>
        </div>

        <div className="card p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl text-sm" style={{ background: 'var(--error-bg)', color: 'var(--error)' }}>
                {error}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Secret Password</label>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'}
                  value={secret}
                  onChange={(e) => setSecret(e.target.value)}
                  placeholder="Enter super admin secret"
                  className="input pr-10"
                  required
                />
                <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }}>
                  {show ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn btn-full btn-lg text-white" style={{ background: 'var(--text)' }}>
              {loading && <Spinner size={17} />}
              {loading ? 'Verifying…' : 'Access Platform Admin'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
