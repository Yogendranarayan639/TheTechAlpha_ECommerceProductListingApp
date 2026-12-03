import React, { useEffect, useState } from 'react';
import { Store, Shield, ShoppingCart, Search, Star, X, Plus, Minus } from 'lucide-react';
import api from './api';
import AdminPanel from './components/AdminPanel';

const CATEGORIES = ['All', 'Electronics', 'Fashion', 'Wearables', 'Accessories', 'Home'];

export default function App() {
  const [view, setView] = useState('store'); // 'store' | 'admin'
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('newest');

  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (category !== 'All') params.category = category;
      if (sort !== 'newest') params.sort = sort;
      const res = await api.get('/products', { params });
      setProducts(res.data);
    } catch (err) {
      console.error('Failed to load products', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchProducts, 200);
    return () => clearTimeout(timer);
  }, [search, category, sort]);

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i._id === product._id);
      if (existing) {
        return prev.map((i) => (i._id === product._id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i._id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <>
      <header className="navbar">
        <div className="container navbar-inner">
          <div className="brand">
            <Store size={22} />
            <span>TechAlpha Store</span>
          </div>

          <div className="nav-tabs">
            <button
              className={`btn ${view === 'store' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setView('store')}
            >
              <Store size={16} /> Storefront
            </button>
            <button
              className={`btn ${view === 'admin' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setView('admin')}
            >
              <Shield size={16} /> Admin Panel
            </button>
            <button className="btn btn-outline" onClick={() => setCartOpen(true)}>
              <ShoppingCart size={16} /> Cart ({cartCount})
            </button>
          </div>
        </div>
      </header>

      <main className="container main-content">
        {view === 'admin' ? (
          <AdminPanel products={products} onRefresh={fetchProducts} />
        ) : (
          <>
            <div className="toolbar">
              <div className="search-wrap">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="filter-controls">
                <select value={category} onChange={(e) => setCategory(e.target.value)}>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c === 'All' ? 'All Categories' : c}
                    </option>
                  ))}
                </select>

                <select value={sort} onChange={(e) => setSort(e.target.value)}>
                  <option value="newest">Newest</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
            </div>

            {loading ? (
              <p style={{ color: 'var(--muted)' }}>Loading products...</p>
            ) : products.length === 0 ? (
              <div className="empty-state">
                <h3>No products found</h3>
                <p style={{ marginTop: 8, marginBottom: 14 }}>
                  Open the Admin Panel to add products or load sample catalog items.
                </p>
                <button className="btn btn-primary" onClick={() => setView('admin')}>
                  Go to Admin Panel
                </button>
              </div>
            ) : (
              <div className="products-grid">
                {products.map((product) => (
                  <div className="product-card" key={product._id}>
                    <img src={product.image} alt={product.name} className="product-img" />
                    <div className="product-body">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="badge">{product.category}</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: '0.82rem', color: '#eab308', fontWeight: 600 }}>
                          <Star size={14} fill="#eab308" /> {product.rating || 4.5}
                        </span>
                      </div>
                      <h3 className="product-title">{product.name}</h3>
                      <p className="product-desc">{product.description}</p>
                      <div className="product-footer">
                        <span className="price">${Number(product.price).toFixed(2)}</span>
                        <button className="btn btn-primary" onClick={() => addToCart(product)}>
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {cartOpen && (
        <div className="drawer-backdrop" onClick={() => setCartOpen(false)}>
          <div className="drawer" onClick={(e) => e.stopPropagation()}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h2>Your Cart ({cartCount})</h2>
                <button className="btn btn-outline" onClick={() => setCartOpen(false)}>
                  <X size={16} />
                </button>
              </div>

              {cart.length === 0 ? (
                <p style={{ color: 'var(--muted)' }}>Your cart is empty.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {cart.map((item) => (
                    <div
                      key={item._id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingBottom: 10,
                        borderBottom: '1px solid var(--border)',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{item.name}</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
                          ${Number(item.price).toFixed(2)}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <button className="btn btn-outline" style={{ padding: 4 }} onClick={() => updateQty(item._id, -1)}>
                          <Minus size={14} />
                        </button>
                        <span>{item.qty}</span>
                        <button className="btn btn-outline" style={{ padding: 4 }} onClick={() => updateQty(item._id, 1)}>
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.1rem', marginBottom: 12 }}>
                <span>Total</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              <button
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center' }}
                disabled={cart.length === 0}
                onClick={() => {
                  alert('Order placed! (Demo checkout)');
                  setCart([]);
                  setCartOpen(false);
                }}
              >
                Checkout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
