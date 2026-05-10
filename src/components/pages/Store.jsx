// src/components/pages/Store.jsx
// ✅ UPDATED: Uses Firebase Firestore instead of localStorage

import { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, orderBy, query, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase/config';
import StoreHeader from '../views/homeViews/StoreHeader';
import StoreFilters from '../views/homeViews/StoreFilters';
import StoreGrid from '../views/homeViews/StoreGrid';
import StoreStats from '../views/homeViews/StoreStats';
import { CATEGORIES, SORT_OPTIONS } from '../../data/products';

const Store = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', category: 'All', sort: 'default', stock: 'all' });
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '', category: 'Laptops', price: '', stock: '',
    rating: '', description: '', image: '💻', tags: '', featured: false
  });

  // Fetch all products from Firestore
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setProducts(data);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  // Client-side filter and sort
  const getFiltered = () => {
    let result = [...products];
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }
    if (filters.category !== 'All') result = result.filter(p => p.category === filters.category);
    if (filters.stock === 'instock') result = result.filter(p => p.stock > 0);
    if (filters.stock === 'low') result = result.filter(p => p.stock > 0 && p.stock <= 10);
    switch (filters.sort) {
      case 'price-asc': result.sort((a, b) => a.price - b.price); break;
      case 'price-desc': result.sort((a, b) => b.price - a.price); break;
      case 'rating-desc': result.sort((a, b) => b.rating - a.rating); break;
      case 'name-asc': result.sort((a, b) => a.name.localeCompare(b.name)); break;
      default: break;
    }
    return result;
  };

  const openAdd = () => {
    setEditProduct(null);
    setForm({ name: '', category: 'Laptops', price: '', stock: '', rating: '', description: '', image: '💻', tags: '', featured: false });
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditProduct(p);
    setForm({
      name: p.name, category: p.category, price: p.price,
      stock: p.stock, rating: p.rating, description: p.description,
      image: p.image, tags: Array.isArray(p.tags) ? p.tags.join(', ') : '',
      featured: p.featured || false,
    });
    setShowModal(true);
  };

  // CREATE or UPDATE in Firestore
  const handleSave = async () => {
    if (!form.name.trim() || !form.price || !form.description.trim()) return;
    setSaving(true);
    const productData = {
      name: form.name.trim(),
      category: form.category,
      price: parseFloat(form.price),
      stock: parseInt(form.stock) || 0,
      rating: parseFloat(form.rating) || 4.5,
      description: form.description.trim(),
      image: form.image || '📦',
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
      featured: form.featured,
    };
    try {
      if (editProduct) {
        // UPDATE existing document
        await updateDoc(doc(db, 'products', editProduct.id), { ...productData, updatedAt: serverTimestamp() });
        setProducts(prev => prev.map(p => p.id === editProduct.id ? { ...p, ...productData } : p));
      } else {
        // CREATE new document
        const docRef = await addDoc(collection(db, 'products'), { ...productData, createdAt: serverTimestamp() });
        setProducts(prev => [{ id: docRef.id, ...productData }, ...prev]);
      }
      setShowModal(false);
    } catch (err) {
      alert('Failed to save: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  // DELETE from Firestore
  const handleDelete = async (id) => {
    try {
      await deleteDoc(doc(db, 'products', id));
      setProducts(prev => prev.filter(p => p.id !== id));
      setShowDeleteConfirm(null);
    } catch (err) {
      alert('Failed to delete: ' + err.message);
    }
  };

  const filtered = getFiltered();
  const totalValue = products.reduce((s, p) => s + (p.price * p.stock), 0);

  return (
    <main>
      <StoreHeader onAdd={openAdd} onReset={fetchProducts} count={products.length} />

      <section className="section" style={{ paddingTop: '2rem' }}>
        <div className="container">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--muted)' }}>
              🔄 Loading products from Firestore...
            </div>
          ) : (
            <>
              <StoreStats products={products} totalValue={totalValue} />
              <StoreFilters filters={filters} setFilters={setFilters} categories={CATEGORIES} sortOptions={SORT_OPTIONS} />
              <p className="results-info" style={{ marginBottom: '1rem' }}>
                Showing <strong>{filtered.length}</strong> of <strong>{products.length}</strong> products
              </p>
              <StoreGrid products={filtered} onEdit={openEdit} onDelete={(id) => setShowDeleteConfirm(id)} />
            </>
          )}
        </div>
      </section>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">{editProduct ? '✏️ Edit Product' : '➕ Add Product'}</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="modal-form">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Product Name *</label>
                  <input className="form-control" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. MacBook Pro" />
                </div>
                <div className="form-group">
                  <label className="form-label">Icon (Emoji)</label>
                  <input className="form-control" value={form.image} onChange={e => setForm(f => ({ ...f, image: e.target.value }))} placeholder="💻" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select className="form-control" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                    {['Laptops', 'Phones', 'Audio', 'Accessories', 'Gaming'].map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Price (USD) *</label>
                  <input className="form-control" type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} placeholder="999" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Stock</label>
                  <input className="form-control" type="number" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))} placeholder="10" />
                </div>
                <div className="form-group">
                  <label className="form-label">Rating (0–5)</label>
                  <input className="form-control" type="number" step="0.1" min="0" max="5" value={form.rating} onChange={e => setForm(f => ({ ...f, rating: e.target.value }))} placeholder="4.5" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea className="form-control" rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Product description..." />
              </div>
              <div className="form-group">
                <label className="form-label">Tags (comma separated)</label>
                <input className="form-control" value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} placeholder="apple, laptop, premium" />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem' }}>
                <input type="checkbox" id="featured" checked={form.featured} onChange={e => setForm(f => ({ ...f, featured: e.target.checked }))} />
                <label htmlFor="featured" style={{ color: 'var(--muted)', fontSize: '0.9rem', cursor: 'pointer' }}>Mark as Featured</label>
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button className="btn btn-primary w-full" style={{ justifyContent: 'center' }} onClick={handleSave} disabled={saving}>
                  {saving ? '⏳ Saving...' : editProduct ? '💾 Save Changes' : '➕ Add Product'}
                </button>
                <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {showDeleteConfirm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowDeleteConfirm(null)}>
          <div className="modal" style={{ maxWidth: '380px', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
            <h3 style={{ marginBottom: '0.5rem', fontFamily: 'var(--font-display)' }}>Delete Product?</h3>
            <p style={{ color: 'var(--muted)', marginBottom: '1.5rem' }}>This will permanently delete it from Firestore.</p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button className="btn btn-danger" onClick={() => handleDelete(showDeleteConfirm)}>Yes, Delete</button>
              <button className="btn btn-outline" onClick={() => setShowDeleteConfirm(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default Store;
