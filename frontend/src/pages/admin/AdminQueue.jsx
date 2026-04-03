import { useEffect, useState, useCallback } from 'react';
import { Bell, Users, ChevronRight, CheckCheck } from 'lucide-react';
import { getAdminQueue, advanceQueue } from '../../services/api';
import { supabase } from '../../services/supabase';
import Spinner from '../../components/Spinner';
import toast from 'react-hot-toast';

export default function AdminQueue() {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [advancing, setAdvancing] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await getAdminQueue();
      setQueue(data || []);
    } catch { toast.error('Failed to load queue'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  // Realtime
  useEffect(() => {
    if (!supabase) return;
    const ch = supabase.channel('admin-queue')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'queue' }, load)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, load)
      .subscribe();
    return () => supabase.removeChannel(ch);
  }, [load]);

  const handleAdvance = async () => {
    setAdvancing(true);
    try {
      const res = await advanceQueue();
      toast.success(res.message || 'Queue advanced');
      load();
    } catch { toast.error('Failed to advance queue'); }
    finally { setAdvancing(false); }
  };

  const serving = queue.find((q) => q.status === 'serving');
  const waiting = queue.filter((q) => q.status === 'waiting');

  if (loading) return <div className="flex justify-center py-20"><Spinner size={32} /></div>;

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl" style={{ color: 'var(--text)' }}>Live Queue</h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{waiting.length} waiting</p>
        </div>
        <button onClick={handleAdvance} disabled={advancing || waiting.length === 0} className="btn btn-primary">
          {advancing ? <Spinner size={16} /> : <Bell size={16} />}
          Call Next
        </button>
      </div>

      {/* Now Serving */}
      <div
        className="card p-6 text-center"
        style={{ borderColor: serving ? 'var(--success)' : 'var(--border)', borderWidth: serving ? 2 : 1 }}
      >
        <div className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--text-muted)' }}>NOW SERVING</div>
        {serving ? (
          <>
            <div className="font-display font-black" style={{ fontSize: '80px', lineHeight: 1, color: 'var(--success)' }}>
              #{String(serving.orders?.token_number).padStart(3, '0')}
            </div>
            <div className="font-semibold text-lg mt-1" style={{ color: 'var(--text)' }}>{serving.orders?.customer_name}</div>
            <div className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>₹{serving.orders?.total_amount}</div>
            <div className="flex gap-2 justify-center mt-5">
              <button onClick={load} className="btn btn-secondary btn-sm">Refresh</button>
            </div>
          </>
        ) : (
          <div className="py-6">
            <CheckCheck size={40} className="mx-auto mb-2" style={{ color: 'var(--text-light)' }} />
            <p style={{ color: 'var(--text-muted)' }}>No one being served</p>
          </div>
        )}
      </div>

      {/* Waiting list */}
      <div className="card overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
          <Users size={16} style={{ color: 'var(--shop-primary)' }} />
          <h2 className="font-display font-semibold" style={{ color: 'var(--text)' }}>Waiting ({waiting.length})</h2>
        </div>
        {waiting.length === 0 ? (
          <div className="p-8 text-center" style={{ color: 'var(--text-muted)' }}>Queue is empty — all caught up! 🎉</div>
        ) : (
          <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
            {waiting.map((entry, idx) => (
              <div key={entry.id} className="flex items-center gap-4 px-5 py-3.5">
                {/* Position badge */}
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0"
                  style={idx === 0 ? { background: 'var(--shop-primary)', color: '#fff' } : { background: 'var(--surface-2)', color: 'var(--text-muted)' }}
                >
                  {entry.position}
                </div>
                {/* Token */}
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                  style={{ background: 'var(--shop-primary)', opacity: idx === 0 ? 1 : 0.75 }}
                >
                  #{entry.orders?.token_number}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm" style={{ color: 'var(--text)' }}>{entry.orders?.customer_name}</div>
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {entry.orders?.payment_method === 'online' ? '💳 Paid' : '💵 Pay at counter'} · ₹{entry.orders?.total_amount}
                  </div>
                </div>
                {idx === 0 && (
                  <span className="text-xs font-semibold" style={{ color: 'var(--shop-primary)' }}>Next</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
