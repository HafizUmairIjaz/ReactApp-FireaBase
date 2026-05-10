// src/components/pages/ProductDetail.jsx
// ✅ NEW: Dynamic route /store/:id — fetches single Firestore document

import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { doc, getDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../../firebase/config';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const docRef = doc(db, 'products', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProduct({ id: docSnap.id, ...docSnap.data() });
        } else {
          setNotFound(true);
        }
      } catch (err) {
        console.error('Error fetching product:', err);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Delete this product from Firestore?')) return;
    try {
      await deleteDoc(doc(db, 'products', id));
      navigate('/store');
    } catch (err) {
      alert('Delete failed: ' + err.message);
    }
  };

  if (loading) {
    return (
      <main>
        <div style={{ textAlign: 'center', padding: '6rem', color: 'var(--muted)' }}>
          🔄 Loading product...
        </div>
      </main>
    );
  }

  if (notFound) {
    return (
      <main>
        <div style={{ textAlign: 'center', padding: '6rem' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🔍</div>
          <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: '0.5rem' }}>Product Not Found</h2>
          <p style={{ color: 'var(--muted)', marginBottom: '1.5rem' }}>
            No document with ID: <code style={{ fontSize: '0.85rem' }}>{id}</code>
          </p>
          <Link to="/store" className="btn btn-primary">← Back to Store</Link>
        </div>
      </main>
    );
  }

  const stars = '★'.repeat(Math.floor(product.rating || 0)) + '☆'.repeat(5 - Math.floor(product.rating || 0));

  return (
    <main>
      <section className="section">
        <div className="container" style={{ maxWidth: '800px' }}>

          {/* Breadcrumb */}
          <div style={{ marginBottom: '2rem', color: 'var(--muted)', fontSize: '0.9rem' }}>
            <Link to="/" style={{ color: 'var(--muted)', textDecoration: 'none' }}>Home</Link>
            {' → '}
            <Link to="/store" style={{ color: 'var(--muted)', textDecoration: 'none' }}>Store</Link>
            {' → '}
            <span style={{ color: 'var(--accent)' }}>{product.name}</span>
          </div>

          {/* Product Card */}
          <div className="card" style={{ padding: '2.5rem', borderRadius: '20px' }}>
            <div style={{ display: 'flex', gap: '2.5rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>

              {/* Product Image */}
              <div style={{
                fontSize: '7rem', lineHeight: 1, background: 'var(--surface)',
                borderRadius: '16px', padding: '2rem', minWidth: '160px',
                textAlign: 'center', border: '1px solid var(--border)'
              }}>
                {product.image || '📦'}
                {product.featured && (
                  <div style={{
                    fontSize: '0.7rem', marginTop: '0.75rem', background: 'var(--accent)',
                    color: '#fff', padding: '0.2rem 0.6rem', borderRadius: '20px', fontWeight: 700
                  }}>
                    ⭐ FEATURED
                  </div>
                )}
              </div>

              {/* Product Info */}
              <div style={{ flex: 1, minWidth: '220px' }}>
                <div style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.4rem' }}>
                  {product.category}
                </div>
                <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', marginBottom: '0.75rem', lineHeight: 1.2 }}>
                  {product.name}
                </h1>
                <div style={{ color: 'var(--warning)', fontSize: '1.1rem', marginBottom: '0.25rem' }}>
                  {stars} <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>({product.rating})</span>
                </div>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent)', marginBottom: '0.5rem' }}>
                  ${product.price?.toLocaleString()} <span style={{ fontSize: '1rem', fontWeight: 400, color: 'var(--muted)' }}>USD</span>
                </div>
                <div style={{
                  display: 'inline-block', padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600, marginBottom: '1.25rem',
                  background: product.stock > 0 ? 'rgba(72,187,120,0.15)' : 'rgba(245,101,101,0.15)',
                  color: product.stock > 0 ? '#48bb78' : '#f56565',
                }}>
                  {product.stock > 0 ? `✅ In Stock (${product.stock} units)` : '❌ Out of Stock'}
                </div>

                <p style={{ color: 'var(--muted)', lineHeight: 1.7, marginBottom: '1.5rem' }}>
                  {product.description}
                </p>

                {/* Tags */}
                {product.tags && product.tags.length > 0 && (
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                    {product.tags.map(tag => (
                      <span key={tag} style={{
                        padding: '0.2rem 0.65rem', borderRadius: '20px', fontSize: '0.75rem',
                        background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--muted)'
                      }}>#{tag}</span>
                    ))}
                  </div>
                )}

                {/* Actions */}
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <button className="btn btn-primary" onClick={() => navigate(`/store?edit=${id}`)}>
                    ✏️ Edit Product
                  </button>
                  <button className="btn btn-danger" onClick={handleDelete}>
                    🗑️ Delete
                  </button>
                  <Link to="/store" className="btn btn-outline">← Back to Store</Link>
                </div>
              </div>
            </div>

            {/* Firestore Meta */}
            <div style={{
              marginTop: '2rem', padding: '1rem 1.25rem',
              background: 'var(--surface)', borderRadius: '10px',
              border: '1px solid var(--border)', fontSize: '0.82rem', color: 'var(--muted)'
            }}>
              <strong style={{ color: 'var(--text)' }}>Firestore Document ID:</strong>{' '}
              <code style={{ fontSize: '0.8rem', color: 'var(--accent)' }}>{product.id}</code>
              <span style={{ marginLeft: '1.5rem' }}>
                <strong style={{ color: 'var(--text)' }}>Route:</strong>{' '}
                <code style={{ fontSize: '0.8rem' }}>/store/{product.id}</code>
              </span>
            </div>
          </div>

        </div>
      </section>
    </main>
  );
};

export default ProductDetail;
