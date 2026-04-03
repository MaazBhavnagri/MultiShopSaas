import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Eye, EyeOff, Tag, ChevronDown, ChevronRight } from 'lucide-react';
import {
  getAdminMenu, getAdminCategories, createMenuItem, updateMenuItem,
  deleteMenuItem, createCategory,
} from '../../services/api';
import Modal from '../../components/Modal';
import Spinner from '../../components/Spinner';
import toast from 'react-hot-toast';

function fmt(n) { return `₹${Number(n).toFixed(0)}`; }

function ItemForm({ item, categories, onSave, onClose }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    name: item?.name || '',
    description: item?.description || '',
    price: item?.price || '',
    category_id: item?.category_id || categories[0]?.id || '',
    image_url: item?.image_url || '',
    is_available: item?.is_available ?? true,
  });

  const mutation = useMutation({
    mutationFn: async (payload) => {
      if (item?.id) return await updateMenuItem(item.id, payload);
      return await createMenuItem(payload);
    },
    onSuccess: () => {
      toast.success(`Item ${item?.id ? 'updated' : 'created'}!`);
      // Invalidate menu completely to trigger background refetch
      queryClient.invalidateQueries({ queryKey: ['adminMenu'] });
      onSave();
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to save item');
    }
  });

  const handleSave = () => {
    if (!form.name || !form.price || !form.category_id) return toast.error('Name, price and category required');
    
    // Zod backend validation fails if an empty string is passed to `.url().optional().nullable()`.
    // We sanitize empty strings to null.
    const payload = {
      ...form,
      price: Number(form.price),
      image_url: form.image_url.trim() || null,
      description: form.description.trim() || null,
    };
    
    mutation.mutate(payload);
  };

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>Name *</label>
        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" placeholder="Item name" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>Category *</label>
        <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="input">
          {categories.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>Price (₹) *</label>
        <input type="number" min={0} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input" placeholder="0" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>Description</label>
        <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input resize-none" rows={2} placeholder="Short description" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>Image URL</label>
        <input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="input" placeholder="https://..." />
      </div>
      <label className="flex items-center gap-2 cursor-pointer">
        <input type="checkbox" checked={form.is_available} onChange={(e) => setForm({ ...form, is_available: e.target.checked })} />
        <span className="text-sm font-medium" style={{ color: 'var(--text)' }}>Available for ordering</span>
      </label>
      <div className="flex gap-2 pt-2">
        <button onClick={onClose} className="btn btn-secondary flex-1">Cancel</button>
        <button onClick={handleSave} disabled={mutation.isPending} className="btn btn-primary flex-1">
          {mutation.isPending && <Spinner size={14} />} {mutation.isPending ? 'Saving…' : 'Save Item'}
        </button>
      </div>
    </div>
  );
}

export default function AdminMenu() {
  const queryClient = useQueryClient();
  const [editItem, setEditItem] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [expanded, setExpanded] = useState({});
  const [newCat, setNewCat] = useState('');

  // 1. Fetch Categories using React Query
  const { data: categories = [], isLoading: catsLoading } = useQuery({
    queryKey: ['adminCategories'],
    queryFn: getAdminCategories,
  });

  // 2. Fetch Menu using React Query
  const { data: menu = [], isLoading: menuLoading } = useQuery({
    queryKey: ['adminMenu'],
    queryFn: getAdminMenu,
  });

  // Automatically expand the first category on initial load safely
  useEffect(() => {
    if (menu.length > 0 && Object.keys(expanded).length === 0) {
      setExpanded({ [menu[0].id]: true });
    }
  }, [menu, expanded]);

  // Loading state
  const loading = catsLoading || menuLoading;

  // --- Mutations ---

  const deleteMutation = useMutation({
    mutationFn: deleteMenuItem,
    onSuccess: () => {
      toast.success('Deleted');
      queryClient.invalidateQueries({ queryKey: ['adminMenu'] });
    },
    onError: () => toast.error('Failed to delete item')
  });

  const toggleAvailMutation = useMutation({
    mutationFn: (item) => updateMenuItem(item.id, { is_available: !item.is_available }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminMenu'] });
    },
    onError: () => toast.error('Failed to update availability')
  });

  const categoryMutation = useMutation({
    mutationFn: (name) => createCategory({ name, display_order: categories.length + 1 }),
    onSuccess: () => {
      toast.success('Category added');
      setNewCat('');
      queryClient.invalidateQueries({ queryKey: ['adminCategories'] });
    },
    onError: () => toast.error('Failed to add category')
  });

  // --- Handlers ---

  const handleDelete = (id) => {
    if (!confirm('Delete this item?')) return;
    deleteMutation.mutate(id);
  };

  const handleToggleAvail = (item) => {
    toggleAvailMutation.mutate(item);
  };

  const handleAddCategory = () => {
    if (!newCat.trim()) return;
    categoryMutation.mutate(newCat.trim());
  };

  const toggleExpand = (id) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl" style={{ color: 'var(--text)' }}>Menu</h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{categories.length} categories</p>
        </div>
        <button onClick={() => { setEditItem(null); setShowForm(true); }} className="btn btn-primary">
          <Plus size={16} /> Add Item
        </button>
      </div>

      {/* Add category inline */}
      <div className="card p-4 flex items-center gap-3">
        <Tag size={15} style={{ color: 'var(--text-muted)' }} />
        <input
          value={newCat}
          onChange={(e) => setNewCat(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
          placeholder="New category name (press Enter)"
          className="input flex-1"
          style={{ background: 'var(--surface-2)' }}
        />
        <button onClick={handleAddCategory} disabled={categoryMutation.isPending || !newCat.trim()} className="btn btn-secondary btn-sm">
          {categoryMutation.isPending ? <Spinner size={13} /> : 'Add'}
        </button>
      </div>

      {/* Menu by category */}
      {loading ? (
        <div className="flex justify-center py-16"><Spinner size={28} /></div>
      ) : menu.length === 0 ? (
        <div className="card p-10 text-center" style={{ color: 'var(--text-muted)' }}>
          No menu items yet. Add your first item!
        </div>
      ) : (
        <div className="space-y-3">
          {menu.map((cat) => (
            <div key={cat.id} className="card overflow-hidden">
              <button
                onClick={() => toggleExpand(cat.id)}
                className="w-full flex items-center justify-between px-5 py-4"
                style={{ background: 'var(--surface-2)' }}
              >
                <div className="flex items-center gap-2">
                  <span className="font-display font-semibold" style={{ color: 'var(--text)' }}>{cat.name}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'var(--surface-3)', color: 'var(--text-muted)' }}>
                    {cat.items.length}
                  </span>
                </div>
                {expanded[cat.id] ? <ChevronDown size={16} style={{ color: 'var(--text-muted)' }} /> : <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />}
              </button>

              {expanded[cat.id] && (
                <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
                  {cat.items.length === 0 ? (
                    <div className="px-5 py-4 text-sm" style={{ color: 'var(--text-muted)' }}>No items in this category.</div>
                  ) : (
                    cat.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-4 px-5 py-3.5">
                        {/* Thumb */}
                        <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0" style={{ background: 'var(--surface-2)' }}>
                          {item.image_url ? (
                            <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" loading="lazy" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xl">🍽️</div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm flex items-center gap-2" style={{ color: 'var(--text)' }}>
                            {item.name}
                            {!item.is_available && (
                              <span className="badge badge-cancelled text-xs">Unavailable</span>
                            )}
                          </div>
                          {item.description && <div className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{item.description}</div>}
                          <div className="font-semibold text-sm mt-0.5" style={{ color: 'var(--shop-primary)' }}>{fmt(item.price)}</div>
                        </div>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <button onClick={() => handleToggleAvail(item)} disabled={toggleAvailMutation.isPending} className="btn btn-ghost btn-sm p-1.5">
                            {item.is_available ? <Eye size={15} style={{ color: 'var(--success)' }} /> : <EyeOff size={15} style={{ color: 'var(--text-light)' }} />}
                          </button>
                          <button onClick={() => { setEditItem(item); setShowForm(true); }} className="btn btn-ghost btn-sm p-1.5">
                            <Pencil size={14} style={{ color: 'var(--info)' }} />
                          </button>
                          <button onClick={() => handleDelete(item.id)} disabled={deleteMutation.isPending} className="btn btn-ghost btn-sm p-1.5">
                            <Trash2 size={14} style={{ color: 'var(--error)' }} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title={editItem ? 'Edit Item' : 'Add Menu Item'}>
        <ItemForm
          item={editItem}
          categories={categories}
          onSave={() => { setShowForm(false); }}
          onClose={() => setShowForm(false)}
        />
      </Modal>
    </div>
  );
}
